// Records one 1920x1080 screen clip per beat of docs/SCRIPT.md (v6) from a running live-data build, for Vedhanth to
// talk over. Run:  OWED_DATA=live npm run build && OWED_DATA=live npx next start -p 3005   then   npm run clips
// Output (outside git): ~/Hackathons/BUILD 4 ALL/_video/clips/NN-beat.webm (+ .mp4 when ffmpeg is installed) and SHOTLIST.md.
// Only the clips named in ONLY (comma list of numbers, e.g. ONLY=5,6) are re-recorded when set.
import { chromium, type BrowserContext, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3005";
const OUT_DIR = path.join(homedir(), "Hackathons", "BUILD 4 ALL", "_video", "clips");
const SIZE = { width: 1920, height: 1080 };
const EIN = "770039617"; // the opening group in docs/SCRIPT.md
const ZIP = "93065"; // that group's own ZIP (public-data/live/orgs/770039617.json)
const ONLY = (process.env.ONLY ?? "").split(",").map((s) => s.trim()).filter(Boolean);

const wait = (page: Page, ms: number) => page.waitForTimeout(ms);

/** A visible cursor: a dark ring with a white core that follows the mouse. Recorded video does not show the real one. */
const CURSOR_SCRIPT = `
(() => {
  const dot = document.createElement("div");
  dot.setAttribute("aria-hidden", "true");
  dot.style.cssText = "position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;" +
    "background:rgba(255,255,255,.85);border:3px solid #1c2420;box-shadow:0 2px 8px rgba(0,0,0,.35);z-index:2147483647;pointer-events:none;transition:transform .08s";
  const add = () => { if (document.body && !dot.isConnected) document.body.appendChild(dot); };
  document.addEventListener("DOMContentLoaded", add); add();
  window.addEventListener("mousemove", (e) => { add(); dot.style.left = e.clientX + "px"; dot.style.top = e.clientY + "px"; }, true);
  window.addEventListener("mousedown", () => { dot.style.transform = "scale(.7)"; }, true);
  window.addEventListener("mouseup", () => { dot.style.transform = "scale(1)"; }, true);
})();`;

/** Smooth scroll: move `dy` pixels over `ms` milliseconds with an ease-in-out curve. */
async function scrollBy(page: Page, dy: number, ms = 1600) {
  await page.evaluate(([distance, duration]) => new Promise<void>((resolve) => {
    const start = window.scrollY;
    const t0 = performance.now();
    const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      window.scrollTo(0, start + distance * ease(t));
      if (t < 1) requestAnimationFrame(step); else resolve();
    };
    requestAnimationFrame(step);
  }), [dy, ms] as const);
}

/** Scroll so the element sits near the top third of the screen. */
async function scrollTo(page: Page, selector: string, ms = 1600) {
  const target = page.locator(selector).first();
  await target.waitFor({ state: "attached" });
  const dy = await target.evaluate((el) => el.getBoundingClientRect().top - window.innerHeight * 0.2);
  await scrollBy(page, dy, ms);
}

/** Glide the mouse to the middle of an element (visible path), then optionally click. */
async function glide(page: Page, selector: string, click = false) {
  const box = await page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`no box for ${selector}`);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 40 });
  await wait(page, 350);
  if (click) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

/** Type like a person, not instantly. */
async function typeSlowly(page: Page, selector: string, text: string) {
  await glide(page, selector, true);
  await page.locator(selector).first().pressSequentially(text, { delay: 140 });
}

interface Beat {
  n: number;
  slug: string;
  scriptLine: string;
  run: (page: Page) => Promise<void>;
}

const BEATS: Beat[] = [
  {
    n: 1, slug: "home-hero", scriptLine: "DEMO 0:24: home, the big number and the sentence about the whole list",
    async run(page) {
      await page.goto(`${BASE}/`); await page.locator("form[data-ready]").waitFor();
      await wait(page, 3000);
      await glide(page, '[data-testid="headline"]');
      await wait(page, 3000);
      await scrollBy(page, 420, 1800); await wait(page, 3000);
    },
  },
  {
    n: 2, slug: "opening-group-search", scriptLine: "PROBLEM 0:00 / search 0:42: the opening group, found by searching 'somis'",
    async run(page) {
      await page.goto(`${BASE}/`); await page.locator("form[data-ready]").waitFor();
      await wait(page, 1500);
      await typeSlowly(page, 'input[type="search"]', "somis");
      await wait(page, 1500);
      await glide(page, `[data-testid="search-results"] a[href="/org/${EIN}"]`, true);
      await page.waitForURL(`**/org/${EIN}`);
      await wait(page, 3500);
      await glide(page, '[data-testid="org-totals"]'); await wait(page, 3000);
      await scrollBy(page, 520, 1600); await wait(page, 3000);
    },
  },
  {
    n: 3, slug: "proof-table", scriptLine: "1:00 'Why we think this is you': Confirmed, exact name, same street, same ZIP",
    async run(page) {
      await page.goto(`${BASE}/org/${EIN}`); await wait(page, 1500);
      await scrollTo(page, '[data-testid="proof-panel"]', 1800); await wait(page, 3000);
      await glide(page, '[data-proof="name"]'); await wait(page, 2500);
      await glide(page, '[data-proof="zip"]'); await wait(page, 2500);
      await glide(page, '[data-proof="street"]'); await wait(page, 3000);
    },
  },
  {
    n: 4, slug: "claim-steps", scriptLine: "1:05 'See the 3 steps to claim': free, no deadline, Owed is not the State",
    async run(page) {
      await page.goto(`${BASE}/org/${EIN}`); await wait(page, 1500);
      const link = page.getByRole("link", { name: "See the 3 steps to claim" }).first();
      await link.scrollIntoViewIfNeeded(); await wait(page, 800);
      const box = await link.boundingBox();
      if (!box) throw new Error("no claim link");
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 40 }); await wait(page, 600);
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForURL("**/claim"); await wait(page, 3000);
      await scrollBy(page, 480, 1800); await wait(page, 3000);
      await scrollTo(page, '[data-testid="safety-line"]', 1800); await wait(page, 3500);
    },
  },
  {
    n: 5, slug: "kit-and-notice", scriptLine: "KIT 1:17 'Tell this group': message box, then the printable notice",
    async run(page) {
      await page.goto(`${BASE}/org/${EIN}`); await wait(page, 1500);
      await scrollTo(page, '[data-testid="tell-group"]', 1800); await wait(page, 3500);
      await glide(page, '[data-testid="tell-message"]'); await wait(page, 2500);
      await glide(page, '[data-testid="notice-link"]', true);
      await page.waitForURL(`**/org/${EIN}/notice`); await wait(page, 4000);
      await scrollBy(page, 500, 1800); await wait(page, 3000);
    },
  },
  {
    n: 6, slug: "money-near-you", scriptLine: `NEAR YOU 1:33 'Money near you': type the church's own ZIP ${ZIP}, Show`,
    async run(page) {
      await page.goto(`${BASE}/`); await page.locator("form[data-ready]").waitFor();
      await wait(page, 1200);
      await scrollTo(page, '[data-testid="near-you"]', 1200); await wait(page, 1500);
      await typeSlowly(page, '[data-testid="near-input"]', ZIP);
      await wait(page, 800);
      await page.keyboard.press("Enter");
      await page.locator('[data-testid="near-title"]').waitFor();
      await wait(page, 3500);
      await glide(page, '[data-testid="near-county"]'); await wait(page, 3000);
    },
  },
  {
    n: 7, slug: "county-map", scriptLine: "NEAR YOU 1:33 (second half): the county map, hover a county",
    async run(page) {
      await page.goto(`${BASE}/places`); await wait(page, 2000);
      await scrollTo(page, '[data-testid="county-map"]', 1400); await wait(page, 2500);
      const paths = page.locator('[data-testid="county-map"] path');
      const count = await paths.count();
      for (const i of [Math.floor(count * 0.3), Math.floor(count * 0.55), Math.floor(count * 0.8)]) {
        const box = await paths.nth(i).boundingBox();
        if (box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 30 });
        await wait(page, 2200);
      }
    },
  },
  {
    n: 8, slug: "small-groups-chart", scriptLine: "1:48 'honest part': most groups owed a small amount, one hospital almost half",
    async run(page) {
      await page.goto(`${BASE}/`); await page.locator("form[data-ready]").waitFor();
      await wait(page, 1000);
      await scrollTo(page, '[data-testid="small-groups"]', 2000); await wait(page, 3000);
      await glide(page, '[data-testid="amount-buckets"]'); await wait(page, 3000);
      await scrollBy(page, 360, 1600); await wait(page, 3000);
    },
  },
  {
    n: 9, slug: "how-it-decides", scriptLine: "TECH 1:57 'How it decides': made-up names, clean, compare, decide",
    async run(page) {
      await page.goto(`${BASE}/how`); await wait(page, 2000);
      await scrollTo(page, "#try-heading", 1200); await wait(page, 1500);
      await glide(page, 'button:has-text("Short form")', true); await wait(page, 3000);
      await scrollTo(page, "#steps-heading", 1800); await wait(page, 3500);
      await scrollBy(page, 480, 1800); await wait(page, 3000);
      await scrollBy(page, 480, 1800); await wait(page, 3000);
    },
  },
  {
    n: 10, slug: "method-pipeline", scriptLine: "TECH 2:07 /method: how the pipeline works (use docs/video/pipeline.png full screen first)",
    async run(page) {
      await page.goto(`${BASE}/method`); await wait(page, 2000);
      await page.getByRole("heading", { name: "How the pipeline works" }).scrollIntoViewIfNeeded();
      await scrollBy(page, -80, 600); await wait(page, 4000);
      await scrollBy(page, 520, 2000); await wait(page, 4000);
      await scrollTo(page, '[data-testid="first-test"]', 2000); await wait(page, 4000);
    },
  },
  {
    n: 11, slug: "method-accuracy", scriptLine: "TECH 2:21 /method: the honest test (147 of 150) and the limits list",
    async run(page) {
      await page.goto(`${BASE}/method`); await wait(page, 1500);
      await scrollTo(page, '[data-testid="fresh-test"]', 2200); await wait(page, 5000);
      await page.getByRole("heading", { name: "Limits" }).scrollIntoViewIfNeeded();
      await scrollBy(page, -60, 600); await wait(page, 5000);
      await scrollBy(page, 420, 1800); await wait(page, 4000);
    },
  },
  {
    n: 12, slug: "spanish", scriptLine: "IMPACT 2:36 Spanish: click Español, /es home, hold still, scroll a little",
    async run(page) {
      await page.goto(`${BASE}/`); await page.locator("form[data-ready]").waitFor(); await wait(page, 2000);
      const toggle = page.getByRole("link", { name: "Español" }).first();
      const box = await toggle.boundingBox();
      if (!box) throw new Error("no Español link");
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 40 }); await wait(page, 700);
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForURL("**/es"); await wait(page, 4000);
      await scrollBy(page, 400, 1600); await wait(page, 3000);
    },
  },
];

function hasFfmpeg(): boolean {
  try { execFileSync("ffmpeg", ["-version"], { stdio: "ignore" }); return true; } catch { return false; }
}

function seconds(file: string): number {
  try {
    const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim();
    return Math.round(Number(out) * 10) / 10;
  } catch { return 0; }
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

async function record(beat: Beat, ffmpeg: boolean): Promise<{ name: string; secs: number }> {
  const tmp = mkdtempSync(path.join(tmpdir(), "owed-clip-"));
  const browser = await chromium.launch();
  const context: BrowserContext = await browser.newContext({
    viewport: SIZE, deviceScaleFactor: 1, recordVideo: { dir: tmp, size: SIZE }, reducedMotion: "no-preference",
  });
  await context.addInitScript(CURSOR_SCRIPT);
  const page = await context.newPage();
  const name = `${String(beat.n).padStart(2, "0")}-${beat.slug}`;
  try {
    await page.mouse.move(SIZE.width * 0.7, SIZE.height * 0.6);
    await beat.run(page);
    await wait(page, 800);
  } finally {
    const video = page.video();
    await context.close();
    await browser.close();
    const webm = path.join(OUT_DIR, `${name}.webm`);
    if (video) renameSync(await video.path(), webm);
    rmSync(tmp, { recursive: true, force: true });
    if (ffmpeg && existsSync(webm)) {
      // Trim the first 0.5 s (blank page load), re-encode for editors that do not open webm.
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", "0.5", "-i", webm, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-an", path.join(OUT_DIR, `${name}.mp4`)]);
    }
  }
  const mp4 = path.join(OUT_DIR, `${name}.mp4`);
  return { name, secs: seconds(existsSync(mp4) ? mp4 : path.join(OUT_DIR, `${name}.webm`)) };
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const ffmpeg = hasFfmpeg();
  const chosen = BEATS.filter((b) => ONLY.length === 0 || ONLY.includes(String(b.n)));
  const results = new Map<number, { name: string; secs: number }>();
  for (const beat of chosen) {
    console.log(`recording ${beat.n}/${BEATS.length}: ${beat.slug}`);
    results.set(beat.n, await record(beat, ffmpeg));
  }
  // SHOTLIST: keep earlier lengths for clips that were not re-recorded this run.
  const listPath = path.join(path.dirname(OUT_DIR), "SHOTLIST.md");
  const old = existsSync(listPath) ? readFileSync(listPath, "utf8") : "";
  let total = 0;
  const lines = BEATS.map((b) => {
    const name = `${String(b.n).padStart(2, "0")}-${b.slug}`;
    const mp4 = path.join(OUT_DIR, `${name}.mp4`);
    const secs = results.get(b.n)?.secs ?? seconds(existsSync(mp4) ? mp4 : path.join(OUT_DIR, `${name}.webm`));
    total += secs;
    return `| ${name} | ${b.scriptLine} | ${mmss(secs)} |`;
  });
  void old;
  writeFileSync(listPath, [
    "# SHOTLIST — Owed demo clips (made by scripts/video/record-clips.ts from the live-data build)",
    "",
    "Clips are 1920x1080, no sound, smooth scrolling, visible cursor, 2-5 s pauses on every thing the narration points at.",
    "Each clip is longer than its script line on purpose: cut it down in the editor to match your voice. The first 0.5 s of each .webm is a blank page load (the .mp4 already has it trimmed).",
    "Script: docs/SCRIPT.md (v6). Spots for text overlays are listed there. Slide docs/video/pipeline.png goes before clip 10.",
    "",
    "| Clip | Script line it matches | Length |",
    "|---|---|---|",
    ...lines,
    "",
    `Total raw footage: ${mmss(total)} (the finished video must be 3:00 or less).`,
    `Group used: EIN ${EIN}. ZIP typed: ${ZIP}. Data: public-data/live (State file Dec 2, 2026; IRS file Nov 10, 2026).`,
    "",
  ].join("\n"));
  console.log(`done: ${chosen.length} clips, total ${mmss(total)}; shot list at ${listPath}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
