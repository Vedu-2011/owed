// Takes the pictures for inside the Devpost write-up (docs/gf/writeup/), from the current design.
// Run: node scripts/writeup-pictures/shoot.ts [base-url]     (default: production, https://owed-ashen.vercel.app)
// Each picture is a plain cut of one page (Chromium, 1440x900 viewport, deviceScaleFactor 2): no browser chrome and no
// caption band. The caption lives under the picture in the write-up (docs/gf/*.template.md).
// Before saving, the script checks that the words and numbers the caption points at really show inside the cut, so a
// caption can't drift from the app. The animated GIF of the core action is made by ./gif.ts.
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, type Page } from "playwright";
import { buildValues } from "../../docs/gf/fill.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "docs/gf/writeup");
export const DEFAULT_BASE = "https://owed-ashen.vercel.app";
export const WIDTH = 1440;
export const HEIGHT = 900;
const SCALE = 2;
// A cut outside these heights means the page layout changed and the anchors found the wrong place.
const MIN_CUT = 200;
const MAX_CUT = 1800;
/** Time the home page needs after its intro ends for the 3D check to load and settle. */
const HOME_SETTLE_MS = 3000;

// The worked offer: the checker's sample fee of 25% plus "money up front", on the real example group (EIN 770039617).
export const EXAMPLE_EIN = "770039617";
const EXAMPLE_FEE_PCT = 25;
/** What a treasurer types on the home page to find the example group. */
export const EXAMPLE_QUERY = "Somis";

const toCents = (usd: string) => Math.round(Number(usd.replace(/[$,]/g, "")) * 100);
const usd = (c: number) => `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** "$1,528,861.15" -> "$1,528,861" (how the app rounds big dollar figures). */
const wholeDollars = (s: string) => `$${Math.round(toCents(s) / 100).toLocaleString("en-US")}`;

/** Where on the page to cut: from the top of one element to the bottom of another, inside the page's column. */
interface Cut {
  readonly from: string; // text inside the first element to keep
  readonly to: string; // text inside the last element to keep
  readonly fromTag?: string;
  readonly toTag?: string;
  readonly viewport?: boolean; // keep the whole first screen (home page)
  readonly pad?: number;
  readonly padBottom?: number; // space kept under the last element (default: same as pad)
  readonly toBefore?: boolean; // stop just above the "to" element instead of under it
}

type Prepare = "home" | "found";

export interface Picture {
  readonly file: string;
  readonly what: string; // the part of the app, for the listing
  readonly caption: string; // what the judge is seeing (the write-up carries the same words under the picture)
  readonly url: string;
  readonly prepare?: Prepare;
  readonly cut: Cut;
  /** Text that must show INSIDE the cut picture for the caption to be true. */
  readonly mustShow: readonly string[];
}

export function pictureData() {
  const v = buildValues();
  const cashCents = toCents(v["example.cash"]);
  const askCents = Math.round((cashCents * EXAMPLE_FEE_PCT) / 100);
  const keep = usd(cashCents - askCents);
  return { v, keep, feePct: EXAMPLE_FEE_PCT };
}

export function pictures(): Picture[] {
  const { v, keep, feePct } = pictureData();
  const total = `$${v["totals.confirmed.cents"]}`;
  return [
    {
      file: "01-home.png",
      what: "Home, first screen",
      caption: `The first screen: ${wholeDollars(total)} held for ${v["totals.confirmed.orgsWithCash"]} nonprofits, and a box to type your group's name.`,
      url: "/",
      prepare: "home",
      cut: { from: "", to: "", viewport: true },
      mustShow: [wholeDollars(total), v["totals.confirmed.orgsWithCash"], "Type your nonprofit's name"],
    },
    {
      file: "06-found-money.png",
      what: `Home, after typing "${EXAMPLE_QUERY}"`,
      caption: `Type "${EXAMPLE_QUERY}": Owed finds the church's ${v["example.cash"]}, has the claim kit ready, and gives the next step.`,
      url: "/",
      prepare: "found",
      cut: { from: "Type your nonprofit's name", to: "Owed is not the State", fromTag: "label,p,span,div", toTag: "p", padBottom: 56 },
      mustShow: [v["example.cash"], "Your claim kit is ready", "Next step", "Print / save the claim kit"],
    },
    {
      file: "02-check-verdict.png",
      what: "Is this offer fair? (made-up 25% offer)",
      caption: `A made-up offer: ${feePct}% of ${v["example.cash"]}, paid up front. Owed says Stop, quotes the law, and shows what the group keeps.`,
      url: `/check?amount=${(toCents(v["example.cash"]) / 100).toFixed(2)}&org=${EXAMPLE_EIN}&fee=${feePct}&upfront=1&ex=1`,
      cut: { from: "Is this offer fair?", to: "With a finder at the 10% limit", fromTag: "h1", toTag: "li,div,p,span" },
      mustShow: ["Stop.", v["example.cash"], keep, "10%", `${feePct}%`, "before your claim is approved"],
    },
    {
      file: "03-claim-packet.png",
      what: "Claim packet",
      caption: `The claim packet: a checklist and the State ID for ${v["example.cash"]}, filled in for this group. Claiming is free.`,
      url: `/check/packet?org=${EXAMPLE_EIN}`,
      cut: { from: "Claim packet", to: "of this (10%)", fromTag: "p,div,span", toTag: "p,div" },
      mustShow: [v["example.cash"], v["example.cap"], "Your claim checklist", "State ID"],
    },
    {
      file: "04-insights.png",
      what: "Where money gets lost",
      caption: `Where the money gets lost: one ${v["topProperty.dollars"]} payment is ${v["topType.share"]} of it, so each bar shows payments and groups too.`,
      url: "/insights",
      cut: { from: "From the money California is holding", to: "Checking Accounts", fromTag: "p,div,span,a", toTag: "span,p,div", toBefore: true, pad: 28, padBottom: -6 },
      mustShow: [wholeDollars(v["topProperty.dollars"]), `${Math.round(parseFloat(v["topType.share"]))}% of the total`, "1 payment · 1 group", "Accounts Payable"],
    },
    {
      file: "05-proof.png",
      what: "Research page, download the data",
      caption: "The research page: the paper, the CSV files and a codebook, free to download.",
      url: "/research",
      cut: { from: "Download the data", to: "Every column, its source file", fromTag: "h2", toTag: "p,span,div,dd", padBottom: 12 },
      mustShow: ["confirmed.csv", "groups.csv", "PAPER.pdf", "CODEBOOK.md"],
    },
  ];
}

/** Waits until the home intro is over, the count-up shows the real total and the 3D check had time to settle. */
export async function settleHome(page: Page, total: string) {
  await page.waitForFunction(
    (t) => document.documentElement.dataset.introDone === "1" && document.querySelector("[data-count]")?.textContent === t,
    total,
    { timeout: 20_000 },
  );
  await page.waitForTimeout(HOME_SETTLE_MS);
}

/** Types the example group's name in the home search and opens its result card, the way a treasurer would. */
async function showFound(page: Page) {
  await page.locator("input[type=search]").first().fill(EXAMPLE_QUERY);
  await page.keyboard.press("Enter");
  await page.locator("[data-testid=action-card]").waitFor({ state: "visible", timeout: 15_000 });
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur()); // no focus ring in the picture
  await page.waitForTimeout(800);
}

/** Finds the box to cut, in page coordinates. Uses the smallest element that holds each piece of text. */
async function findBox(page: Page, cut: Cut) {
  return page.evaluate(({ c, width }) => {
    const smallest = (text: string, tags: string) => {
      const els = [...document.querySelectorAll<HTMLElement>(tags)].filter((e) => (e.textContent ?? "").includes(text) && e.offsetParent !== null);
      els.sort((a, b) => (a.textContent ?? "").length - (b.textContent ?? "").length);
      return els[0] ?? null;
    };
    const a = smallest(c.from, c.fromTag ?? "*");
    const b = smallest(c.to, c.toTag ?? "*");
    if (!a || !b) return { error: `could not find ${!a ? c.from : c.to}` };
    // Grow each end out to its card (the nearest parent with a background or shadow), so cards are not cut in half.
    const card = (e: HTMLElement) => {
      for (let n: HTMLElement | null = e; n && n !== document.body; n = n.parentElement) {
        const s = getComputedStyle(n);
        if (s.boxShadow !== "none" || (s.backgroundColor !== "rgba(0, 0, 0, 0)" && n.getBoundingClientRect().width < width * 0.9)) return n;
      }
      return e;
    };
    const ra = card(a).getBoundingClientRect();
    const rb = c.toBefore ? b.getBoundingClientRect() : card(b).getBoundingClientRect();
    const cols = [...document.querySelectorAll<HTMLElement>("main *, body *")].filter((e) => e.contains(a) && e.contains(b) && e.getBoundingClientRect().width < width * 0.95);
    cols.sort((x, y) => x.getBoundingClientRect().width - y.getBoundingClientRect().width);
    const rc = (cols[0] ?? a).getBoundingClientRect();
    return {
      x: Math.max(0, rc.left),
      w: Math.min(width, rc.width),
      top: Math.min(ra.top, rb.top) + scrollY,
      bottom: (c.toBefore ? rb.top : Math.max(ra.bottom, rb.bottom)) + scrollY,
      aboveTo: ra.top <= rb.top,
    };
  }, { c: cut, width: WIDTH });
}

/** The text of every element that sits fully inside the box (page coordinates). */
async function textInBox(page: Page, r: { x: number; y: number; width: number; height: number }) {
  return page.evaluate((b) => {
    const inside = (e: Element) => {
      const q = e.getBoundingClientRect();
      const top = q.top + scrollY;
      return q.width > 0 && top >= b.y - 1 && top + q.height <= b.y + b.height + 1 && q.left >= b.x - 1 && q.right <= b.x + b.width + 1;
    };
    return [...document.querySelectorAll<HTMLElement>("body *")]
      .filter((e) => inside(e) && !(e.parentElement && inside(e.parentElement)))
      .map((e) => e.innerText)
      .join("\n");
  }, r);
}

async function clipFor(page: Page, p: Picture) {
  if (p.cut.viewport) return { x: 0, y: 0, width: WIDTH, height: HEIGHT };
  const box = await findBox(page, p.cut);
  if ("error" in box) throw new Error(`${p.file}: ${box.error}`);
  const pad = p.cut.pad ?? 24;
  const y = Math.max(0, Math.floor(box.top - pad));
  const height = Math.ceil(box.bottom + (p.cut.padBottom ?? pad) - y);
  const x = Math.max(0, Math.floor(box.x - pad));
  const width = Math.min(WIDTH - x, Math.ceil(box.w + pad * 2));
  if (!box.aboveTo || height < MIN_CUT || height > MAX_CUT) throw new Error(`${p.file}: odd cut (height ${height}, start above end: ${box.aboveTo}); the page layout changed`);
  return { x, y, width, height };
}

async function main() {
  const base = (process.argv[2] ?? DEFAULT_BASE).replace(/\/$/, "");
  mkdirSync(OUT, { recursive: true });
  const list = pictures();
  const { v } = pictureData();
  const total = wholeDollars(`$${v["totals.confirmed.cents"]}`);
  const browser = await chromium.launch();
  try {
    for (const p of list) {
      // The home page runs its real intro (motion on), so the first screen looks the way a visitor sees it once it settles.
      // Other pages use reduced motion, so nothing is caught mid-animation.
      const ctx = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: SCALE, reducedMotion: p.prepare ? "no-preference" : "reduce" });
      await ctx.addInitScript(() => {
        // No sound from builders: a page that tries to speak gets a silent stand-in.
        Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { speak() {}, cancel() {}, pause() {}, resume() {}, getVoices: () => [], addEventListener() {}, removeEventListener() {} } });
      });
      const page = await ctx.newPage();
      await page.goto(base + p.url, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      if (p.prepare) await settleHome(page, total);
      if (p.prepare === "found") await showFound(page);
      if (!p.prepare) await page.waitForTimeout(600);
      const clip = await clipFor(page, p);
      const seen = await textInBox(page, clip);
      const missing = p.mustShow.filter((s) => !seen.includes(s));
      if (missing.length) throw new Error(`${p.file}: the cut picture does not show ${missing.join(", ")} (caption would be wrong)`);
      await page.screenshot({ path: path.join(OUT, p.file), clip, fullPage: !p.cut.viewport });
      await ctx.close();
      console.log("wrote", p.file, `${clip.width}x${clip.height} cut from ${base}${p.url}`);
    }
  } finally {
    await browser.close();
  }
  writeFileSync(path.join(ROOT, "docs/gf/WRITEUP-PICTURES.md"), listing(list, base));
  console.log("wrote docs/gf/WRITEUP-PICTURES.md");
}

export function listing(list: readonly Picture[], base: string) {
  return [
    "# Pictures for inside the Devpost write-up — Global FinTech",
    "",
    `Made by \`node scripts/writeup-pictures/shoot.ts\` from ${base.startsWith(DEFAULT_BASE) ? base : `${base} (a local build of the gf branch, which is what goes live at ${DEFAULT_BASE} on the next deploy)`}, from the design approved on Dec 23.`,
    `${WIDTH}x${HEIGHT} viewport at deviceScaleFactor ${SCALE}, so the PNG files are twice the cut size and stay sharp. Each picture is a plain cut of the page, no browser`,
    "chrome. The script stops if the cut does not show the words and numbers its caption names. The caption sits under the picture in the write-up.",
    "The GIF of the core action (type the name, see the money, open the claim kit) is made by `node scripts/writeup-pictures/gif.ts`.",
    "",
    "| File | Page | What the judge sees |",
    "|---|---|---|",
    ...list.map((p) => `| writeup/${p.file} | ${p.what}: ${p.url.replace(/\|/g, "\\|")} | ${p.caption.replace(/\|/g, "\\|")} |`),
    `| writeup/${GIF_FILE} | Home → claim kit | ${GIF_CAPTION} |`,
    "",
  ].join("\n");
}

export const GIF_FILE = "07-core-action.gif";
export const GIF_CAPTION = `Type a group's name, see the money the State holds, open the claim kit.`;

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
