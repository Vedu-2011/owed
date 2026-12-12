// Writes the "what Owed read" numbers for the home page: public-data/<live|sample>/stats.json.
// Live numbers are copied by code from the private run files in DATA_DIR (never typed):
//   codex-b/controller-summary.json → properties in the State's file
//   match/stats.json                → IRS rows checked, name pairs compared, file dates
//   parquet/controller_orgs.parquet → the "scale" numbers (scale.mjs; counts and dollars only, no names)
//   publish/report.json             → the people check passed (so 0 private people are published)
// scripts/publish/ belongs to the publish lane. If it ever writes its own stats.json, this script leaves it alone.
//
// Usage:  node --env-file-if-exists=.env.local scripts/site-stats/build.mjs          (live)
//         node scripts/site-stats/build.mjs --sample                                  (made-up practice data)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildScale } from "./scale.mjs";

const MARK = "scripts/site-stats";
const root = process.cwd();
const sample = process.argv.includes("--sample");
const outDir = path.join(root, "public-data", sample ? "sample" : "live");
const outFile = path.join(outDir, "stats.json");

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const wholeNumber = (value, what) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0) throw new Error(`${what} is not a whole number: ${value}`);
  return n;
};

function liveStats() {
  const dataDir = process.env.DATA_DIR ?? path.join(os.homedir(), "Hackathons", "_data", "owed");
  const summary = readJson(path.join(dataDir, "codex-b", "controller-summary.json"));
  const match = readJson(path.join(dataDir, "match", "stats.json"));
  const report = readJson(path.join(dataDir, "publish", "report.json"));
  const index = readJson(path.join(outDir, "index.json"));
  for (const [name, date] of [["match/stats.json", match.fileDate], ["publish/report.json", report.fileDate]]) {
    if (date !== index.fileDate) throw new Error(`${name} is for ${date} but public-data/live is for ${index.fileDate}`);
  }
  return {
    by: MARK, source: "live", fileDate: index.fileDate, irsDate: match.irsDate,
    propertiesScanned: wholeNumber(summary.uniqueProperties, "uniqueProperties"),
    nonprofitsChecked: wholeNumber(match.organizations, "organizations"),
    pairsCompared: wholeNumber(match.pairs, "pairs"),
    // Only when the publisher's people check passed; otherwise the home page hides this number.
    peoplePublished: report.people?.ok === true ? 0 : null,
    // Aggregates only: dollars held under organization-looking names, and how much of it Owed has proven (Confirmed).
    scale: buildScale(path.join(dataDir, "parquet", "controller_orgs.parquet"), index.totals.confirmed),
  };
}

function sampleStats() {
  const index = readJson(path.join(outDir, "index.json"));
  const orgs = index.orgs.map((o) => readJson(path.join(outDir, "orgs", `${o.ein}.json`)));
  const properties = new Set(orgs.flatMap((r) => r.properties.map((p) => p.id))).size;
  return {
    by: MARK, source: "sample", fileDate: index.fileDate, irsDate: index.fileDate,
    propertiesScanned: properties, nonprofitsChecked: orgs.length, pairsCompared: properties * orgs.length, peoplePublished: 0,
  };
}

if (fs.existsSync(outFile) && readJson(outFile).by !== MARK) {
  console.log(`${path.relative(root, outFile)} was written by the publisher; leaving it as it is.`);
  process.exit(0);
}
const stats = sample ? sampleStats() : liveStats();
fs.writeFileSync(outFile, `${JSON.stringify(stats, null, 2)}\n`);
console.log(`wrote ${path.relative(root, outFile)}`, stats);
