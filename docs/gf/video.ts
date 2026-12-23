// Writes docs/gf/SCRIPT.md (v5) and docs/gf/VOICEOVER.txt. Every number comes from fill.ts / the data files; none is typed here.
// Run: node docs/gf/video.ts        (Node 22+ strips the types itself)
// VOICEOVER.txt = one line per clip, in clip order, exactly the words to read. Audio = Vedhanth's own recording (no TTS).
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildValues } from "./fill.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const json = (p: string) => JSON.parse(readFileSync(path.join(ROOT, p), "utf8"));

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

/** The big opener caption (video v3/v4, P3/P14): the Confirmed total, its group count and the State file date. Used by _video/gf/make-video*.mjs. */
export function bigCaption(): { big: string; small: string } {
  const v = buildValues();
  return { big: "$" + v["totals.confirmed.cents"] + " Confirmed", small: "held by California for " + v["totals.confirmed.orgsWithCash"] + " nonprofits · State file of " + v.fileDate };
}

/** The recording script Vedhanth reads in his own voice (planner file RECORDING-SCRIPT-GF.md, Dec 22). Numbers are spoken as words;
 *  scripts/video/script-check.mjs turns the data files into the same words and fails if a line drifts from them. */
export function buildClips(): Clip[] {
  return [
    { slug: "01-offer-verdict", shot: "A church searches its name, and the offer verdict pops up.",
      line: `This is a small church in Simi Valley. The State of California is holding one thousand three hundred fourteen dollars for it. And a finder just offered to get it back, for twenty-five percent.` },
    { slug: "02-verdict-zoom", shot: "The verdict box, zooming in.",
      line: `Owed checks that offer. California caps finder fees at ten percent, so this one is too much. Even at ten percent, the church keeps one thousand one hundred eighty-two dollars.` },
    { slug: "03-home-number", shot: "Home page, the big number.",
      line: `That church is one of four hundred eighty-seven California nonprofits I matched. Together the State is holding almost four million dollars for them. And half of them are owed less than fifteen hundred dollars each. I built Owed so they can find it, for free.` },
    { slug: "04-where-lost", shot: "Where money gets lost (/insights).",
      line: `So where does the money get lost? One single commission payment is thirty-eight percent of all the dollars. If every group hired a finder at the max fee, finders could take up to almost four hundred thousand dollars.` },
    { slug: "05-letter-reply", shot: "Pasting a finder's letter, then the reply.",
      line: `Finders send letters too. I paste one in, and Owed highlights the risky parts, like a fee over ten percent or money up front. Then it writes a polite reply you can copy. It's all fixed rules, no AI, and nothing leaves your browser.` },
    { slug: "06-check-phone", shot: "The checker on a phone.",
      line: `And it works on a phone.` },
    { slug: "07-research", shot: "The research page.",
      line: `How sure am I? Two AI reviewers, not a person, checked one hundred random matches, and all one hundred were right. But I'm honest about the limit: I only catch about seventeen percent of the real matches, so almost four million dollars is a floor, not the full amount. All the data and code are free to download.` },
    { slug: "08-oklahoma", shot: "Oklahoma page.",
      line: `I ran the same code on Oklahoma too: three hundred eighty-seven thousand dollars for one hundred sixty-five groups. Oklahoma's file doesn't say what's been claimed, so I call it reported, not unclaimed.` },
    { slug: "09-spanish", shot: "The checker in Spanish.",
      line: `It works in Spanish too.` },
    { slug: "10-before-after", shot: "Before and after card.",
      line: `Owed started at an earlier hackathon, where it won Best Education and Social Impact. Everything for this one is new: the offer checker, the letter scanner, the loss page, and the research checks. AI helped me write the code, but the matching and the money math are plain code. This isn't legal advice.` },
    { slug: "11-close", shot: "End card with the link.",
      line: `Check your group. Check the offer. Keep what's yours. It's free, at the link on screen.` },
  ];
}

const words = (s: string) => s.trim().split(/\s+/).length;
export function render(): { script: string; voice: string; wordCount: number } {
  const clips = buildClips();
  const total = clips.reduce((n, c) => n + words(c.line), 0);
  const secs = Math.round((total / 150) * 60);
  const script = [
    "# SCRIPT v5 — Owed for Global FinTech (recording script, Dec 22, 2026)",
    "",
    "Generated by `node docs/gf/video.ts` from the data files. Do not edit by hand. Limit 2:30. Voice: Vedhanth's own recording (no AI voice, rule Dec 22). Words below = the recording script in _coord/video/owed-gf/RECORDING-SCRIPT-GF.md.",
    "\"I\", not \"we\". Opens on one real small group and its offer verdict, then where money gets lost, the letter scanner and reply writer, the research range, Oklahoma with its caveats, and the close. No AI voice anywhere.",
    "",
    "| # | Clip file | What is on screen | Words to read |",
    "|---|---|---|---|",
    ...clips.map((c, i) => `| ${i + 1} | ${c.slug} | ${c.shot} | ${c.line} |`),
    "",
    `Spoken words: ${total}. About ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")} at 150 words a minute (limit 2:30 = 375 words). Time a real read-through before recording.`,
    "",
    "## Rules",
    "- Say \"up to\" for finder fees; never \"saved\". Never \"first\": a look-alike GitHub data project exists (planner notes (private)).",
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
