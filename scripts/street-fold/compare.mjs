// Street fold (job KK): which properties change tier between the current match and a scratch rematch.
// Usage: node --env-file-if-exists=.env.local scripts/street-fold/compare.mjs <scratch-root> [old-match-dir]
//   scratch-root  = a DATA_DIR-shaped folder whose match/ holds the new matches.parquet + the run's blocks.duckdb
//   old-match-dir = defaults to DATA_DIR/match (the matches that are published today)
// Stdout: counts and dollars only. Real names go ONLY to DATA_DIR/bench-private/street-fold-pairs.md (+ a JSON of the
// newly Confirmed pairs next to it). Nothing here is written into the repo.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dataDir = process.env.DATA_DIR ?? path.join(os.homedir(), "Hackathons", "_data", "owed");
const scratch = process.argv[2];
if (!scratch) { console.error("Give the scratch root."); process.exit(1); }
const oldMatch = process.argv[3] ?? path.join(dataDir, "match");
const q = (s) => `'${String(s).replaceAll("'", "''")}'`;
const newMatch = path.join(scratch, "match");
const { run } = JSON.parse(fs.readFileSync(path.join(newMatch, "stats.json"), "utf8"));
const db = path.join(newMatch, run, "blocks.duckdb");
const privateDir = path.join(dataDir, "bench-private");

const sql = `
ATTACH ${q(db)} AS b (READ_ONLY);
CREATE TEMP TABLE props AS
  SELECT id, max(amount) AS amount, bool_or(claimState = 'paid') AS paid
  FROM read_parquet(${q(path.join(dataDir, "parquet", "controller_orgs.parquet"))}) GROUP BY id;
CREATE TEMP TABLE o AS SELECT propertyId, ownerRow, ein, tier, nameScore, reasonCodes FROM read_parquet(${q(path.join(oldMatch, "matches.parquet"))});
CREATE TEMP TABLE n AS SELECT propertyId, ownerRow, ein, tier, nameScore, reasonCodes FROM read_parquet(${q(path.join(newMatch, "matches.parquet"))});
CREATE TEMP TABLE j AS
  SELECT coalesce(n.propertyId, o.propertyId) AS id, coalesce(o.tier, 'none') AS old_tier, coalesce(n.tier, 'none') AS new_tier,
         o.ein AS old_ein, n.ein AS new_ein, n.ownerRow AS new_row, o.ownerRow AS old_row,
         p.amount, NOT coalesce(p.paid, true) AS unpaid, n.reasonCodes AS new_rc, o.reasonCodes AS old_rc
  FROM o FULL JOIN n USING (propertyId) LEFT JOIN props p ON p.id = coalesce(n.propertyId, o.propertyId);
SELECT 'TIER_TOTALS' AS part, 'old' AS side, old_tier AS tier, count(*) AS props, coalesce(sum(amount) FILTER (WHERE unpaid), 0)::DECIMAL(24,2)::VARCHAR AS usd FROM j GROUP BY old_tier
UNION ALL SELECT 'TIER_TOTALS', 'new', new_tier, count(*), coalesce(sum(amount) FILTER (WHERE unpaid), 0)::DECIMAL(24,2)::VARCHAR FROM j GROUP BY new_tier
UNION ALL SELECT 'MOVES', old_tier, new_tier, count(*), coalesce(sum(amount) FILTER (WHERE unpaid), 0)::DECIMAL(24,2)::VARCHAR FROM j WHERE old_tier <> new_tier GROUP BY old_tier, new_tier
UNION ALL SELECT 'SAME_TIER_OTHER_ORG', old_tier, new_tier, count(*), coalesce(sum(amount) FILTER (WHERE unpaid), 0)::DECIMAL(24,2)::VARCHAR FROM j WHERE old_tier = new_tier AND old_tier <> 'cant_tell' AND old_ein <> new_ein GROUP BY old_tier, new_tier
ORDER BY 1, 2, 3;
`;
const run1 = spawnSync("duckdb", ["-batch", "-bail", "-no-init", "-no-agent", "-jsonlines", ":memory:"], { input: sql, encoding: "utf8", maxBuffer: 1 << 28 });
if (run1.status !== 0) { console.error(run1.stderr.slice(0, 2000)); process.exit(1); }
const agg = run1.stdout.split("\n").filter(Boolean).map((l) => JSON.parse(l));

// Real pairs for every property whose tier changed (private file only).
const pairsSql = `
ATTACH ${q(db)} AS b (READ_ONLY);
CREATE TEMP TABLE props AS SELECT id, max(amount) AS amount, bool_or(claimState = 'paid') AS paid FROM read_parquet(${q(path.join(dataDir, "parquet", "controller_orgs.parquet"))}) GROUP BY id;
CREATE TEMP TABLE o AS SELECT propertyId, ein, tier, ownerRow FROM read_parquet(${q(path.join(oldMatch, "matches.parquet"))});
CREATE TEMP TABLE n AS SELECT propertyId, ein, tier, ownerRow, reasonCodes FROM read_parquet(${q(path.join(newMatch, "matches.parquet"))});
CREATE TEMP TABLE irs AS SELECT ein, name, altName, street, city, zip FROM read_parquet(${q(path.join(dataDir, "parquet", "irs_ca_orgs.parquet"))}) WHERE STATE = 'CA';
SELECT n.propertyId AS id, coalesce(o.tier, 'none') AS old_tier, n.tier AS new_tier, p.amount::VARCHAR AS usd, NOT coalesce(p.paid, true) AS unpaid,
       n.ein, n.ownerRow, ow.input->>'ownerName' AS oname, ow.input->>'ownerStreet' AS ostreet, ow.input->>'ownerCity' AS ocity, ow.input->>'ownerZip' AS ozip,
       i.name AS iname, i.altName AS ialt, i.street AS istreet, i.city AS icity, i.zip AS izip, o.ein AS old_ein
FROM n LEFT JOIN o USING (propertyId) LEFT JOIN props p ON p.id = n.propertyId
LEFT JOIN b.owners ow ON ow.row_id = n.ownerRow LEFT JOIN irs i ON i.ein = n.ein
WHERE coalesce(o.tier, 'none') <> n.tier OR (n.tier = 'confirmed' AND o.ein <> n.ein)
ORDER BY hash(n.propertyId);`;
const run2 = spawnSync("duckdb", ["-batch", "-bail", "-no-init", "-no-agent", "-jsonlines", ":memory:"], { input: pairsSql, encoding: "utf8", maxBuffer: 1 << 28 });
if (run2.status !== 0) { console.error(run2.stderr.slice(0, 2000)); process.exit(1); }
const moved = run2.stdout.split("\n").filter(Boolean).map((l) => JSON.parse(l));

fs.mkdirSync(privateDir, { recursive: true });
const md = [
  "# STREET FOLD — every property whose tier changed, or whose Confirmed organization changed (PRIVATE — real names; never copy into the repo)",
  `Made ${new Date().toISOString().slice(0, 10)} by scripts/street-fold/compare.mjs. Old = ${oldMatch}; new = ${newMatch} (run ${run.slice(0, 8)}).`,
  "", "| # | property | $ | old → new | State owner name | State street | city / ZIP | IRS name | IRS SORT_NAME | IRS street | IRS city / ZIP | EIN (old EIN if different) |", "|---|---|---|---|---|---|---|---|---|---|---|---|",
  ...moved.map((m, i) => `| ${i + 1} | ${m.id} | ${m.usd}${m.unpaid ? "" : " (paid)"} | ${m.old_tier} → ${m.new_tier} | ${m.oname} | ${m.ostreet ?? ""} | ${m.ocity} ${m.ozip ?? ""} | ${m.iname} | ${m.ialt ?? ""} | ${m.istreet ?? ""} | ${m.icity} ${m.izip ?? ""} | ${m.ein}${m.old_ein && m.old_ein !== m.ein ? ` (was ${m.old_ein})` : ""} |`),
].join("\n");
fs.writeFileSync(path.join(privateDir, "street-fold-pairs.md"), md + "\n");
fs.writeFileSync(path.join(privateDir, "street-fold-moved.json"), JSON.stringify({ run, moved }, null, 2));
console.log(JSON.stringify(agg));
