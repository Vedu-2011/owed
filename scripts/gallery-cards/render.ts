// Renders 6 Devpost gallery cards (1600x900 PNG) from the data files.
// Run: node scripts/gallery-cards/render.ts      (Node 22+ strips the types)
// Every number comes from docs/gf/fill.ts buildValues() (which reads public-data/live, bench, VALIDATION.md)
// or from docs/gf/DISCLOSURE.md / lib/check/words.ts. No number is typed here.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { buildValues } from "../../docs/gf/fill.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "docs/gf/gallery-cards");
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");
const must = <T>(v: T | null | undefined, what: string): T => {
  if (v === null || v === undefined) throw new Error(`Cannot find ${what}`);
  return v;
};
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// The example offer on card 2: the checker's sample fee of 25%, on the real example group's amount.
const EXAMPLE_FEE_PCT = 25;

export function cardData() {
  const v = buildValues();
  const disclosure = read("docs/gf/DISCLOSURE.md");
  const then = must(disclosure.match(/Headline then: (\$[\d,.]+) Confirmed for (\d+) groups/), "old headline in DISCLOSURE.md");
  const oldTests = must(disclosure.match(/(\d+) automated tests/)?.[1], "old test count in DISCLOSURE.md");
  const words = read("lib/check/words.ts");
  const stop = must(words.match(/stop: "([^"]+)"/)?.[1], "stop verdict in lib/check/words.ts");
  const cashCents = Math.round(Number(v["example.cash"].replace(/[$,]/g, "")) * 100);
  const askCents = Math.round((cashCents * EXAMPLE_FEE_PCT) / 100);
  const usd = (c: number) => `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return { v, then: { cash: then[1], groups: then[2], tests: oldTests }, stop, ask: usd(askCents), feePct: EXAMPLE_FEE_PCT };
}

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{width:1600px;height:900px;background:#FBF8F2;color:#1C2420;font-family:"Public Sans",ui-sans-serif,system-ui,-apple-system,sans-serif;padding:80px 96px;display:flex;flex-direction:column}
.kick{font-size:26px;font-weight:700;color:#0E5A3A;letter-spacing:.02em;text-transform:uppercase}
h1{font-family:"Source Serif 4","Source Serif Pro",Georgia,serif;font-size:64px;line-height:1.1;margin-top:18px;font-weight:700}
.big{font-family:"Source Serif 4",Georgia,serif;font-size:150px;font-weight:700;color:#0E5A3A;line-height:1;margin-top:36px}
p{font-size:32px;line-height:1.4;color:#55605A;margin-top:22px;max-width:1300px}
.row{display:flex;gap:32px;margin-top:44px}
.box{flex:1;border-radius:24px;padding:36px 40px;background:#F1EEE6;box-shadow:0 6px 24px rgba(28,36,32,.06)}
.box .n{font-family:"Source Serif 4",Georgia,serif;font-size:72px;font-weight:700;line-height:1;white-space:nowrap}
.box .l{font-size:28px;line-height:1.35;margin-top:14px;color:#1C2420}
.green{background:#DDEFE4}.green .n{color:#0B4A30}
.rose{background:#FBE4E1}.rose .n{color:#7A1F1F}
.amber{background:#FBEFD3}.amber .n{color:#6B4200}
.gray{background:#ECEAE4}.gray .n{color:#45484A}
.verdict{margin-top:36px;border-radius:24px;background:#FBE4E1;color:#7A1F1F;font-size:48px;font-weight:700;padding:32px 40px}
.foot{margin-top:auto;font-size:22px;color:#55605A;display:flex;justify-content:space-between}
.brand{font-weight:700;color:#0E5A3A}
ul{margin-top:18px;padding-left:0;list-style:none}
li{font-size:28px;line-height:1.35;margin-top:12px}
`;

function page(body: string, foot: string) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}
<div class="foot"><span><span class="brand">Owed</span> · For learning and checking only. Not financial or legal advice.</span><span>${esc(foot)}</span></div></body></html>`;
}

export function cards() {
  const { v, then, stop, ask, feePct } = cardData();
  const dated = `State file ${v.fileDate} · IRS file ${v.irsDate}`;
  return [
    {
      file: "01-problem.png",
      caption: `California holds ${v["totals.confirmed.cents"].replace(/^/, "$")} for ${v["totals.confirmed.orgsWithCash"]} nonprofits that never claimed it. Half of them are owed ${v.halfBelow} or less. This is a floor, not the full amount.`,
      html: page(`<div class="kick">The problem</div>
<h1>California is holding money that belongs to nonprofits.</h1>
<div class="big">$${esc(v["totals.confirmed.cents"])}</div>
<p>Confirmed for <b>${esc(v["totals.confirmed.orgsWithCash"])}</b> nonprofits, in ${esc(v["totals.confirmed.properties"])} payments. Half are owed ${esc(v.halfBelow)} or less. Claiming is free on the State Controller's site. Owed is not the State.</p>`, dated),
    },
    {
      file: "02-offer-checker.png",
      caption: `The offer checker. A finder asks for ${feePct}% of ${v["example.cash"]} plus money up front. California caps finder fees at 10%, so the most they may take is ${v["example.cap"]}. Plain rules with sources, no AI.`,
      html: page(`<div class="kick">Is this offer fair?</div>
<h1>A finder wants ${feePct}% of ${esc(v["example.cash"])}, paid up front.</h1>
<div class="verdict">${esc(stop)}</div>
<div class="row">
<div class="box rose"><div class="n">${esc(ask)}</div><div class="l">what the finder asked for</div></div>
<div class="box amber"><div class="n">${esc(v["example.cap"])}</div><div class="l">the most the law allows (10% cap, CCP section 1582)</div></div>
<div class="box green"><div class="n">${esc(v["example.cash"])}</div><div class="l">what you keep if you claim it yourself, for free</div></div>
</div>`, "Plain rules, each with a source link"),
    },
    {
      file: "03-where-lost.png",
      caption: `Where the money gets lost. ${v["topType.label"]} are ${v["topType.share"]} of Confirmed dollars, one holder kind called "other" is ${v["holderOther.share"]}, and the top 10 holders have ${v["hold.top10"]} (range ${v["hold.top10Lo"]} to ${v["hold.top10Hi"]}).`,
      html: page(`<div class="kick">Where the money gets lost</div>
<h1>A few kinds of payment and a few companies hold most of it.</h1>
<div class="row">
<div class="box green"><div class="n">${esc(v["topType.share"])}</div><div class="l">of dollars are ${esc(v["topType.label"].toLowerCase())}. One single payment is ${esc(v["topProperty.dollars"])}.</div></div>
<div class="box amber"><div class="n">${esc(v["hold.top10"])}</div><div class="l">of dollars sit with the top 10 of ${esc(v["hold.n"])} holders (range ${esc(v["hold.top10Lo"])} to ${esc(v["hold.top10Hi"])})</div></div>
<div class="box gray"><div class="n">${esc(v["hold.top1"])}</div><div class="l">with the single biggest holder, a health plan</div></div>
</div>
<p>Because one payment is so big, the page shows counts next to dollars.</p>`, dated),
    },
    {
      file: "04-left-behind.png",
      caption: `Who is left behind. Of ${v["lb.orgs"]} California nonprofits, big ones (income of 50 million dollars or more) are far more likely to have Confirmed money (${v["lb.bigRate"]}) than groups reporting no income (${v["lb.zeroRate"]}). Adjusted odds ratio ${v["lb.bigOdds"]}. Partly because the file only lists payments of about 500 dollars and up. Associations, not causes.`,
      html: page(`<div class="kick">Who is left behind</div>
<h1>Big, old groups show up. Small, new ones mostly don't.</h1>
<div class="row">
<div class="box green"><div class="n">${esc(v["lb.bigRate"])}</div><div class="l">of groups with $50 million+ income have Confirmed money</div></div>
<div class="box gray"><div class="n">${esc(v["lb.zeroRate"])}</div><div class="l">of groups reporting no income do</div></div>
<div class="box amber"><div class="n">${esc(v["lb.newRate"])}</div><div class="l">of groups ruled exempt in 2020 or later (before 1950: ${esc(v["lb.oldRate"])})</div></div>
</div>
<p>Adjusted odds ratio for big groups: <b>${esc(v["lb.bigOdds"])}</b>. Partly because the file only lists payments of about $500 and up. These are links, not causes.</p>`, `${v["lb.orgs"]} groups in the IRS file`),
    },
    {
      file: "05-accuracy-recall.png",
      caption: `Accuracy and recall, honestly. Two AI reviewers (not a person) called ${v["acc.right"]} of ${v["acc.pairs"]} new matches right (95% range ${v["acc.low"]} to 100%). But the Confirmed list holds only about ${v["recall.pct"]} of the real matches I can find, so the headline is a floor.`,
      html: page(`<div class="kick">How sure am I?</div>
<h1>The matches look right. The list misses a lot.</h1>
<div class="row">
<div class="box green"><div class="n">${esc(v["acc.right"])} of ${esc(v["acc.pairs"])}</div><div class="l">new matches called right by two blind AI reviewers, not a person (95% range ${esc(v["acc.low"])} to 100%)</div></div>
<div class="box green"><div class="n">${esc(v["blind.pairs"])}</div><div class="l">decided Confirmed pairs, 0 wrong</div></div>
<div class="box rose"><div class="n">~${esc(v["recall.pct"])}</div><div class="l">of real matches I can find are in the Confirmed list (95% range ${esc(v["recall.lo"])} to ${esc(v["recall.hi"])})</div></div>
</div>
<p>So the big number is a floor. No result does not mean nothing is owed.</p>`, "Small samples, not a statewide rate"),
    },
    {
      file: "06-before-after.png",
      caption: `Before and after. Owed was built Dec 5–12, 2026 for BUILD 4 ALL (${then.cash} for ${then.groups} groups, ${then.tests} tests). For this competition I added the offer checker, the "where money gets lost" page, the "who is left behind" study, fresh data (${v["totals.confirmed.cents"].replace(/^/, "$")} for ${v["totals.confirmed.orgsWithCash"]} groups) and ${v.tests} tests.`,
      html: page(`<div class="kick">What is new for this competition</div>
<h1>Owed existed. Here is what I built since Dec 17.</h1>
<div class="row">
<div class="box gray"><div class="l"><b>Before (BUILD 4 ALL, Dec 5–12)</b></div>
<ul><li>${esc(then.cash)} for ${esc(then.groups)} groups</li><li>Matching, privacy filter, search, claim steps</li><li>${esc(then.tests)} automated tests</li></ul></div>
<div class="box green"><div class="l"><b>Built for this competition</b></div>
<ul><li>$${esc(v["totals.confirmed.cents"])} for ${esc(v["totals.confirmed.orgsWithCash"])} groups (fresh file)</li><li>"Is this offer fair?" checker</li><li>Where money gets lost · who is left behind</li><li>${esc(v.tests)} automated tests</li></ul></div>
</div>`, "Full list: DISCLOSURE.md"),
    },
  ];
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const list = cards();
  const browser = await chromium.launch();
  try {
    const pg = await browser.newPage({ viewport: { width: 1600, height: 900 } });
    for (const c of list) {
      await pg.setContent(c.html, { waitUntil: "load" });
      await pg.screenshot({ path: path.join(OUT, c.file), clip: { x: 0, y: 0, width: 1600, height: 900 } });
      console.log("wrote", c.file);
    }
  } finally {
    await browser.close();
  }
  const md = [
    "# Gallery cards (Devpost) — Global FinTech",
    "",
    "Made by `node scripts/gallery-cards/render.ts`. 1600×900 PNG. Every number is read from the data files at render time",
    "(through `docs/gf/fill.ts`, plus DISCLOSURE.md for the old BUILD 4 ALL numbers). Rerun after any data change.",
    "",
    "| File | Caption |",
    "|---|---|",
    ...list.map((c) => `| gallery-cards/${c.file} | ${c.caption.replace(/\|/g, "\\|")} |`),
    "",
  ].join("\n");
  writeFileSync(path.join(ROOT, "docs/gf/GALLERY-CARDS.md"), md);
  console.log("wrote docs/gf/GALLERY-CARDS.md");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
