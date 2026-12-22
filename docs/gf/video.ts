// Writes docs/gf/SCRIPT.md (v4) and docs/gf/VOICEOVER.txt. Every number comes from fill.ts / the data files; none is typed here.
// Run: node docs/gf/video.ts        (Node 22+ strips the types itself)
// VOICEOVER.txt = one line per clip, in clip order, exactly the words to read. Audio is made by _video/gf/make-video.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildValues } from "./fill.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const json = (p: string) => JSON.parse(readFileSync(path.join(ROOT, p), "utf8"));
const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const int = (n: number) => n.toLocaleString("en-US");

export interface Clip { slug: string; shot: string; line: string }

/** The two report findings read by clip 08 and drawn on its card. */
export function findings() {
  const county = json("analysis/county/county-rates.json").compare.nonmetroVsMetroRateRatio;
  const text = readFileSync(path.join(ROOT, "analysis/recall-variant/REPORT.md"), "utf8");
  const money = text.match(/Together they point to about \*\*(\$[\d.]+ million) more\*\*/);
  const pct = text.match(/about \*\*(\d+)% on top of the headline\*\*/);
  if (!money || !pct) throw new Error("Cannot find the looser-rules result in analysis/recall-variant/REPORT.md");
  return { county, looserMoney: money[1], looserPct: pct[1] };
}

/** The big opener caption (v3, P3/P14): the Confirmed total, its group count and the State file date. */
export function bigCaption(): { big: string; small: string } {
  const v = buildValues();
  return { big: `$${v["totals.confirmed.cents"]} Confirmed`, small: `held by California for ${v["totals.confirmed.orgsWithCash"]} nonprofits · State file of ${v.fileDate}` };
}

export function buildClips(): Clip[] {
  const v = buildValues();
  const org = json("public-data/live/index.json").orgs.find((o: any) => o.ein === "770039617");
  const ok = json("public-data/live/ok/index.json");
  const okNotes = readFileSync(path.join(ROOT, "docs/DATA-NOTES.md"), "utf8");
  const okCheck = okNotes.match(/\*\*0 wrong, (\d+) right, (\d+) can't tell\*\*/);
  if (!okCheck) throw new Error("Cannot find the Oklahoma blind-check result in DATA-NOTES.md");
  const okC = ok.totals.confirmed;
    return [
    { slug: "00-open", shot: "OPENER, the app working from 0:00: home, type 'somis' in the search, click the church, its group page, click the offer link, type a 25% fee, press the button, the verdict appears. Big caption from 0:01: the Confirmed total. Sped up to fit, under 10 s.",
      line: `A church in ${org.city} looks itself up. The State holds ${usd(org.totalConfirmed)} for it. A finder wants twenty-five percent.` },
    { slug: "01-verdict", shot: "/check verdict for that offer (from the link), slow zoom on the verdict box and 'what you keep'. Desktop.",
      line: `Owed checks the offer: too much. California allows ten percent at most. At ten percent the church keeps ${v["example.keep"]}.` },
    { slug: "02-home-headline", shot: "Home: the headline number, zoom in on it, then scroll. Desktop.",
      line: `It is one of ${v["totals.confirmed.orgsWithCash"]} nonprofits I matched, owed $${v["totals.confirmed.cents"]} together. Half are owed ${v.halfBelow} or less. I built Owed to find this money, and the voice you hear is AI.` },
    { slug: "03-insights", shot: "/insights: scroll the commission line, holders, treasurer tips. Desktop.",
      line: `Where does the money get lost? One commission payment is ${v["topType.share"]} of the dollars. Finders could take up to ${v.feeCeiling}, if every group hired one.` },
    { slug: "04-letter-reply", shot: "/check: paste the 'over the limit' sample letter, press Scan (risky words marked), then the written reply under the verdict. Desktop.",
      line: `Finders also send letters. I paste one in and Owed marks risky words, like a fee over ten percent or money up front. Then it writes a reply I can copy. Fixed rules, no AI, and nothing leaves my browser.` },
    { slug: "05-check-phone", shot: "/check on a phone (390px), same offer, the one verdict box. Phone.",
      line: `It works on a phone.` },
    { slug: "06-research", shot: "/research: the accuracy table, recall, then the download pack. Desktop.",
      line: `How sure am I? Two AI reviewers, not a person, read ${v["acc.pairs"]} random matches: ${v["acc.right"]} same group, ${v["acc.wrong"]} different. But Confirmed holds only about ${v["recall.pct"]} of the real matches I can find, so the total is a floor. The data and code are free to download.` },
    { slug: "07-oklahoma", shot: "/ok: Oklahoma page with its total and the blind-check line. Desktop.",
      line: `I also ran Oklahoma: ${usd(okC.dollars)} for ${int(okC.orgs)} groups. ${okCheck[1]} of 100 checked pairs right, none wrong. Its file has no claim status, so it says reported, not unclaimed.` },
    { slug: "08-spanish", shot: "/es/check: the same offer in Spanish. Desktop.",
      line: `It works in Spanish too.` },
    { slug: "09-close", shot: "Card (gallery 03-before-after): what existed before and what is new since Dec 17. Voice gives the AI disclosure.",
      line: `Owed began at an earlier hackathon. The checker, letter scanner, loss page and research checks are new here. AI helped me write the code; the matching and money math are plain code. This is not legal advice.` },
    { slug: "10-end", shot: "End card: owed-ashen.vercel.app and 'Winner: Best Education & Social Impact, BUILD 4 ALL'. Free, no sign-up.",
      line: `Check the group. Check the offer. Keep what's yours. Try it free at the link on screen.` },
  ];
}

const words = (s: string) => s.trim().split(/\s+/).length;
export function render(): { script: string; voice: string; wordCount: number } {
  const clips = buildClips();
  const total = clips.reduce((n, c) => n + words(c.line), 0);
  const secs = Math.round((total / 150) * 60);
  const script = [
    "# SCRIPT v5 (video v3) — Owed for Global FinTech (gf10, Dec 22, 2026)",
    "",
    "Generated by `node docs/gf/video.ts` from the data files. Do not edit by hand. Limit 2:30. Voice: AI voiceover, the free macOS voice Samantha (planner decision, Dec 18).",
    "The video says the voice is AI. \"I\", not \"we\". Opens on the app working (a church finds its money and the offer verdict appears before 0:10, with a big Confirmed-total caption by 0:05), then the headline with a zoom, where money gets lost, the letter scanner and reply writer, phone, the research range, Oklahoma with its caveats, Spanish, the close and an end card with the link.",
    "",
    "| # | Clip file | What is on screen | Words to read |",
    "|---|---|---|---|",
    ...clips.map((c, i) => `| ${i + 1} | ${c.slug} | ${c.shot} | ${c.line} |`),
    "",
    `Spoken words: ${total}. About ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")} at 150 words a minute (limit 2:30 = 375 words). Time a real read-through before recording.`,
    "",
    "## Rules",
    "- Say \"up to\" for finder fees; never \"saved\". Never \"first\": a look-alike GitHub data project exists (docs/gf/JUDGES.md).",
    "- Oklahoma is a separate page (/ok), never added to the California number. Never call Oklahoma money \"unclaimed\".",
    "- The offer check runs from the link (the verdict is in the page).",
    "- Recheck every number against public-data/live/**.json the day of recording.",
    "",
  ].join("\n");
  return { script, voice: clips.map((c) => c.line).join("\n") + "\n", wordCount: total };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { script, voice, wordCount } = render();
  writeFileSync(path.join(ROOT, "docs/gf/SCRIPT.md"), script);
  writeFileSync(path.join(ROOT, "docs/gf/VOICEOVER.txt"), voice);
  console.log(`wrote SCRIPT.md + VOICEOVER.txt (${wordCount} words)`);
}
