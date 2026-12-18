import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readdir, readFile, rename, writeFile } from "node:fs/promises";
import { basename, isAbsolute, join } from "node:path";
import { performance } from "node:perf_hooks";
import { duckRows, runDuck, sqlText } from "./duck";
import { irsParquetName, prepare, shardCount, sourceDates } from "./prepare";
import { pairReservoir, safeLabelField } from "./reservoir";
import { loadOrganizations, scoreShard } from "./shard";
import type { SamplePair } from "./reservoir";
import type { selectMatch } from "./shard";

const sources = ["controller_orgs.parquet", irsParquetName];
type Checkpoint = {
  ownerRows: number;
  pairs: number;
  unmatchedProperties: number;
  bands: SamplePair[][];
};

async function runKey(root: string) {
  const hash = createHash("sha256");
  for (const directory of ["engine", "scripts/match"]) {
    for (const file of (await readdir(directory)).filter((name) => name.endsWith(".ts")).sort()) {
      hash.update(file).update(await readFile(join(directory, file)));
    }
  }
  for (const file of sources) hash.update(await readFile(join(root, "parquet", file)));
  return hash.digest("hex");
}

async function report(work: string, root: string, run: string, totals: Checkpoint, organizations: number) {
  const shardGlob = sqlText(join(work, "shard-*", "rows.jsonl"));
  const controller = sqlText(join(root, "parquet", sources[0]));
  const exportDir = await mkdtemp(join(root, "match", ".export-"));
  const parquet = join(exportDir, "matches.parquet");
  await runDuck(`
    COPY (
      SELECT *, ${sqlText(sourceDates.fileDate)} AS fileDate, ${sqlText(sourceDates.irsDate)} AS irsDate
      FROM read_json(${shardGlob}, columns={
        propertyId: 'VARCHAR', ownerRow: 'BIGINT', ein: 'VARCHAR', tier: 'VARCHAR',
        nameScore: 'DOUBLE', addressScore: 'INTEGER', anchor: 'BOOLEAN', margin: 'DOUBLE',
        reasonCodes: 'VARCHAR[]', why: 'VARCHAR[]'
      })
      ORDER BY propertyId
    ) TO ${sqlText(parquet)} (FORMAT PARQUET);
  `);

  const tiers = [];
  for await (const row of duckRows<{ tier: string; rows: number; orgs: number; reportedCashUnpaid: string }>(`
    WITH properties AS (
      SELECT id, max(amount) AS amount, bool_or(claimState = 'paid') AS paid
      FROM read_parquet(${controller}) GROUP BY id
    )
    SELECT tier, count(*) AS rows, count(DISTINCT ein) AS orgs,
      coalesce(sum(amount) FILTER (WHERE NOT coalesce(paid, true)), 0)::DECIMAL(24,2)::VARCHAR AS reportedCashUnpaid
    FROM read_parquet(${sqlText(parquet)}) JOIN properties ON propertyId = id
    GROUP BY tier ORDER BY tier;
  `)) tiers.push(row);

  const headline = tiers.find(({ tier }) => tier === "confirmed")?.reportedCashUnpaid ?? "0.00";
  const stats = {
    version: 1, run, ...sourceDates, pairs: totals.pairs, ownerRows: totals.ownerRows, organizations,
    unmatchedProperties: totals.unmatchedProperties, tiers, confirmedHeadline: headline,
  };
  const statsFile = join(exportDir, "stats.json");
  await writeFile(statsFile, JSON.stringify(stats, null, 2) + "\n", { mode: 0o600, flag: "wx" });
  const target = join(root, "match");
  await rename(parquet, join(target, basename(parquet)));
  await rename(statsFile, join(target, basename(statsFile)));
  console.log(JSON.stringify(stats));
}

async function main() {
  const root = process.env.DATA_DIR;
  if (!root || !isAbsolute(root)) throw new Error("Point DATA_DIR at an absolute local data folder.");
  const started = performance.now();
  const hash = await runKey(root);
  const match = join(root, "match");
  const work = join(match, hash);
  await mkdir(work, { recursive: true, mode: 0o700 });
  const database = join(work, "blocks.duckdb");
  if (!existsSync(database)) {
    const setup = await mkdtemp(join(work, ".prepare-"));
    const stagingDb = join(setup, "blocks.duckdb");
    await prepare(root, setup, stagingDb);
    await rename(stagingDb, database);
  }

  const orgs = await loadOrganizations(database);
  const byEin = new Map([...orgs.values()].map(({ original }) => [original.ein, original]));
  const safeOrgs = new Set([...byEin.values()].filter(({ name, altName, city, zip }) =>
    [name, altName, city, zip].every(safeLabelField),
  ).map(({ ein }) => ein));
  const totals: Checkpoint = { ownerRows: 0, pairs: 0, unmatchedProperties: 0, bands: [] };
  for (let shard = 0; shard < shardCount; shard++) {
    const destination = join(work, `shard-${shard}`);
    const checkpoint = join(destination, "counts.json");
    if (!existsSync(checkpoint)) {
      const staging = await mkdtemp(join(work, ".score-"));
      const sample = pairReservoir(20261206 + shard);
      const counts: Checkpoint = { ownerRows: 0, pairs: 0, unmatchedProperties: 0, bands: sample.bands };
      const rows: NonNullable<ReturnType<typeof selectMatch>>[] = [];
      await scoreShard(shard, database, orgs, (row, decision) => {
        counts.ownerRows++;
        counts.pairs += decision.candidates.length;
        const { ownerName, ownerCity, ownerZip } = row.input;
        if (![ownerName, ownerCity, ownerZip].every(safeLabelField)) return;
        for (const candidate of decision.candidates) {
          if (safeOrgs.has(candidate.ein)) sample.add(row.row_id, candidate.ein, candidate.nameScore);
        }
      }, (row) => {
        if (row) rows.push(row);
        else counts.unmatchedProperties++;
      });
      await writeFile(join(staging, "rows.jsonl"), rows.map((row) => JSON.stringify(row)).join("\n"), { mode: 0o600 });
      await writeFile(join(staging, "counts.json"), JSON.stringify(counts), { mode: 0o600 });
      await rename(staging, destination);
    }
    const counts: Checkpoint = JSON.parse(await readFile(checkpoint, "utf8"));
    totals.ownerRows += counts.ownerRows;
    totals.pairs += counts.pairs;
    totals.unmatchedProperties += counts.unmatchedProperties;
    console.log(`Shard ${shard + 1}/${shardCount}: ${counts.ownerRows} owner rows, ${counts.pairs} pairs`);
  }
  await report(work, root, hash, totals, orgs.size);
  console.log(`Elapsed ${((performance.now() - started) / 1000).toFixed(1)} s, Node peak RSS ${Math.round(process.resourceUsage().maxRSS / 1024)} MiB`);
}

main().catch(() => {
  console.error("Matching failed. Completed shards are available for a retry.");
  process.exitCode = 1;
});
