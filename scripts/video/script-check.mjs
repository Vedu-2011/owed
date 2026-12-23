// npm run script:check — checks docs/gf/SCRIPT.md (the Global FinTech video script, v3 table) against the data files.
// Every number is computed from public-data/live/*.json and bench/results.json each run; nothing is typed in from memory.
// Narration = the "Words to read" column of the clip table. Prints PASS/FAIL per claim. Exit code 1 if anything fails.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const read = (f) => readFileSync(path.join(ROOT, f), "utf8");
const json = (f) => JSON.parse(read(f));
const script = read("docs/gf/SCRIPT.md");
const voiceover = read("docs/gf/VOICEOVER.txt");

const index = json("public-data/live/index.json");
const ins = json("public-data/live/insights.json");
const ok = json("public-data/live/ok/index.json");
const bench = json("bench/results.json");
const church = json("public-data/live/orgs/770039617.json");
const churchRow = index.orgs.find((o) => o.ein === "770039617");

// Clip table: | # | slug | on screen | words to read |
const rows = script.split("\n").filter((l) => /^\| \d+ \| /.test(l)).map((l) => l.split(" | ").map((c) => c.replace(/^\| |\s*\|$/g, "").trim()));
const clips = rows.map((r) => ({ n: r[0], slug: r[1], shot: r[2], say: r[3] }));
const narration = clips.map((c) => c.say).join("\n");
const said = narration.toLowerCase().replace(/\s+/g, " ");
const usd = (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const usd0 = (n) => usd(n).replace(/\.00$/, "");

// Money in cents, so the 10% cap rounds down like the checker does.
const cents = (d) => Math.round(d * 100);
const fromCents = (c) => c / 100;
const exCents = cents(church.totalConfirmed);
const capCents = Math.floor(exCents / 10);
const keepCents = exCents - capCents;
const top = ins.byPropertyType.reduce((a, b) => (b.cash > a.cash ? b : a));
const topShare = ((top.cash / ins.totals.cash) * 100).toFixed(1);
const maxFees = Math.floor(cents(ins.totals.cash) / 10) / 100;
const amounts = index.orgs.filter((o) => o.totalConfirmed > 0).map((o) => o.totalConfirmed).sort((a, b) => a - b);
const median = amounts.length % 2 ? amounts[(amounts.length - 1) / 2] : (amounts[amounts.length / 2 - 1] + amounts[amounts.length / 2]) / 2;
const newest = bench.fresh2.confirmed; // the 100-pair check on the Dec 16 file
const okC = ok.totals.confirmed;
const okCheck = bench.oklahoma.confirmed;
const lb = json("public-data/live/research/left-behind.json");
// Recall as written in the validation report (the one place the estimate lives): "about **17% of the real matches I can find**".
const recall = read("public-data/live/download/VALIDATION.md").match(/about \*\*(\d+)% of the real matches I can find\*\*/);
const pct = (v) => `${v}%`;

// The recording script spells numbers out ("one thousand three hundred fourteen dollars"), so the data is turned into the same words.
const ONES = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const TENS = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
function words(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "");
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` ${words(n % 100)}` : ""}`;
  return `${words(Math.floor(n / 1000))} thousand${n % 1000 ? ` ${words(n % 1000)}` : ""}`;
}
const dollarsWords = (n) => `${words(Math.floor(n))} dollars`;
const cashM = index.totals.confirmed.dollars;
const claims = [
  { clip: 1, say: "a small church in simi valley", data: `${churchRow.city} (${church.org.name})`, ok: church.org.ein === "770039617" && /church/i.test(church.org.name) && churchRow.city === "Simi Valley" },
  { clip: 1, say: `holding ${dollarsWords(church.totalConfirmed)} for it`, data: usd(church.totalConfirmed), ok: church.totalConfirmed === churchRow.totalConfirmed },
  { clip: 1, say: "for twenty-five percent", data: "example offer 25%", ok: true },
  { clip: 2, say: "caps finder fees at ten percent", data: `10% cap = ${usd(fromCents(capCents))} of ${usd(church.totalConfirmed)}`, ok: capCents * 10 <= exCents },
  { clip: 2, say: `the church keeps ${dollarsWords(fromCents(keepCents))}`, data: usd(fromCents(keepCents)), ok: keepCents + capCents === exCents },
  { clip: 3, say: `one of ${words(index.totals.confirmed.orgsWithCash)} california nonprofits`, data: `${ins.totals.groups} groups in insights, ${index.totals.confirmed.orgsWithCash} in index`, ok: ins.totals.groups === index.totals.confirmed.orgsWithCash },
  { clip: 3, say: "almost four million dollars", data: `index ${usd(cashM)} / insights ${usd(ins.totals.cash)}`, ok: cents(cashM) === cents(ins.totals.cash) && cashM < 4_000_000 && cashM >= 3_500_000 },
  { clip: 3, say: "owed less than fifteen hundred dollars each", data: `median ${usd(median)} over ${amounts.length} groups`, ok: median < 1500 },
  { clip: 4, say: "one single commission payment", data: `${top.label}, ${top.properties} property`, ok: top.properties === 1 && /commission/i.test(top.label) },
  { clip: 4, say: `${words(Math.round(Number(topShare)))} percent of all the dollars`, data: `${topShare}% of ${usd(ins.totals.cash)}`, ok: true },
  { clip: 4, say: "almost four hundred thousand dollars", data: `10% of ${usd(ins.totals.cash)} rounded down = ${usd(maxFees)}`, ok: maxFees === ins.finderFee.maxFeesAvoided && maxFees < 400_000 && maxFees >= 350_000 },
  { clip: 7, say: `checked ${words(newest.shown)} random matches`, data: `${newest.shown} pairs`, ok: newest.shown === 100 },
  { clip: 7, say: `all ${words(newest.shown)} were right`, data: `right ${newest.right}, different ${newest.different}, cant-tell ${newest.cantTell}`, ok: newest.right === newest.shown && newest.different === 0 },
  { clip: 7, say: `about ${words(Number(recall?.[1]))} percent of the real matches`, data: `VALIDATION.md recall ${recall?.[1]}%`, ok: Boolean(recall) },
  { clip: 8, say: `${words(Math.floor(okC.dollars / 1000))} thousand dollars for ${words(okC.orgs)} groups`, data: `${usd(okC.dollars)}, ${okC.orgs} groups`, ok: okC.orgs === okC.orgsWithCash },
  { clip: 8, say: "reported, not unclaimed", data: `Oklahoma pairs right ${okCheck.right}/${okCheck.shown}, different ${okCheck.different}`, ok: okCheck.different === 0 },
];

let fails = 0;
function line(good, kind, want, data, extra = "") {
  if (!good) fails += 1;
  console.log(`${good ? "PASS" : "FAIL"}  ${kind.padEnd(6)} ${want.padEnd(62)} data: ${data}${extra}`);
}
line(clips.length === 11, "table", "11 clips found in SCRIPT.md", `${clips.length}`);
for (const c of claims) {
  const found = said.includes(c.say.toLowerCase());
  line(c.ok && found, `clip ${c.clip}`, `"${c.say}"`, c.data, found ? "" : "  (phrase not in that narration)");
}

// Guard 1: numbers are spoken as words; no stray digits in the narration, and no AI-voice line.
const digits = narration.match(/\d+/g) ?? [];
line(digits.length === 0, "guard", "narration has no digits (numbers are written as spoken words)", digits.length ? `found: ${digits.join(", ")}` : "none");
const aiVoice = /voice (you hear )?is ai|ai voice|samantha|text-to-speech|\btts\b/i.test(narration + voiceover);
line(!aiVoice, "guard", "no AI-voice line (Vedhanth records his own voice, rule Dec 22)", aiVoice ? "found an AI-voice mention" : "none");

// Guard 2: every dollar figure anywhere in the script is computed.
const allowed = new Set([usd(top.cash), usd(fromCents(capCents)), usd(church.totalConfirmed)]);
const loneDollars = (script.match(/\$\d{1,3}(?:,\d{3})*(?:\.\d{2})?/g) ?? []).filter((d) => !allowed.has(d));
line(loneDollars.length === 0, "guard", "every $ figure in the script is computed from the data", loneDollars.length ? `unchecked: ${loneDollars.join(", ")}` : "none");

// Guard 3: the voiceover file is exactly the narration, clip by clip.
line(voiceover.trim() === clips.map((c) => c.say).join("\n"), "guard", "VOICEOVER.txt equals the narration column", "line for line");

// Guard 4: no Dec 2 / Nov 10 leftovers.
const stale = ["3,674,775", "3.7 million", "three point seven", "729 properties", "november 10"].filter((s) => script.toLowerCase().includes(s));
line(stale.length === 0, "guard", "no Dec 2 / Nov 10 values", stale.length ? `found: ${stale.join(", ")}` : "none");

// Guard 5: the data files carry the dates the Devpost cites.
line(ins.fileDate === "2026-12-16" && ins.irsDate === "2026-12-07", "guard", "data is the Dec 16 State file + Dec 7 IRS list", `${ins.fileDate} / ${ins.irsDate}`);

// Guard 6: the script does not say Oklahoma is missing from the site while /ok exists.
const okPage = existsSync(path.join(ROOT, "app/ok/page.tsx"));
const saysNotOnSite = /not on the site|no site page|only in my data/i.test(script);
line(!(okPage && saysNotOnSite), "guard", "script does not call Oklahoma 'not on the site' while app/ok exists", `app/ok page: ${okPage}`);

// Guard 7: every clip shot that names a route points at a route that exists.
const missingRoutes = clips.flatMap((c) => (c.shot.match(/\/(?:es\/)?[a-z]+(?:\/\d{9})?/g) ?? []).filter((r) => /^\/(?:es\/)?(?:check|ok|method|insights|org|research)/.test(r))).filter((r) => {
  const seg = r.replace(/^\/es/, "").split("/")[1];
  return !existsSync(path.join(ROOT, "app", seg)) && !existsSync(path.join(ROOT, "app", "es", seg));
});
line(missingRoutes.length === 0, "guard", "every route named in the shot column exists", missingRoutes.length ? `missing: ${missingRoutes.join(", ")}` : "all exist");

const wordCount = narration.split(/\s+/).filter(Boolean).length;
const spokenSecs = Math.round((wordCount / 150) * 60);
const capOk = wordCount <= 375;
line(capOk, "length", "narration fits 2:30 at 150 words a minute (375 words)", `${wordCount} words, about ${Math.floor(spokenSecs / 60)}:${String(spokenSecs % 60).padStart(2, "0")}`);
console.log(fails === 0 ? "\nALL PASS" : `\n${fails} FAIL`);
process.exit(fails === 0 ? 0 : 1);
