// Renders 12 Devpost gallery cards (1600x900 PNG) and the video thumbnail (1280x720 PNG) from the data files.
// Run: node scripts/gallery-cards/render.ts      (Node 22+ strips the types)
// Every number comes from docs/gf/fill.ts buildValues() (which reads public-data/live, bench, VALIDATION.md),
// public-data/live/ok/index.json, docs/DATA-NOTES.md, docs/gf/DISCLOSURE.md or lib/check/words.ts. No number is typed here.
// App pictures inside cards come from docs/gf/gallery-cards/shots/ (made by scripts/gallery-cards/shots.ts).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { buildValues } from "../../docs/gf/fill.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "docs/gf/gallery-cards");
const THUMB = path.join(ROOT, "docs/gf/thumbnail.png");
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");
const must = <T>(v: T | null | undefined, what: string): T => {
  if (v === null || v === undefined) throw new Error(`Cannot find ${what}`);
  return v;
};
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const usd = (c: number) => `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const int = (n: number) => n.toLocaleString("en-US");

// The example offer: the checker's sample fee of 25%, on the real example group's amount.
const EXAMPLE_FEE_PCT = 25;

export interface Card {
  file: string;
  caption: string;
  html: string;
}

export function cardData() {
  const v = buildValues();
  const disclosure = read("docs/gf/DISCLOSURE.md");
  const then = must(disclosure.match(/Headline then: (\$[\d,.]+) Confirmed for (\d+) groups/), "old headline in DISCLOSURE.md");
  const oldTests = must(disclosure.match(/(\d+) automated tests/)?.[1], "old test count in DISCLOSURE.md");
  const words = read("lib/check/words.ts");
  // The verdict the live checker shows for a fee over the 10% cap (the sample offer on card 03).
  const stop = must(words.match(/verdictCap: "([^"]+)"/)?.[1], "over-cap verdict in lib/check/words.ts");
  const validation = read("public-data/live/download/VALIDATION.md");
  const sum = must(validation.match(/0 wrong in (\d+) \+ (\d+) \+ (\d+) = (\d+) decided Confirmed pairs/), "287 = a + b + c line in VALIDATION.md");
  const unsure = must(validation.match(/150 random Confirmed[^|]*\|[^|]*Confirmed: \d+ same, 0 different, (\d+) can't tell/)?.[1], "can't-tell count of check 3 in VALIDATION.md");
  const pipe = JSON.parse(read("public-data/live/pipeline.json"));
  const cashCents = Math.round(Number(v["example.cash"].replace(/[$,]/g, "")) * 100);
  const askCents = Math.round((cashCents * EXAMPLE_FEE_PCT) / 100);
  const ok = JSON.parse(read("public-data/live/ok/index.json")).totals.confirmed;
  const okCheck = must(read("docs/DATA-NOTES.md").match(/\*\*0 wrong, (\d+) right, (\d+) can't tell\*\*/), "Oklahoma blind check in DATA-NOTES.md");
  return {
    v,
    then: { cash: then[1], groups: then[2], tests: oldTests, fileDate: must(disclosure.match(/Headline then: [^(]*\(State file dated ([^;]+);/)?.[1], "old State file date in DISCLOSURE.md") },
    blind: { a: sum[1], b: sum[2], c: sum[3], total: sum[4], unsure },
    stateProps: int(pipe.stateProperties),
    stop,
    ask: usd(askCents),
    feePct: EXAMPLE_FEE_PCT,
    ok: { cash: usd(Math.round(ok.dollars * 100)), groups: int(ok.orgsWithCash), right: okCheck[1], unsure: okCheck[2], checked: String(Number(okCheck[1]) + Number(okCheck[2])) },
    // The whole-dollar headline the home page shows (cents dropped, never rounded up).
    wholeDollars: `$${v["totals.confirmed.cents"].replace(/\.\d\d$/, "")}`,
  };
}

const shot = (file: string) => `data:image/png;base64,${readFileSync(path.join(OUT, "shots", file)).toString("base64")}`;

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{width:1600px;height:900px;background:#FBF8F2;color:#1C2420;font-family:"Public Sans",ui-sans-serif,system-ui,-apple-system,sans-serif;padding:72px 96px;display:flex;flex-direction:column;overflow:hidden}
.kick{font-size:26px;font-weight:700;color:#0E5A3A;letter-spacing:.02em;text-transform:uppercase}
.num{color:#0E5A3A;opacity:.55;margin-right:14px}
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
.foot{margin-top:auto;padding-top:20px;font-size:22px;color:#55605A;display:flex;justify-content:space-between}
.brand{font-weight:700;color:#0E5A3A}
ul{margin-top:18px;padding-left:0;list-style:none}
li{font-size:28px;line-height:1.35;margin-top:12px}
/* hook card */
.hook{background:#0E5A3A;color:#FBF8F2}
.hook .kick{color:#BFE3CD}.hook .num{color:#BFE3CD}
.hook .mega{font-family:"Source Serif 4",Georgia,serif;font-size:250px;font-weight:700;line-height:1;margin-top:40px;letter-spacing:-.02em}
.hook h1{font-size:68px;margin-top:22px}
.hook p{color:#D7EBDF}
.hook .foot{color:#BFE3CD}.hook .brand{color:#FBF8F2}
/* picture cards: caption left, app picture right */
.split{display:flex;gap:56px;flex:1;min-height:0;margin-top:8px}
.say{flex:0 0 560px;display:flex;flex-direction:column}
.say h1{font-size:56px}
.say p{font-size:29px}
.pic{flex:1;min-height:0;border-radius:28px;overflow:hidden;box-shadow:0 18px 48px rgba(28,36,32,.14);background:#fff}
.pic img{width:100%;height:100%;object-fit:cover;object-position:top}
.pic.fit{flex:1;align-self:center;height:auto}
.pic.fit img{height:auto;display:block}
.tallphone{flex:0 0 440px;margin:0 auto;height:100%;border-radius:48px;background:#1C2420;padding:13px;box-shadow:0 18px 48px rgba(28,36,32,.18)}
.tallphone img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:36px;display:block}
/* how it works */
.flow{display:flex;align-items:stretch;gap:18px;margin-top:56px}
.step{flex:1;border-radius:24px;padding:32px 30px;box-shadow:0 6px 24px rgba(28,36,32,.06)}
.step .t{font-family:"Source Serif 4",Georgia,serif;font-size:40px;font-weight:700;line-height:1.1}
.step .d{font-size:25px;line-height:1.35;margin-top:14px}
.step .k{font-size:22px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.7}
.arrow{align-self:center;font-size:56px;color:#0E5A3A;font-weight:700}
`;

function page(body: string, foot: string, cls = "") {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${CSS}</style></head><body class="${cls}">${body}
<div class="foot"><span><span class="brand">Owed</span> · For learning and checking only. Not financial or legal advice.</span><span>${esc(foot)}</span></div></body></html>`;
}

const kick = (n: number, text: string) => `<div class="kick"><span class="num">${String(n).padStart(2, "0")}</span>${esc(text)}</div>`;

// "screen" fills the frame (cropped from the top), "fit" shows the whole picture, "phone" puts it in a phone.
function pictureCard(n: number, k: string, title: string, body: string, img: string, foot: string, frame: "screen" | "fit" | "phone" = "screen") {
  const picture = frame === "phone"
    ? `<div class="tallphone"><img alt="" src="${shot(img)}"></div>`
    : `<div class="pic${frame === "fit" ? " fit" : ""}"><img alt="" src="${shot(img)}"></div>`;
  return page(`${kick(n, k)}<div class="split"><div class="say"><h1>${title}</h1><p>${body}</p></div>${picture}</div>`, foot);
}

export function cards(): Card[] {
  const { v, then, stop, ask, feePct, ok, wholeDollars, blind, stateProps } = cardData();
  const total = `$${v["totals.confirmed.cents"]}`;
  const groups = v["totals.confirmed.orgsWithCash"];
  const dated = `State file ${v.fileDate} · IRS file ${v.irsDate}`;
  return [
    {
      file: "01-hook.png",
      caption: `California is holding ${total} for ${groups} nonprofits that never claimed it (Confirmed matches only). Half of them are owed ${v.halfBelow} or less. Owed finds the money, checks finder offers and shows how to claim it for free.`,
      html: page(`${kick(1, "Owed · money the State is holding for nonprofits")}
<div class="mega">${esc(wholeDollars)}</div>
<h1>held for ${esc(groups)} California nonprofits.</h1>
<p>Exactly ${esc(total)}, Confirmed matches only, so this is a floor. Half are owed ${esc(v.halfBelow)} or less. Claiming is free on the State Controller's site. Owed is not the State.</p>`, dated, "hook"),
    },
    {
      file: "02-how-it-works.png",
      caption: `How it works. The State's file (${v.stateRows} rows, ${stateProps} distinct properties, because one property can list several owners) is matched to the IRS list of ${v.irsOrgs} nonprofits. ${v.pairs} name pairs are scored by plain code, and only matches with proof are called Confirmed. Then Owed shows the free way to claim.`,
      html: page(`${kick(2, "How it works")}
<h1>Two public lists, matched by code, with proof.</h1>
<div class="flow">
<div class="step gray"><div class="k">1 · State file</div><div class="t">${esc(v.stateRows)} rows</div><div class="d">${esc(stateProps)} distinct properties (one property can list several owners), dated ${esc(v.fileDate)}</div></div>
<div class="arrow">→</div>
<div class="step amber"><div class="k">2 · IRS list</div><div class="t">${esc(v.irsOrgs)} nonprofits</div><div class="d">Every California charity, dated ${esc(v.irsDate)}</div></div>
<div class="arrow">→</div>
<div class="step green"><div class="k">3 · Match + proof</div><div class="t">${esc(v.pairs)} pairs</div><div class="d">Name, city and address scored. Only sure ones are Confirmed.</div></div>
<div class="arrow">→</div>
<div class="step rose"><div class="k">4 · Claim free</div><div class="t">${esc(groups)} groups</div><div class="d">Steps for the State's own site. Never pay anyone to claim.</div></div>
</div>`, "Plain code does the matching and the money math. No AI decides a match."),
    },
    {
      file: "03-offer-checker.png",
      caption: `The offer checker. A finder asks for ${feePct}% of ${v["example.cash"]}. California caps finder fees at 10%, so the most they may take is ${v["example.cap"]}. Plain rules with sources, no AI.`,
      html: page(`${kick(3, "Is this offer fair?")}
<h1>A finder wants ${feePct}% of ${esc(v["example.cash"])}.</h1>
<div class="verdict">${esc(stop)}</div>
<div class="row">
<div class="box rose"><div class="n">${esc(ask)}</div><div class="l">what the finder asked for</div></div>
<div class="box amber"><div class="n">${esc(v["example.cap"])}</div><div class="l">the most the law allows (10% cap, CCP section 1582)</div></div>
<div class="box green"><div class="n">${esc(v["example.cash"])}</div><div class="l">what you keep if you claim it yourself, for free</div></div>
</div>`, "Plain rules, each with a source link"),
    },
    {
      file: "04-reply-writer.png",
      caption: `The reply writer (on "Is this offer fair?"). After a bad offer, Owed writes a short, polite "no thank you" that cites the 10% cap and asks for the State property ID. You copy it and send it yourself. Fixed text, no AI, nothing leaves the browser.`,
      html: pictureCard(4, "Reply writer", "Say no politely, with the law in hand.", "After a bad offer, Owed writes a short note you can copy. It cites the 10% cap and asks for the State property ID. You send it yourself. Fixed text, no AI.", "reply.png", "Is this offer fair? · reply writer"),
    },
    {
      file: "05-claim-packet.png",
      caption: `The claim packet (/check/packet). One printable page for a group: each payment with its State ID and who sent it, the total (${v["example.cash"]} for this church), the most a finder could take (${v["example.cap"]}), and the free steps on the State's site.`,
      html: pictureCard(5, "Claim packet", "One page to print and take to the board.", `Each payment with its State ID, the total, and the most a finder could take (${esc(v["example.cap"])} of ${esc(v["example.cash"])} here). Then the free steps on the State's own site.`, "packet.png", "Real group from the State file · /check/packet"),
    },
    {
      file: "06-checkup.png",
      caption: `The money check-up (/checkup) for treasurers. Seven yes / no / not sure questions turn into a short to-do list, each tip with a number from the State's file and a source. English and Spanish, no AI, nothing stored.`,
      html: pictureCard(6, "Money check-up", "Seven questions, one to-do list.", "For a volunteer treasurer. Each \"no\" or \"not sure\" becomes a tip with a number from the State's file and a source. English and Spanish. Nothing is stored.", "checkup.png", "/checkup · works on a phone", "phone"),
    },
    {
      file: "07-phone.png",
      caption: `Phone first. Every page is built for a 375-pixel phone screen. Here is the offer checker on a phone: the verdict says the fee is over California's 10% limit and shows what you keep if you claim it yourself (${v["example.cash"]}). A treasurer can check an offer while the finder is still on the line.`,
      html: pictureCard(7, "Made for a phone", "Check an offer while the finder is still on the line.", `Every page is built for a 375-pixel phone screen. The verdict shows the 10% limit and what you keep if you claim it yourself, for free.`, "phone-check.png", "375-pixel screen, real page · /check", "phone"),
    },
    {
      file: "08-where-lost.png",
      caption: `Where the money gets lost. ${v["topType.label"]} are ${v["topType.share"]} of Confirmed dollars, one holder kind called "other" is ${v["holderOther.share"]}, and the top 10 holders have ${v["hold.top10"]} (range ${v["hold.top10Lo"]} to ${v["hold.top10Hi"]}).`,
      html: page(`${kick(8, "Where the money gets lost")}
<h1>A few kinds of payment and a few companies hold most of it.</h1>
<div class="row">
<div class="box green"><div class="n">${esc(v["topType.share"])}</div><div class="l">of dollars are ${esc(v["topType.label"].toLowerCase())}. One single payment is ${esc(v["topProperty.dollars"])}.</div></div>
<div class="box amber"><div class="n">${esc(v["hold.top10"])}</div><div class="l">of dollars sit with the top 10 of ${esc(v["hold.n"])} holders (range ${esc(v["hold.top10Lo"])} to ${esc(v["hold.top10Hi"])})</div></div>
<div class="box gray"><div class="n">${esc(v["hold.top1"])}</div><div class="l">with the single biggest holder, a health plan</div></div>
</div>
<p>Because one payment is so big, the page shows counts next to dollars.</p>`, dated),
    },
    {
      file: "09-left-behind.png",
      caption: `Who is left behind. Of ${v["lb.orgs"]} California nonprofits, big ones (income of 50 million dollars or more) are far more likely to have Confirmed money (${v["lb.bigRate"]}) than groups reporting no income (${v["lb.zeroRate"]}). Adjusted odds ratio ${v["lb.bigOdds"]}. Partly because the file only lists payments of about 500 dollars and up. Associations, not causes.`,
      html: page(`${kick(9, "Who is left behind")}
<h1>The State only lists payments of about $500 and up, so small groups barely show.</h1>
<div class="row">
<div class="box green"><div class="n">${esc(v["lb.bigRate"])}</div><div class="l">of groups with $50 million+ income have Confirmed money</div></div>
<div class="box gray"><div class="n">${esc(v["lb.zeroRate"])}</div><div class="l">of groups reporting no income have Confirmed money</div></div>
<div class="box amber"><div class="n">${esc(v["lb.newRate"])}</div><div class="l">of groups ruled exempt in 2020 or later (before 1950: ${esc(v["lb.oldRate"])})</div></div>
</div>
<p>Adjusted odds ratio for big groups: <b>${esc(v["lb.bigOdds"])}</b>. Big, old groups show up far more often. These are links, not causes.</p>`, `${v["lb.orgs"]} groups in the IRS file`),
    },
    {
      file: "10-accuracy-recall.png",
      caption: `Accuracy and recall, honestly. Two AI reviewers (not a person) called ${v["acc.right"]} of ${v["acc.pairs"]} new matches right (95% range ${v["acc.low"]} to 100%). But the Confirmed list holds only about ${v["recall.pct"]} of the real matches I can find, so the headline is a floor. The ${blind.total} decided pairs with 0 wrong = ${blind.a} + ${blind.b} + ${blind.c} from three checks; the ${blind.unsure} of 150 not counted were "Can't tell", not wrong.`,
      html: page(`${kick(10, "How sure am I?")}
<h1>The matches look right. The list misses a lot.</h1>
<div class="row">
<div class="box green"><div class="n">${esc(v["acc.right"])} of ${esc(v["acc.pairs"])}</div><div class="l">new matches called right by two blind AI reviewers, not a person (95% range ${esc(v["acc.low"])} to 100%)</div></div>
<div class="box green"><div class="n">${esc(v["blind.pairs"])}</div><div class="l">decided Confirmed pairs, 0 wrong (${esc(blind.a)} + ${esc(blind.b)} + ${esc(blind.c)} from three checks)</div></div>
<div class="box rose"><div class="n">~${esc(v["recall.pct"])}</div><div class="l">of real matches I can find are in the Confirmed list (95% range ${esc(v["recall.lo"])} to ${esc(v["recall.hi"])})</div></div>
</div>
<p>${esc(blind.total)} = ${esc(blind.a)} + ${esc(blind.b)} + ${esc(blind.c)}. The ${esc(blind.unsure)} of 150 not counted were "Can't tell", not wrong. The big number is a floor: no result does not mean nothing is owed.</p>`, "Small samples, not a statewide rate"),
    },
    {
      file: "11-oklahoma.png",
      caption: `A second state (/ok). The same code ran on Oklahoma's file: ${ok.cash} in Confirmed matches for ${ok.groups} groups. A blind check found ${ok.right} right, 0 wrong and ${ok.unsure} unsure out of ${ok.checked}. Oklahoma's file has no claim status, so the page says "reported", and it is never added to the California number.`,
      html: pictureCard(11, "A second state", "The same code works on Oklahoma.", `${esc(ok.cash)} in Confirmed matches for ${esc(ok.groups)} groups. Blind check: ${esc(ok.right)} right, 0 wrong, ${esc(ok.unsure)} unsure out of ${esc(ok.checked)}. It is a separate list, never added to California.`, "ok.png", "/ok · Oklahoma's own file and claim site"),
    },
    {
      file: "12-before-after.png",
      caption: `Before and after. Owed was built Dec 5–12, 2026 for BUILD 4 ALL (${then.cash} for ${then.groups} groups in the State file of ${then.fileDate}, ${then.tests} tests). For this competition I added the offer checker, the letter scanner and reply writer, the claim packet, the money check-up, the "where money gets lost" page, the "who is left behind" study, Oklahoma, fresh data (${total} for ${groups} groups in the State file of ${v.fileDate}) and ${v.tests} tests.`,
      html: page(`${kick(12, "What is new for this competition")}
<h1>Owed existed. Here is what I built since Dec 17.</h1>
<p style="margin-top:14px">Money compared file to file: State file of ${esc(then.fileDate)} (BUILD 4 ALL) vs State file of ${esc(v.fileDate)} (now).</p>
<div class="row">
<div class="box gray" style="flex:0 0 540px"><div class="l"><b>Before (BUILD 4 ALL, Dec 5–12)</b></div>
<ul><li>${esc(then.cash)} for ${esc(then.groups)} groups (file of ${esc(then.fileDate)})</li><li>Matching, privacy filter, search, claim steps</li><li>${esc(then.tests)} automated tests</li></ul></div>
<div class="box green"><div class="l"><b>Built for this competition</b></div>
<ul><li>${esc(total)} for ${esc(groups)} groups (file of ${esc(v.fileDate)})</li><li>Offer checker · letter scanner · reply writer</li><li>Claim packet · money check-up for treasurers</li><li>Where money gets lost · who is left behind · Oklahoma</li><li>${esc(v.tests)} automated tests</li></ul></div>
</div>`, "Full list: DISCLOSURE.md"),
    },
    {
      file: "13-extension.png",
      caption: `The Chrome extension. Owed shows up where treasurers already look: on a ProPublica Nonprofit Explorer page for a California group, a card says how much the State is holding, who holds it, the file date, and gives a "Make my claim kit" button. It also adds the 10% finder-fee warning to State Controller search results. Free, no sign-up, no network calls, no permissions. Load unpacked (not in the Chrome Web Store yet). Picture: the real ProPublica page for one matched group.`,
      html: pictureCard(13, "Chrome extension", "Owed shows up on the page you are already reading.", "Open a California group on ProPublica and a card tells you if the State is holding money for it, who holds it, and how to claim it free. No sign-up, nothing sent anywhere.", "ext-card.png", "Owed for Chrome · a real ProPublica page", "fit"),
    },
  ];
}

const THUMB_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{width:1280px;height:720px;background:#0E5A3A;color:#FBF8F2;font-family:"Public Sans",ui-sans-serif,system-ui,-apple-system,sans-serif;padding:64px 80px;display:flex;flex-direction:column;overflow:hidden}
.title{font-family:"Source Serif 4",Georgia,serif;font-size:150px;font-weight:700;line-height:1}
.money{font-family:"Source Serif 4",Georgia,serif;font-size:190px;font-weight:700;line-height:1;margin-top:40px;color:#FFE7A8;letter-spacing:-.02em}
.sub{font-size:52px;font-weight:700;line-height:1.15;margin-top:26px}
.tag{margin-top:auto;font-size:30px;color:#BFE3CD}
`;

export function thumbnail(): { html: string; text: string } {
  const { v, wholeDollars } = cardData();
  const groups = v["totals.confirmed.orgsWithCash"];
  const text = `Owed · ${wholeDollars} held for ${groups} California nonprofits`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${THUMB_CSS}</style></head><body>
<div class="title">Owed</div>
<div class="money">${esc(wholeDollars)}</div>
<div class="sub">held for ${esc(groups)} California nonprofits</div>
<div class="tag">Find it. Check the offer. Claim it free.</div></body></html>`;
  return { html, text };
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const list = cards();
  const thumb = thumbnail();
  const browser = await chromium.launch();
  try {
    const pg = await browser.newPage({ viewport: { width: 1600, height: 900 } });
    for (const c of list) {
      await pg.setContent(c.html, { waitUntil: "load" });
      await pg.screenshot({ path: path.join(OUT, c.file), clip: { x: 0, y: 0, width: 1600, height: 900 } });
      console.log("wrote", c.file);
    }
    const tp = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await tp.setContent(thumb.html, { waitUntil: "load" });
    await tp.screenshot({ path: THUMB, clip: { x: 0, y: 0, width: 1280, height: 720 } });
    console.log("wrote thumbnail.png");
  } finally {
    await browser.close();
  }
  const md = [
    "# Gallery cards (Devpost) — Global FinTech",
    "",
    "Made by `node scripts/gallery-cards/render.ts`. 1600×900 PNG, in judge order. Every number is read from the data files at",
    "render time (through `docs/gf/fill.ts`, plus DISCLOSURE.md for the old BUILD 4 ALL numbers and DATA-NOTES.md for Oklahoma).",
    "App pictures come from `docs/gf/gallery-cards/shots/` (remake with `BASE_URL=http://localhost:<port> node scripts/gallery-cards/shots.ts`",
    "while the app runs with OWED_DATA=live). Rerun after any data change. Upload in this order; paste each caption under its image.",
    "",
    "| File | Caption |",
    "|---|---|",
    ...list.map((c) => `| gallery-cards/${c.file} | ${c.caption.replace(/\|/g, "\\|")} |`),
    "",
    "## Video thumbnail",
    "",
    `docs/gf/thumbnail.png (1280×720): "${thumb.text}". Use it as the YouTube thumbnail.`,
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
