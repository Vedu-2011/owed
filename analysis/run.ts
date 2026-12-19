// One command:  npx tsx analysis/run.ts
// Reads the IRS file, the published Confirmed organizations and the match output, then writes
//   public-data/live/research/left-behind.json   (aggregates only; Confirmed counts of 1 to 4 hidden)
//   analysis/left-behind/REPORT.md               (generated detail tables; do not edit by hand. analysis/REPORT.md is the hand-written consolidated report, checked by tests/analysis/report-numbers.test.ts)
//   public-data/live/research/holders.json      (finding 4, round 5: which companies hold the money)
// Paths can be set with environment variables (see DEFAULTS below). Fixed seed, no clock, no network.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { analyze, SEED } from "./lib/analyze";
import { loadRows } from "./lib/load";
import { BOOTSTRAP_RESAMPLES, SUPPRESS_BELOW } from "./lib/tables";
import { renderReport } from "./lib/report";
import { runHolders } from "./lib/holders-run";
import { readConfirmedProps } from "./lib/holders-load";
import { runRobustness } from "./lib/robust";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = process.env.OWED_RUN_DIR ?? `${process.env.HOME}/Hackathons/_data/owed/gf/gf2/run-dec16`;

const inputs = {
  irsParquet: process.env.IRS_PARQUET ?? join(dataDir, "parquet/irs_ca_orgs.parquet"),
  irsCsvNew: process.env.IRS_CSV_NEW ?? join(dataDir, "raw/eo_ca.csv"),
  irsCsvOld: process.env.IRS_CSV_OLD ?? `${process.env.HOME}/Hackathons/_data/owed/raw/eo_ca.csv`,
  matchesParquet: process.env.MATCHES_PARQUET ?? join(dataDir, "match/matches.parquet"),
  liveOrgsDir: join(root, "public-data/live/orgs"),
};

const stats = JSON.parse(readFileSync(join(root, "public-data/live/stats.json"), "utf8")) as { fileDate: string; irsDate: string };

// Optional speed-up for repeat runs: ROWS_CACHE=<file> stores the loaded rows and facts (never committed).
const cacheFile = process.env.ROWS_CACHE;
let loaded: ReturnType<typeof loadRows>;
if (cacheFile && existsSync(cacheFile)) {
  loaded = JSON.parse(readFileSync(cacheFile, "utf8")) as ReturnType<typeof loadRows>;
} else {
  loaded = loadRows(inputs);
  if (cacheFile) writeFileSync(cacheFile, JSON.stringify(loaded));
}
const { rows, facts } = loaded;
const results = analyze(rows);

const out = {
  version: 1,
  title: "Who is left behind? California nonprofits with money at the State, compared with all California nonprofits",
  dataDates: { controllerFile: stats.fileDate, irsFile: stats.irsDate },
  disclosure:
    "Aggregates only. No organization, address or person appears here. Confirmed counts of 1 to 4 are hidden (null), and when exactly one cell in a table is hidden the next smallest is hidden too. Counts of 0 are shown. For learning and checking only. Not financial or legal advice.",
  reproduce: {
    command: "npx tsx analysis/run.ts",
    seed: SEED,
    bootstrapResamples: BOOTSTRAP_RESAMPLES,
    suppressBelow: SUPPRESS_BELOW,
    node: process.version,
    duckdb: facts.duckdbVersion,
    inputs: facts,
  },
  ...results,
  robustness: runRobustness(rows, readConfirmedProps(inputs.liveOrgsDir, new Map())),
};

mkdirSync(join(root, "public-data/live/research"), { recursive: true });
writeFileSync(join(root, "public-data/live/research/left-behind.json"), JSON.stringify(out, null, 2) + "\n");
const holders = runHolders(root); // finding 4: reads only the published files, no IRS data
writeFileSync(join(root, "analysis/left-behind/REPORT.md"), renderReport(out, holders));
console.log(`wrote left-behind.json and left-behind/REPORT.md: ${results.headline.orgs} orgs, ${results.headline.confirmedOrgs} Confirmed`);
