// Writes public-data/live/pipeline.json: the numbers on the /method pipeline diagram and the "for engineers" facts.
// Every number is copied by code from the private run files in DATA_DIR (never typed by hand):
//   codex-b/controller-summary.json  → rows in the State's file, rows that look like a group
//   match/stats.json                 → IRS groups, pairs scored, rows per tier
//   publish/report.json              → what the privacy check held back and what was published
//   <match log>                      → how long the match took and its peak memory (the run whose key = match/stats.json)
//   <second run folder>              → a from-scratch re-run of the same code: rows compared both ways with DuckDB
//   <vitest JSON report>             → how many automated tests passed
//
// Usage:
//   node scripts/pipeline-stats/build.mjs \
//     --match-log "$DATA_DIR/_logs/errcheck-match2.log" \
//     --second-run "$DATA_DIR/_scratch/rerun-eng" \
//     --tests /tmp/vitest.json
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const MARK = "scripts/pipeline-stats";
const REGRESSION_FILE = "tests/engine/decide.test.ts";
const REGRESSION_TEST = "a campus name in SORT_NAME of a different student group is not a match";
const root = process.cwd();
const outFile = path.join(root, "public-data", "live", "pipeline.json");

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  if (i < 0 || !process.argv[i + 1]) throw new Error(`Missing --${name} <path>`);
  return process.argv[i + 1];
};
const whole = (value, what) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0) throw new Error(`${what} is not a whole number: ${value}`);
  return n;
};
const tierRows = (stats, tier) => whole(stats.tiers.find((t) => t.tier === tier)?.rows, `${tier} rows`);

/** Finds the stats line for `run` in a match log and the "Elapsed … s, Node peak RSS … MiB" line after it. */
function timing(logFile, run) {
  const lines = fs.readFileSync(logFile, "utf8").split("\n");
  const at = lines.findIndex((l) => l.startsWith("{") && JSON.parse(l).run === run);
  if (at < 0) throw new Error(`${logFile} has no stats line for run ${run}`);
  const m = lines.slice(at + 1).join("\n").match(/Elapsed ([\d.]+) s, Node peak RSS (\d+) MiB/);
  if (!m) throw new Error(`${logFile} has no Elapsed line after the run`);
  return { seconds: Number(m[1]), peakMiB: whole(m[2], "peak MiB") };
}

function duckCount(sql) {
  const out = execFileSync("duckdb", ["-no-agent", "-json", "-c", sql], { encoding: "utf8" });
  return whole(JSON.parse(out)[0].n, "duckdb count");
}

function sameTwice(first, secondDir, run) {
  const secondStats = readJson(path.join(secondDir, "match", "stats.json"));
  if (secondStats.run !== run) throw new Error(`second run key ${secondStats.run} is not the published run ${run}`);
  const a = `'${first.replaceAll("'", "''")}'`;
  const b = `'${path.join(secondDir, "match", "matches.parquet").replaceAll("'", "''")}'`;
  return {
    rows: duckCount(`SELECT count(*) AS n FROM ${a}`),
    secondRows: duckCount(`SELECT count(*) AS n FROM ${b}`),
    onlyInFirst: duckCount(`SELECT count(*) AS n FROM (SELECT * FROM ${a} EXCEPT ALL SELECT * FROM ${b})`),
    onlyInSecond: duckCount(`SELECT count(*) AS n FROM (SELECT * FROM ${b} EXCEPT ALL SELECT * FROM ${a})`),
    ...timing(path.join(secondDir, "run.log"), run),
  };
}

function tests(reportFile) {
  const r = readJson(reportFile);
  const source = fs.readFileSync(path.join(root, REGRESSION_FILE), "utf8");
  if (!source.includes(REGRESSION_TEST)) throw new Error(`${REGRESSION_FILE} no longer has the regression test`);
  const passedRegression = r.testResults
    .flatMap((f) => f.assertionResults)
    .some((t) => t.title === REGRESSION_TEST && t.status === "passed");
  if (!passedRegression) throw new Error("the regression test did not pass in the vitest report");
  return { passed: whole(r.numPassedTests, "passed tests"), regressionFile: REGRESSION_FILE, regressionTest: REGRESSION_TEST };
}

const dataDir = process.env.DATA_DIR ?? path.join(os.homedir(), "Hackathons", "_data", "owed");
const summary = readJson(path.join(dataDir, "codex-b", "controller-summary.json"));
const match = readJson(path.join(dataDir, "match", "stats.json"));
const report = readJson(path.join(dataDir, "publish", "report.json"));
const index = readJson(path.join(root, "public-data", "live", "index.json"));
for (const [name, date] of [["match/stats.json", match.fileDate], ["publish/report.json", report.fileDate]]) {
  if (date !== index.fileDate) throw new Error(`${name} is for ${date} but public-data/live is for ${index.fileDate}`);
}
if (report.people?.ok !== true) throw new Error("the publisher's people check did not pass");

const ownerRows = whole(match.ownerRows, "ownerRows");
const organizations = whole(match.organizations, "organizations");
const stats = {
  by: MARK,
  source: "live",
  fileDate: index.fileDate,
  irsDate: match.irsDate,
  stateRows: whole(summary.rows, "rows"),
  stateProperties: whole(summary.uniqueProperties, "uniqueProperties"),
  groupRows: whole(summary.organizationRows, "organizationRows"),
  ownerRowsMatched: ownerRows,
  irsGroups: organizations,
  pairsScored: whole(match.pairs, "pairs"),
  pairsIfAll: ownerRows * organizations,
  tiers: { confirmed: tierRows(match, "confirmed"), likely: tierRows(match, "likely"), cantTell: tierRows(match, "cant_tell") },
  heldBack: {
    groups: whole(report.withheld.orgs, "withheld orgs"),
    confirmed: whole(report.withheld.properties.confirmed, "withheld confirmed"),
    properties: whole(report.withheld.properties.confirmed, "withheld confirmed") + whole(report.withheld.properties.likely, "withheld likely"),
  },
  published: {
    confirmedProperties: whole(report.confirmed.properties, "confirmed properties"),
    confirmedGroups: whole(report.confirmed.orgs, "confirmed orgs"),
    groupsWithCash: whole(report.confirmed.orgsWithCash, "confirmed orgs with cash"),
    likelyProperties: whole(report.likely.properties, "likely properties"),
    groupFiles: whole(report.orgFiles, "org files"),
    placeFiles: whole(report.places, "place files"),
    megabytes: Number(report.megabytes),
    people: 0,
  },
  // The first 12 hex characters of the run key: SHA-256 of the engine + matcher code and both input files.
  runKey: String(match.run).slice(0, 12),
  run: timing(arg("match-log"), match.run),
  twice: sameTwice(path.join(dataDir, "match", "matches.parquet"), arg("second-run"), match.run),
  tests: tests(arg("tests")),
};
fs.writeFileSync(outFile, `${JSON.stringify(stats, null, 2)}\n`);
console.log(`wrote ${path.relative(root, outFile)}`, stats);
