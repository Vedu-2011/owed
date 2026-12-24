// Makes the short GIF of Owed's core action for the write-up: type the group's name, see the money, open the claim kit.
// Run: node scripts/writeup-pictures/gif.ts [base-url] [frames-dir]   (needs ffmpeg on PATH)
// The page runs on Playwright's fake clock, so every frame is stepped by the page's own clock (no dropped or half
// frames from a busy machine). Frames are saved as PNG files and encoded ONCE with ffmpeg (palettegen + paletteuse).
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, type Page } from "playwright";
import { DEFAULT_BASE, EXAMPLE_EIN, EXAMPLE_QUERY, GIF_FILE, pictureData } from "./shoot.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "docs/gf/writeup", GIF_FILE);
const FPS = 10;
const STEP_MS = 1000 / FPS;
const GIF_WIDTH = 960;
/** The GIF is recorded at its own size (not scaled down from 1440), so the words stay readable. */
const GIF_HEIGHT = 600;
/** Room above the search label for the floating nav bar. */
const NAV_ROOM = 76;
const MAX_SECONDS = 6;
const MAX_BYTES = 3 * 1024 * 1024;
/** Clock time the intro may take before the script gives up. */
const INTRO_LIMIT_MS = 8000;
/** Clock time after the intro for the 3D check to load and settle. */
const HOME_SETTLE_MS = 4500;

/** "3,977,248.02" -> "$3,977,248" (how the home count-up shows the total). */
const wholeDollars = (amount: string) => `$${Math.round(Number(amount.replace(/,/g, ""))).toLocaleString("en-US")}`;

class Recorder {
  private n = 0;
  private readonly page: Page;
  private readonly dir: string;
  constructor(page: Page, dir: string) {
    this.page = page;
    this.dir = dir;
  }
  /** Moves the page clock one frame and saves what is on screen. */
  async frame() {
    await this.page.clock.runFor(STEP_MS);
    await this.page.screenshot({ path: path.join(this.dir, `f${String(this.n++).padStart(4, "0")}.png`) });
  }
  async hold(ms: number) {
    for (let i = 0; i < Math.round(ms / STEP_MS); i++) await this.frame();
  }
  get count() {
    return this.n;
  }
}

/** Steps the clock until the home intro has ended and the count-up shows the real total. */
async function finishIntro(page: Page, total: string) {
  for (let t = 0; t < INTRO_LIMIT_MS; t += STEP_MS) {
    const done = await page.evaluate((want) => document.documentElement.dataset.introDone === "1" && document.querySelector("[data-count]")?.textContent === want, total);
    if (done) {
      // The 3D check's code loads over the real network, so give it real time too, a clock step at a time.
      for (let s = 0; s < HOME_SETTLE_MS; s += STEP_MS) {
        await page.clock.runFor(STEP_MS);
        await page.waitForTimeout(STEP_MS);
      }
      return;
    }
    await page.clock.runFor(STEP_MS);
  }
  throw new Error("the home intro did not finish");
}

/** Scrolls the page to y over a few frames with an ease-out, so the move reads as a scroll, not a jump. */
async function easeScroll(page: Page, rec: Recorder, to: number, frames: number) {
  const from = await page.evaluate(() => scrollY);
  for (let i = 1; i <= frames; i++) {
    const k = 1 - Math.pow(1 - i / frames, 3);
    await page.evaluate((y) => window.scrollTo(0, y), from + (to - from) * k);
    await rec.frame();
  }
}

async function record(base: string, dir: string) {
  const { v } = pictureData();
  const total = wholeDollars(v["totals.confirmed.cents"]);
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: GIF_WIDTH, height: GIF_HEIGHT }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
    await ctx.addInitScript(() => {
      // No sound from builders: a page that tries to speak gets a silent stand-in.
      Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { speak() {}, cancel() {}, pause() {}, resume() {}, getVoices: () => [], addEventListener() {}, removeEventListener() {} } });
    });
    const page = await ctx.newPage();
    await page.clock.install();
    await page.goto(base + "/", { waitUntil: "load" });
    await finishIntro(page, total);
    const rec = new Recorder(page, dir);

    await rec.hold(700); // the first screen: the total and the search box
    const box = page.locator("input[type=search]").first();
    await box.click();
    for (const ch of EXAMPLE_QUERY) {
      await page.keyboard.type(ch);
      await rec.hold(200);
    }
    const before = await page.evaluate(() => scrollY);
    await page.keyboard.press("Enter");
    // The card's data comes from /api/action over the real network; wait for it, then go on with the clock.
    const card = page.locator("[data-testid=action-card]");
    for (let i = 0; i < 100 && !(await card.isVisible()); i++) {
      await page.clock.runFor(STEP_MS);
      await page.waitForTimeout(50);
    }
    await card.waitFor({ state: "visible", timeout: 10_000 });
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur()); // no focus ring
    // The page may jump to the card on its own; start from where it was so the move below reads as one smooth scroll.
    await page.evaluate((y) => window.scrollTo(0, y), before);
    await rec.hold(200);
    const target = await page.evaluate((room) => {
      const label = [...document.querySelectorAll<HTMLElement>("label,p,span")].find((e) => e.textContent?.startsWith("Type your nonprofit's name"));
      return label ? label.getBoundingClientRect().top + scrollY - room : 0;
    }, NAV_ROOM);
    await easeScroll(page, rec, target, 6);
    await rec.hold(1500); // the money, the claim kit and the next step

    const link = page.locator("[data-testid=packet-link]");
    await link.hover();
    await rec.hold(300);
    await Promise.all([page.waitForURL(`**/check/packet?org=${EXAMPLE_EIN}`), link.click()]);
    await page.waitForLoadState("load");
    await page.evaluate(() => window.scrollTo(0, 0));
    await rec.hold(1300); // the claim packet, filled in for this group
    return rec.count;
  } finally {
    await browser.close();
  }
}

function encode(dir: string) {
  const filter = `fps=${FPS},scale=${GIF_WIDTH}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(dir, "f%04d.png"), "-vf", filter, "-loop", "0", OUT]);
}

async function main() {
  const base = (process.argv[2] ?? DEFAULT_BASE).replace(/\/$/, "");
  const dir = path.resolve(process.argv[3] ?? path.join(ROOT, ".tmp-gif-frames"));
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const frames = await record(base, dir);
  const seconds = frames / FPS;
  if (seconds > MAX_SECONDS) throw new Error(`${seconds}s of frames, more than ${MAX_SECONDS}s`);
  if (readdirSync(dir).length !== frames) throw new Error("frame count mismatch");
  encode(dir);
  const bytes = statSync(OUT).size;
  if (bytes > MAX_BYTES) throw new Error(`${GIF_FILE} is ${(bytes / 1048576).toFixed(2)} MB, over 3 MB`);
  console.log(`wrote ${GIF_FILE}: ${frames} frames, ${seconds.toFixed(1)}s, ${(bytes / 1048576).toFixed(2)} MB, ${GIF_WIDTH}px wide (frames in ${dir})`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
