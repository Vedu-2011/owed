// npm run script:check — prints every number docs/SCRIPT.md says aloud (or shows on screen) next to the value in
// public-data/live (and bench/results.json), PASS or FAIL. Exit code 1 if anything fails.
// Values are read from the data every time; nothing here is typed in from memory.
import { readFileSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const json = (f) => JSON.parse(readFileSync(path.join(ROOT, f), "utf8"));
const script = readFileSync(path.join(ROOT, "docs/SCRIPT.md"), "utf8");

const index = json("public-data/live/index.json");
const stats = json("public-data/live/stats.json");
const pipe = json("public-data/live/pipeline.json");
const bench = json("bench/results.json");
const church = json("public-data/live/orgs/770039617.json");

// Narration column = 3rd cell of each table row; on-screen column = 2nd cell.
const rows = script.split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("|---") && !l.startsWith("| Time"));
const narration = rows.map((l) => l.split("|")[3] ?? "").join("\n");
const screen = rows.map((l) => l.split("|")[2] ?? "").join("\n");
const squash = (t) => t.toLowerCase().replace(/\s+/g, " ");
const said = squash(narration);
const shown = squash(screen);

const amounts = index.orgs.map((o) => o.totalConfirmed).filter((x) => x > 0).sort((a, b) => a - b);
const total = amounts.reduce((s, x) => s + x, 0);
const median = amounts[Math.ceil(amounts.length / 2) - 1];
const big = amounts.filter((x) => x >= 50000);
const topShare = Math.max(...amounts) / total;
const dollars = (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const fresh = bench.fresh.confirmed;
const companyShare = stats.scale.endsLikeCompany.dollars / stats.scale.orgLooking.dollars;

// say: must appear in the narration (said aloud). screen: must appear in the on-screen column.
const claims = [
  { say: "about thirteen hundred dollars for somis", data: `church ${dollars(church.totalConfirmed)}`, ok: near(church.totalConfirmed, 1300, 50) },
  { say: "three point seven million dollars", data: dollars(index.totals.confirmed.dollars), ok: near(index.totals.confirmed.dollars / 1e6, 3.7, 0.05) },
  { say: "469 nonprofits", data: `${index.totals.confirmed.orgsWithCash} groups with cash`, ok: index.totals.confirmed.orgsWithCash === 469 },
  { say: "eight hundred fifty-eight million", data: dollars(stats.scale.orgLooking.dollars), ok: Math.round(stats.scale.orgLooking.dollars / 1e6) === 858 },
  { say: "mostly companies", data: `ends-like-company ${(companyShare * 100).toFixed(0)}% of those dollars`, ok: companyShare > 0.5 },
  { say: "about fourteen hundred dollars or less", data: `median group ${dollars(median)}`, ok: near(median, 1400, 50) },
  { say: "more than forty percent of the total", data: `top group ${(topShare * 100).toFixed(1)}% of dollars`, ok: topShare > 0.4 && topShare < 0.45 },
  { say: "three point four million state properties", data: `${pipe.stateProperties.toLocaleString("en-US")} properties`, ok: near(pipe.stateProperties / 1e6, 3.4, 0.05) },
  { say: "more than sixty million pairs", data: `${pipe.pairsScored.toLocaleString("en-US")} pairs scored`, ok: pipe.pairsScored > 60e6 && pipe.pairsScored < 61e6 },
  { say: "150 new strong matches", data: `${fresh.shown} shown`, ok: fresh.shown === 150 },
  { say: "147 right", data: `${fresh.right} right`, ok: fresh.right === 147 },
  { say: "none wrong", data: `${fresh.different} different`, ok: fresh.different === 0 },
  { say: "three unsure", data: `${fresh.cantTell} can't tell`, ok: fresh.cantTell === 3 },
  { screen: "$1,314.20", data: dollars(church.totalConfirmed), ok: dollars(church.totalConfirmed) === "$1,314.20" },
  { screen: "770039617", data: church.org.ein, ok: church.org.ein === "770039617" },
  { screen: "292 of 469 under $2,000", data: `${amounts.filter((x) => x < 2000).length} of ${amounts.length}`, ok: amounts.filter((x) => x < 2000).length === 292 && amounts.length === 469 },
  { screen: "half under $1,402", data: `${median} (${Math.ceil(amounts.length / 2)}th of ${amounts.length})`, ok: Math.floor(median) + 1 === 1402 },
  { screen: "six groups hold 53%", data: `${big.length} groups at $50,000+ hold ${(big.reduce((s, x) => s + x, 0) / total * 100).toFixed(1)}%`, ok: big.length === 6 && Math.round(big.reduce((s, x) => s + x, 0) / total * 100) === 53 },
  { screen: "one hospital 42.2%", data: `${(topShare * 100).toFixed(1)}%`, ok: (topShare * 100).toFixed(1) === "42.2" },
  { screen: "58 billion", data: pipe.pairsIfAll.toLocaleString("en-US"), ok: Math.round(pipe.pairsIfAll / 1e9) === 58 },
  { screen: "322 s", data: `${Math.round(pipe.run.seconds)} s`, ok: Math.round(pipe.run.seconds) === 322 },
  { screen: "21 held back", data: `${pipe.heldBack.groups} groups`, ok: pipe.heldBack.groups === 21 },
  { screen: "$858M", data: dollars(stats.scale.orgLooking.dollars), ok: Math.round(stats.scale.orgLooking.dollars / 1e6) === 858 },
];

let fails = 0;
function line(ok, kind, want, data, note) {
  if (!ok) fails += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${kind.padEnd(6)} ${want.padEnd(44)} data: ${data}${note}`);
}
for (const c of claims) {
  if (c.say) {
    const found = said.includes(c.say);
    line(c.ok && found, "aloud", `"${c.say}"`, c.data, found ? "" : "  (phrase not in narration)");
  } else {
    const found = shown.includes(squash(c.screen));
    line(c.ok && found, "screen", `"${c.screen}"`, c.data, found ? "" : "  (text not in SCRIPT)");
  }
}

// Guard: every digit-number in the narration must be one of the claims above, so a new number cannot slip in unchecked.
const known = new Set(["469", "150", "147"]);
const loose = (narration.match(/\d[\d,.]*/g) ?? []).map((n) => n.replace(/[,.]+$/, "")).filter((n) => !known.has(n));
line(loose.length === 0, "guard", "no unchecked digits in the narration", loose.length ? `unchecked: ${loose.join(", ")}` : "none", "");

const words = narration.replace(/["|]/g, " ").split(/\s+/).filter(Boolean).length;
const secs = Math.round(words / 2.5);
console.log(`\nnarration: ${words} words, about ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")} spoken at 2.5 words a second (cap 2:30)`);
console.log(fails === 0 ? "ALL PASS" : `${fails} FAIL`);
process.exit(fails === 0 ? 0 : 1);
