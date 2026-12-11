// Writes the "streetFold" block of bench/results.json from the scorer files, so no number on /method is typed by hand.
// Inputs: DATA_DIR/bench-private/street-fold-scored.json (score-blind.ts) and the rescore output (rescore.ts).
// Usage: DATA_DIR=... RESCORE=<path to rescore.json> npx tsx scripts/street-fold/write-results.ts
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dataDir = process.env.DATA_DIR;
const rescorePath = process.env.RESCORE;
if (!dataDir || !rescorePath) throw new Error("Set DATA_DIR and RESCORE.");

const scored = JSON.parse(readFileSync(join(dataDir, "bench-private", "street-fold-scored.json"), "utf8"));
const rescore = JSON.parse(readFileSync(rescorePath, "utf8"));
if (!scored.passed) throw new Error("The blind check did not pass. Nothing written.");

// The official gate is the two reviewers who saw names + city + ZIP only (same view as every other label job).
const [a, b] = [scored.reviewers.a, scored.reviewers.b];
const fresh = rescore.freshAfter.confirmed;
const block = {
  date: "December 11, 2026",
  newConfirmed: scored.newlyConfirmed,
  checked: scored.labeled,
  same: Math.min(a.same, b.same),
  different: Math.max(a.different, b.different),
  cantTell: Math.max(a.cantTell, b.cantTell),
  reviewers: 2,
  freshConfirmedShown: fresh.shown,
  freshConfirmedRight: fresh.same,
  freshConfirmedDifferent: fresh.different,
};

const file = join(process.cwd(), "bench", "results.json");
const results = JSON.parse(readFileSync(file, "utf8"));
writeFileSync(file, `${JSON.stringify({ ...results, streetFold: block }, null, 2)}\n`);
console.log(JSON.stringify(block));
