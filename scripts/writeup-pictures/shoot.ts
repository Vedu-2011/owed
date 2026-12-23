// Takes 5 annotated pictures for inside the Devpost write-up (docs/gf/writeup/).
// Run: node scripts/writeup-pictures/shoot.ts [base-url]     (default: production, https://owed-ashen.vercel.app)
// Step 1 shoots one part of each live page (Chromium, 1600 px viewport, deviceScaleFactor 2).
// Step 2 puts that shot under one bold caption band (same colors and fonts as docs/gf/gallery-cards) and saves the PNG.
// Every number in a caption comes from docs/gf/fill.ts buildValues() (the data files). Before saving, the script checks
// that the numbers the caption points at really show on the live page, so a caption can't drift from the app.
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, type Page } from "playwright";
import { buildValues } from "../../docs/gf/fill.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "docs/gf/writeup");
const DEFAULT_BASE = "https://owed-ashen.vercel.app";
const WIDTH = 1600;
const SCALE = 2;
// A cut outside these heights means the page layout changed and the anchors found the wrong place.
const MIN_CUT = 200;
const MAX_CUT = 2400;

// The worked offer: the checker's sample fee of 25% plus "money up front", on the real example group (EIN 770039617).
const EXAMPLE_EIN = "770039617";
const EXAMPLE_FEE_PCT = 25;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const toCents = (usd: string) => Math.round(Number(usd.replace(/[$,]/g, "")) * 100);
const usd = (c: number) => `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** "$1,528,861.15" -> "$1,528,861" (how the app rounds big dollar figures). */
const wholeDollars = (s: string) => `$${Math.round(toCents(s) / 100).toLocaleString("en-US")}`;
/** "38.4%" -> "38%". */
const wholePct = (s: string) => `${Math.round(Number(s.replace("%", "")))}%`;

/** Where on the page to cut: from the top of one element to the bottom of another, inside the page's text column. */
interface Cut {
  readonly from: string; // text inside the first element to keep
  readonly to: string; // text inside the last element to keep
  readonly fromTag?: string;
  readonly toTag?: string;
  readonly full?: boolean; // use the whole width (home page hero)
  readonly pad?: number;
  readonly padBottom?: number; // space kept under the last element (default: same as pad)
  readonly toBefore?: boolean; // stop just above the "to" element instead of under it (for "up to the next heading")
}

export interface Picture {
  readonly file: string;
  readonly kicker: string;
  readonly caption: string;
  readonly url: string;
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
      kicker: "The first screen",
      caption: `California is holding ${total} for ${v["totals.confirmed.orgsWithCash"]} nonprofits (State file of ${v.fileDate}). ${v["claim.started"]} of it already has a claim started. A treasurer can search for their group or check a finder's offer right away.`,
      url: "/",
      cut: { from: "by the State for", to: "Pick a result to see the proof", fromTag: "section", toTag: "p", full: true, pad: 0, padBottom: 48 },
      mustShow: [wholeDollars(total), v["totals.confirmed.orgsWithCash"], "Is this offer fair?", "Type your nonprofit's name"],
    },
    {
      file: "02-check-verdict.png",
      kicker: "Is this offer fair?",
      caption: `A finder wants ${feePct}% of ${v["example.cash"]}, paid up front. Owed says Stop: California caps finder fees at 10%, and paying before the claim is approved isn't allowed. Claim it yourself and keep ${v["example.cash"]}. Take the offer and keep ${keep}.`,
      url: `/check?amount=${(toCents(v["example.cash"]) / 100).toFixed(2)}&org=${EXAMPLE_EIN}&fee=${feePct}&upfront=1&ex=1`,
      cut: { from: "Stop.", to: "With a finder at the 10% limit", fromTag: "h2,h3,p,div", toTag: "li,div,p,span" },
      mustShow: ["Stop.", v["example.cash"], keep, "10%", `${feePct}%`, "before your claim is approved"],
    },
    {
      file: "03-claim-packet.png",
      kicker: "The claim packet",
      caption: `One printable page for one group: what the State holds (${v["example.cash"]}), who sent it, and the free steps on the State's own site. A finder could take up to ${v["example.cap"]}. The group doesn't have to pay anyone.`,
      url: `/check/packet?org=${EXAMPLE_EIN}`,
      cut: { from: "Claim packet", to: "Step 3: Send the papers", fromTag: "p,div,span", toTag: "section,div" },
      mustShow: [v["example.cash"], v["example.cap"], "Step 1", "Step 2", "Step 3"],
    },
    {
      file: "04-insights.png",
      kicker: "Where the money gets lost",
      caption: `${v["topType.label"]} are ${v["topType.share"]} of Confirmed dollars, and that is one single payment of ${v["topProperty.dollars"]}. So the chart shows how many payments and groups sit behind each bar, not just dollars.`,
      url: "/insights",
      cut: { from: "From the money California is holding", to: "Who was holding it", fromTag: "p,div,span,a", toTag: "h2", toBefore: true, padBottom: -40 },
      mustShow: [wholeDollars(v["topProperty.dollars"]), `, ${wholePct(v["topType.share"])} of the total`, "1 payment ·"],
    },
    {
      file: "05-proof.png",
      kicker: "How sure am I?",
      caption: `Two blind AI reviewers (not a person) called ${v["acc.right"]} of ${v["acc.pairs"]} new matches right (95% range ${v["acc.low"]} to 100%). The hard part: the Confirmed list holds only about ${v["recall.pct"]} of the real matches I can find in my first recall check; a bigger second check found about ${v["recall2.pct"]} (${v["recall2.lo"]} to ${v["recall2.hi"]}). So the headline is a floor.`,
      url: "/research",
      cut: { from: "How often is Confirmed right?", to: "Newest file, new", fromTag: "h2", toTag: "tr", pad: 28, padBottom: 12 },
      mustShow: [`${v["acc.right"]} · 0 · 0`, v["acc.low"], "Two blind AI reviewers"],
    },
  ];
}

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{width:${WIDTH}px;background:#FBF8F2;color:#1C2420;font-family:"Public Sans",ui-sans-serif,system-ui,-apple-system,sans-serif}
.band{background:#0E5A3A;color:#FBF8F2;padding:44px 72px 46px}
.kick{font-size:22px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#BFE3CF}
.cap{font-family:"Source Serif 4","Source Serif Pro",Georgia,serif;font-size:38px;line-height:1.3;font-weight:700;margin-top:12px;max-width:1440px}
.stage{background:#F1EEE6;padding:56px 72px;display:flex;justify-content:center}
.shot{display:block;border-radius:20px;box-shadow:0 10px 36px rgba(28,36,32,.14);background:#FBF8F2;max-width:100%}
.foot{padding:22px 72px 26px;font-size:20px;color:#55605A;display:flex;justify-content:space-between}
.brand{font-weight:700;color:#0E5A3A}
`;

function compose(p: Picture, shotPng: Buffer, shotCssWidth: number, foot: string) {
  const src = `data:image/png;base64,${shotPng.toString("base64")}`;
  const w = Math.min(shotCssWidth, WIDTH - 144);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${CSS}</style></head><body>
<div class="band"><div class="kick">${esc(p.kicker)}</div><div class="cap">${esc(p.caption)}</div></div>
<div class="stage"><img class="shot" style="width:${w}px" src="${src}" alt=""></div>
<div class="foot"><span><span class="brand">Owed</span> · For learning and checking only. Not financial or legal advice.</span><span>${esc(foot)}</span></div>
</body></html>`;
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
    const col = [...document.querySelectorAll<HTMLElement>("main *")].find((e) => e.contains(a) && e.contains(b) && e.getBoundingClientRect().width < width * 0.95);
    const rc = (col ?? a).getBoundingClientRect();
    return {
      x: c.full ? 0 : Math.max(0, rc.left),
      w: c.full ? width : Math.min(width, rc.width),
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

async function main() {
  const base = (process.argv[2] ?? DEFAULT_BASE).replace(/\/$/, "");
  mkdirSync(OUT, { recursive: true });
  const list = pictures();
  const { v } = pictureData();
  const foot = `${DEFAULT_BASE.replace(/^https?:\/\//, "")} · State file ${v.fileDate} · IRS file ${v.irsDate}`;
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 1000 }, deviceScaleFactor: SCALE, reducedMotion: "reduce" }); // reduced motion: the big number is settled, not mid-count
    for (const p of list) {
      const page = await ctx.newPage(); // a fresh tab each time, so one page's 3D scene can't slow the next
      await page.goto(base + p.url, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const box = await findBox(page, p.cut);
      if ("error" in box) throw new Error(`${p.file}: ${box.error}`);
      const pad = p.cut.pad ?? 24;
      const top = p.cut.full ? 0 : Math.max(0, Math.floor(box.top - pad));
      const height = Math.ceil(box.bottom + (p.cut.padBottom ?? pad) - top);
      const x = Math.max(0, Math.floor(box.x - pad));
      const w = Math.min(WIDTH - x, Math.ceil(box.w + pad * 2));
      if (!box.aboveTo || height < MIN_CUT || height > MAX_CUT) throw new Error(`${p.file}: odd cut (height ${height}, start above end: ${box.aboveTo}); the page layout changed`);
      const seen = await textInBox(page, { x, y: top, width: w, height });
      const missing = p.mustShow.filter((s) => !seen.includes(s));
      if (missing.length) throw new Error(`${p.file}: the cut picture does not show ${missing.join(", ")} (caption would be wrong)`);
      const shot = await page.screenshot({ clip: { x, y: top, width: w, height }, fullPage: true });
      const comp = await ctx.newPage();
      await comp.setViewportSize({ width: WIDTH, height: 800 });
      await comp.setContent(compose(p, shot, w, foot), { waitUntil: "load" });
      await comp.screenshot({ path: path.join(OUT, p.file), fullPage: true });
      await comp.close();
      await page.close();
      console.log("wrote", p.file, `${w}x${height} cut from ${base}${p.url}`);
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
    `Made by \`node scripts/writeup-pictures/shoot.ts\` from ${base.startsWith(DEFAULT_BASE) ? base : `${base} (a local build of the gf branch, which is what goes live at ${DEFAULT_BASE} on the next deploy)`}. ${WIDTH} px wide layout at deviceScaleFactor ${SCALE}`,
    `(so the PNG files are ${WIDTH * SCALE} px wide and stay sharp). The caption on each picture is read from the data files`,
    "(docs/gf/fill.ts), and the script stops if the cut picture does not show the numbers the caption names. Rerun after any data change.",
    "",
    "| File | Page | Caption on the picture |",
    "|---|---|---|",
    ...list.map((p) => `| writeup/${p.file} | ${p.url.replace(/\|/g, "\\|")} | ${p.caption.replace(/\|/g, "\\|")} |`),
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
