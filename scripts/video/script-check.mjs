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

const claims = [
  { clip: 1, say: usd(church.totalConfirmed), data: usd(church.totalConfirmed), ok: church.totalConfirmed === churchRow.totalConfirmed },
  { clip: 1, say: `a church in ${churchRow.city.toLowerCase()}, california`, data: `${churchRow.city} (${church.org.name})`, ok: church.org.ein === "770039617" && /church/i.test(church.org.name) },
  { clip: 2, say: `${index.totals.confirmed.orgsWithCash} nonprofits`, data: `${ins.totals.groups} groups in insights, ${index.totals.confirmed.orgsWithCash} in index`, ok: ins.totals.groups === index.totals.confirmed.orgsWithCash },
  { clip: 2, say: usd(index.totals.confirmed.dollars), data: `index ${usd(index.totals.confirmed.dollars)} / insights ${usd(ins.totals.cash)}`, ok: cents(index.totals.confirmed.dollars) === cents(ins.totals.cash) },
  { clip: 2, say: `half are owed ${usd0(median)} or less`, data: `median ${usd(median)} over ${amounts.length} groups`, ok: true },
  { clip: 3, say: "one commission payment", data: `${top.label}, ${top.properties} property`, ok: top.properties === 1 && /commission/i.test(top.label) },
  { clip: 3, say: `${topShare}%`, data: `${topShare}% of ${usd(ins.totals.cash)}`, ok: true },
  { clip: 3, say: usd(maxFees), data: `10% of ${usd(ins.totals.cash)} rounded down`, ok: maxFees === ins.finderFee.maxFeesAvoided },
  { clip: 4, say: `twenty-five percent of ${usd(church.totalConfirmed)}`, data: usd(church.totalConfirmed), ok: true },
  { clip: 4, say: "ten at most", data: `10% cap = ${usd(fromCents(capCents))} of ${usd(church.totalConfirmed)}`, ok: capCents * 10 <= exCents },
  { clip: 4, say: `the group keeps ${usd(fromCents(keepCents))}`, data: usd(fromCents(keepCents)), ok: keepCents + capCents === exCents },
  { clip: 6, say: "read 100 random matches", data: `${newest.shown} pairs`, ok: newest.shown === 100 },
  { clip: 6, say: `${newest.right} were the same group, ${newest.different} were different`, data: `right ${newest.right}, different ${newest.different}, cant-tell ${newest.cantTell}`, ok: newest.right + newest.different + newest.cantTell === newest.shown },
  { clip: 6, say: `about ${recall?.[1]}% of the real matches`, data: `VALIDATION.md recall ${recall?.[1]}%`, ok: Boolean(recall) },
  { clip: 6, say: `all ${lb.headline.orgs.toLocaleString("en-US")} california nonprofits`, data: `left-behind.json orgs ${lb.headline.orgs}; IRS groups ${json("public-data/live/pipeline.json").irsGroups}`, ok: lb.headline.orgs === json("public-data/live/pipeline.json").irsGroups },
  { clip: 7, say: `${usd(okC.dollars)} for ${okC.orgs} groups`, data: `${usd(okC.dollars)}, ${okC.orgs} groups`, ok: okC.orgs === okC.orgsWithCash },
  { clip: 7, say: `${okCheck.right} of ${okCheck.shown} checked pairs right, none wrong`, data: `right ${okCheck.right}, different ${okCheck.different}`, ok: okCheck.different === 0 },
];

let fails = 0;
function line(good, kind, want, data, extra = "") {
  if (!good) fails += 1;
  console.log(`${good ? "PASS" : "FAIL"}  ${kind.padEnd(6)} ${want.padEnd(62)} data: ${data}${extra}`);
}
line(clips.length === 9, "table", "9 clips found in SCRIPT.md", `${clips.length}`);
for (const c of claims) {
  const found = said.includes(c.say.toLowerCase());
  line(c.ok && found, `clip ${c.clip}`, `"${c.say}"`, c.data, found ? "" : "  (phrase not in that narration)");
}

// Guard 1: every number in the narration is one of the checked values.
const known = new Set([
  usd(church.totalConfirmed), usd(index.totals.confirmed.dollars), usd0(median), usd(maxFees), usd(fromCents(keepCents)), usd(okC.dollars),
  String(index.totals.confirmed.orgsWithCash), `${topShare}%`, `${recall?.[1]}%`, lb.headline.orgs.toLocaleString("en-US"), String(newest.shown), String(newest.right), String(newest.different),
  String(okC.orgs), String(okCheck.right), String(okCheck.shown),
]);
const loose = (narration.match(/\$?\d[\d,]*(?:\.\d+)?%?/g) ?? []).map((n) => n.replace(/[,.]+$/, "")).filter((n) => !known.has(n));
line(loose.length === 0, "guard", "every number in the narration is a checked value", loose.length ? `unchecked: ${loose.join(", ")}` : "none");

// Guard 2: every dollar figure anywhere in the script is computed.
const allowed = new Set([...known, usd(top.cash), usd(fromCents(capCents)), usd(church.totalConfirmed)]);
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

const words = narration.split(/\s+/).filter(Boolean).length;
const spokenSecs = Math.round((words / 150) * 60);
const capOk = words <= 375;
line(capOk, "length", "narration fits 2:30 at 150 words a minute (375 words)", `${words} words, about ${Math.floor(spokenSecs / 60)}:${String(spokenSecs % 60).padStart(2, "0")}`);
console.log(fails === 0 ? "\nALL PASS" : `\n${fails} FAIL`);
process.exit(fails === 0 ? 0 : 1);
