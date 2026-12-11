// PTA GAP (job JJ): analysis only. Counts and dollars go to stdout; 20 example pairs (real names) go ONLY to
// DATA_DIR/bench-private/pta-gap.md. No engine change, no publish.
// Usage: node --env-file-if-exists=.env.local scripts/pta-gap/pta-gap.mjs
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.DATA_DIR ?? path.join(os.homedir(), "Hackathons", "_data", "owed");
const privateDir = path.join(dataDir, "bench-private");
const main = fs.readFileSync(path.join(here, "pta-gap.sql"), "utf8").replaceAll("@DATA@", dataDir.replaceAll("'", "''"));
const EXAMPLES = `
  SELECT 'EXAMPLE' AS part, p.id, p.amount::VARCHAR AS usd, p.oname, p.ownerStreet, p.irs_name, p.altName, p.irs_street, p.irs_city, p.irs_zip, p.ein, p.same_level,
         coalesce(p.tier, 'none') AS engine_tier, array_to_string(coalesce(p.rc, []), ',') AS engine_reasons
  FROM pr p JOIN safe s ON s.id = p.id ORDER BY hash(p.id) LIMIT 20;`;

const run = spawnSync("duckdb", ["-batch", "-bail", "-no-init", "-no-agent", "-jsonlines", ":memory:"], { input: main + EXAMPLES, encoding: "utf8", maxBuffer: 1 << 27 });
if (run.status !== 0) { console.error(run.stderr.slice(0, 2000)); process.exit(1); }
const rows = run.stdout.split("\n").filter(Boolean).map((l) => JSON.parse(l));
const aggregates = rows.filter((r) => r.part !== "EXAMPLE");
const examples = rows.filter((r) => r.part === "EXAMPLE");

fs.mkdirSync(privateDir, { recursive: true });
fs.writeFileSync(path.join(privateDir, "pta-gap-aggregates.json"), JSON.stringify(aggregates, null, 2));
const md = [
  "# PTA gap — 20 example pairs the SAFE rule would add (PRIVATE — real names; never copy into the repo)",
  `Made ${new Date().toISOString().slice(0, 10)} by scripts/pta-gap/pta-gap.mjs. Each pair: State owner name vs one IRS group; same type (PTA/PTSA/PTO/booster), same words, same ZIP, same city, only one IRS group fits.`,
  "", "| # | $ | State owner name | State street | IRS NAME | IRS SORT_NAME | IRS street | city / ZIP | engine said |", "|---|---|---|---|---|---|---|---|---|",
  ...examples.map((e, i) => `| ${i + 1} | ${e.usd} | ${e.oname} | ${e.ownerStreet ?? ""} | ${e.irs_name} | ${e.altName ?? ""} | ${e.irs_street ?? ""} | ${e.irs_city} ${e.irs_zip} | ${e.engine_tier}: ${e.engine_reasons} |`),
].join("\n");
fs.writeFileSync(path.join(privateDir, "pta-gap.md"), `${md}\n`);
console.log(JSON.stringify(aggregates));
