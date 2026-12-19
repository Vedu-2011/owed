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

export function buildClips(): Clip[] {
  const v = buildValues();
  const org = json("public-data/live/index.json").orgs.find((o: any) => o.ein === "770039617");
  const ok = json("public-data/live/ok/index.json");
  const okNotes = readFileSync(path.join(ROOT, "docs/DATA-NOTES.md"), "utf8");
  const okCheck = okNotes.match(/\*\*0 wrong, (\d+) right, (\d+) can't tell\*\*/);
  if (!okCheck) throw new Error("Cannot find the Oklahoma blind-check result in DATA-NOTES.md");
  const okC = ok.totals.confirmed;
  const county = json("analysis/county/county-rates.json").compare.nonmetroVsMetroRateRatio;
  const looserText = readFileSync(path.join(ROOT, "analysis/recall-variant/REPORT.md"), "utf8");
  const looserMoney = looserText.match(/Together they point to about \*\*(\$[\d.]+ million) more\*\*/);
  const looserPct = looserText.match(/about \*\*(\d+)% on top of the headline\*\*/);
  if (!looserMoney || !looserPct) throw new Error("Cannot find the looser-rules result in analysis/recall-variant/REPORT.md");
  return [
    { slug: "00-title", shot: "Card (gallery 01-problem): California is holding money that belongs to nonprofits, with the headline. 4 s.",
      line: `California is holding money that belongs to nonprofits. Most never hear about it.` },
    { slug: "01-real-group", shot: "Group page of the church (/org/770039617): name, amount, 'why I think it is this group'. Desktop.",
      line: `A church in ${org.city}, California. The State is holding ${usd(org.totalConfirmed)} for it.` },
    { slug: "02-home-headline", shot: "Home: the headline number and file dates. Desktop.",
      line: `It is one of ${v["totals.confirmed.orgsWithCash"]} nonprofits I matched, owed $${v["totals.confirmed.cents"]} together. Half are owed ${v.halfBelow} or less. And some people who offer to help take a cut.` },
    { slug: "03-insights", shot: "/insights: scroll the commission line, holders, treasurer tips. Desktop.",
      line: `I built Owed to find this money, and the voice you hear is AI. Where does the money get lost? One commission payment is ${v["topType.share"]} of the dollars, so I show counts too. Finders could take up to ${v.feeCeiling}, if every group hired one.` },
    { slug: "04-check-offer", shot: "/check: type the church's amount, a 25% fee, press the button; verdict and law quote. Desktop.",
      line: `New here: the offer checker. A finder asks for twenty-five percent of ${v["example.cash"]}. California allows ten at most. The checker says stop and quotes the law. At ten percent the group keeps ${v["example.keep"]}.` },
    { slug: "05-letter-reply", shot: "/check: paste the 'over the limit' sample letter, press Scan (risky words marked), then the written reply under the verdict. Desktop.",
      line: `Finders also send letters. I paste one in and Owed marks risky words, like a fee over ten percent or money up front. Then it writes a reply I can copy. Fixed rules, no AI, and nothing leaves my browser.` },
    { slug: "06-check-phone", shot: "/check on a phone (375px), same offer, verdict. Phone.",
      line: `It works on a phone.` },
    { slug: "07-research", shot: "/research: the accuracy table, recall, then 'Who is left behind?' and the download pack. Desktop.",
      line: `How sure am I? Two AI reviewers, not a person, read ${v["acc.pairs"]} random matches: ${v["acc.right"]} same group, ${v["acc.wrong"]} different. But Confirmed holds only about ${v["recall.pct"]} of the real matches I can find, so the total is a floor. I compared these groups with all ${v["lb.orgs"]} California nonprofits: the biggest are the most likely to be on the list. The data and code are free to download.` },
    { slug: "08-findings", shot: "Card made from analysis/county and analysis/recall-variant: two findings, each with its number and its caveat. Desktop.",
      line: `Two more checks. Rural and urban counties show no clear difference: ratio ${county.rr.toFixed(2)}, range ${county.lo.toFixed(2)} to ${county.hi.toFixed(2)}. And looser matching rules point to about ${looserMoney[1]} more, but one property is a third of it, so I do not add it.` },
    { slug: "09-oklahoma", shot: "/ok: Oklahoma page with its total and the blind-check line. Desktop.",
      line: `I also ran Oklahoma: ${usd(okC.dollars)} for ${int(okC.orgs)} groups, on its own page. ${okCheck[1]} of 100 checked pairs right, none wrong. Its file has no claim status, so it says reported, not unclaimed.` },
    { slug: "10-spanish", shot: "/es/check: the same offer in Spanish. Desktop.",
      line: `It works in Spanish too.` },
    { slug: "11-close", shot: "Card (gallery 06-before-after): what existed before and what is new since Dec 17. Voice gives the AI disclosure.",
      line: `Owed began at an earlier hackathon. The offer checker, the letter scanner, the loss page and the research checks are new here. AI helped me write the code; the matching and money math are plain code. This is not legal advice. Check the group. Check the offer. Keep what's yours.` },
  ];
}

const words = (s: string) => s.trim().split(/\s+/).length;
export function render(): { script: string; voice: string; wordCount: number } {
  const clips = buildClips();
  const total = clips.reduce((n, c) => n + words(c.line), 0);
  const secs = Math.round((total / 150) * 60);
  const script = [
    "# SCRIPT v4 — Owed for Global FinTech (gf10, Dec 19, 2026)",
    "",
    "Generated by `node docs/gf/video.ts` from the data files. Do not edit by hand. Limit 2:30. Voice: AI voiceover, the free macOS voice Samantha (planner decision, Dec 18).",
    "The video says the voice is AI. \"I\", not \"we\". Opens on a title card and one real small group, then the offer checker, the letter scanner and reply writer, where money gets lost, the research range, Oklahoma with its caveats, and the close.",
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
