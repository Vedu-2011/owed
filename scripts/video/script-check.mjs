// npm run script:check — checks docs/gf/SCRIPT.md (the Global FinTech video script) against the data files.
// Every number is computed from public-data/live/*.json each run; nothing is typed in from memory (no Dec 2 values).
// Prints PASS/FAIL per claim. Exit code 1 if anything fails.
import { readFileSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const json = (f) => JSON.parse(readFileSync(path.join(ROOT, f), "utf8"));
const script = readFileSync(path.join(ROOT, "docs/gf/SCRIPT.md"), "utf8");

const index = json("public-data/live/index.json");
const ins = json("public-data/live/insights.json");
const church = json("public-data/live/orgs/770039617.json");

const squash = (t) => t.toLowerCase().replace(/\s+/g, " ");
const between = (a, b) => script.split(a)[1]?.split(b)[0] ?? "";
// Narration = the lines under "## Spoken script" (bold time markers removed); everything else is "notes".
const spokenBlock = between("## Spoken script", "## Shot list");
const narration = spokenBlock.split("\n").filter((l) => l.trim() && !l.startsWith("**[")).join("\n");
const said = squash(narration);
const wholeDoc = squash(script);
const usd = (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const usd0 = (n) => `$${Math.floor(n).toLocaleString("en-US")}`;

// Money in cents, so the 10% cap rounds down like the checker does.
const cents = (d) => Math.round(d * 100);
const fromCents = (c) => c / 100;
const exCents = cents(church.totalConfirmed);
const capCents = Math.floor(exCents / 10);
const keepCents = exCents - capCents;
const askCents = Math.floor(exCents / 4);
const overCents = askCents - capCents;
const top = ins.byPropertyType.reduce((a, b) => (b.cash > a.cash ? b : a));
const topShare = top.cash / ins.totals.cash;
const maxFees = Math.floor(cents(ins.totals.cash) / 10) / 100;

const claims = [
  { say: "almost four million dollars", data: usd(ins.totals.cash), ok: ins.totals.cash > 3.9e6 && ins.totals.cash < 4e6 },
  { say: "487 small nonprofits", data: `${ins.totals.groups} groups (index: ${index.totals.confirmed.orgsWithCash})`, ok: ins.totals.groups === 487 && index.totals.confirmed.orgsWithCash === ins.totals.groups },
  { say: "one commission payment", data: `${top.label}, ${top.properties} property`, ok: top.code === "MS02" && top.properties === 1 },
  { say: "thirty-eight percent", data: `${(topShare * 100).toFixed(1)}%`, ok: Math.round(topShare * 100) === 38 },
  { say: "three hundred ninety-eight thousand", data: usd(maxFees), ok: Math.round(maxFees / 1000) === 398 },
  { say: "twenty-five percent of thirteen hundred fourteen dollars", data: usd(church.totalConfirmed), ok: Math.round(church.totalConfirmed) === 1314 },
  { say: "ten percent at most", data: "California finder cap 10%", ok: capCents * 10 <= exCents },
  { say: "eleven hundred eighty-three dollars", data: usd(fromCents(keepCents)), ok: Math.round(fromCents(keepCents)) === 1183 },
  // Notes section: exact figures the editor will read off the screen.
  { note: "$3,977,248", data: usd(ins.totals.cash), ok: usd0(ins.totals.cash) === "$3,977,248" },
  { note: "$1,314.20", data: usd(church.totalConfirmed), ok: usd(church.totalConfirmed) === "$1,314.20" },
  { note: "$1,528,861.15", data: usd(top.cash), ok: usd(top.cash) === "$1,528,861.15" },
  { note: "38.4%", data: `${(topShare * 100).toFixed(1)}%`, ok: (topShare * 100).toFixed(1) === "38.4" },
  { note: "$397,724.80", data: usd(maxFees), ok: usd(maxFees) === "$397,724.80" },
  { note: "$131.42", data: usd(fromCents(capCents)), ok: usd(fromCents(capCents)) === "$131.42" },
  { note: "$1,182.78", data: usd(fromCents(keepCents)), ok: usd(fromCents(keepCents)) === "$1,182.78" },
  { note: "$328.55", data: usd(fromCents(askCents)), ok: usd(fromCents(askCents)) === "$328.55" },
  { note: "$197.13", data: usd(fromCents(overCents)), ok: usd(fromCents(overCents)) === "$197.13" },
  { note: "770039617", data: church.org.ein, ok: church.org.ein === "770039617" },
  { note: "somis christian community church", data: church.org.name, ok: church.org.name.toLowerCase() === "somis christian community church" },
];

let fails = 0;
function line(ok, kind, want, data, extra = "") {
  if (!ok) fails += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${kind.padEnd(6)} ${want.padEnd(58)} data: ${data}${extra}`);
}
for (const c of claims) {
  if (c.say) {
    const found = said.includes(c.say);
    line(c.ok && found, "aloud", `"${c.say}"`, c.data, found ? "" : "  (phrase not in narration)");
  } else {
    const found = wholeDoc.includes(c.note.toLowerCase());
    line(c.ok && found, "notes", `"${c.note}"`, c.data, found ? "" : "  (text not in SCRIPT)");
  }
}

// Guard 1: every digit-number in the narration must be one of the checked ones.
const known = new Set(["487", "4"]); // 4 = the hackathon name "BUILD 4 ALL"
const loose = (narration.match(/\d[\d,.]*/g) ?? []).map((n) => n.replace(/[,.]+$/, "")).filter((n) => !known.has(n));
line(loose.length === 0, "guard", "no unchecked digits in the narration", loose.length ? `unchecked: ${loose.join(", ")}` : "none");

// Guard 2: every dollar figure anywhere in the script is one of the computed ones.
const allowed = new Set([usd(ins.totals.cash), usd0(ins.totals.cash), usd(church.totalConfirmed), usd(top.cash), usd(maxFees), usd(fromCents(capCents)), usd(fromCents(keepCents)), usd(fromCents(askCents)), usd(fromCents(overCents))]);
const loneDollars = (script.match(/\$\d{1,3}(?:,\d{3})*(?:\.\d{2})?/g) ?? []).filter((d) => !allowed.has(d));
line(loneDollars.length === 0, "guard", "every $ figure in the script is computed from the data", loneDollars.length ? `unchecked: ${loneDollars.join(", ")}` : "none");

// Guard 3: no Dec 2 / Nov 10 leftovers.
const stale = ["3,674,775", "3.7 million", "three point seven", "469", "729 properties", "november 10"].filter((s) => wholeDoc.includes(s));
line(stale.length === 0, "guard", "no Dec 2 / Nov 10 values", stale.length ? `found: ${stale.join(", ")}` : "none");

// Guard 4: the dates the script cites match the data files.
const datesOk = ins.fileDate === "2026-12-16" && ins.irsDate === "2026-12-07" && wholeDoc.includes("dec 16 state file") && wholeDoc.includes("dec 7 irs");
line(datesOk, "guard", "script cites Dec 16 State file + Dec 7 IRS", `${ins.fileDate} / ${ins.irsDate}`);

const words = narration.replace(/\*\*/g, " ").split(/\s+/).filter(Boolean).length;
const secs = Math.round(words / 2.5);
console.log(`\nnarration: ${words} words, about ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")} spoken at 2.5 words a second (cap 2:30)`);
console.log(fails === 0 ? "ALL PASS" : `${fails} FAIL`);
process.exit(fails === 0 ? 0 : 1);
