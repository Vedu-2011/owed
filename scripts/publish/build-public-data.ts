// PUBLISH: DATA_DIR/match/matches.parquet (+ the two Parquets) → public-data/live (index, orgs/<ein>, places/, search).
//   DATA_DIR="$HOME/Hackathons/_data/owed" npx --offline tsx scripts/publish/build-public-data.ts
// Joins each Confirmed/Likely property on the owner row the engine selected (matches.ownerRow = owners.row_id in the run's
// blocks.duckdb), never on the property id alone. Prints counts and totals only, never a name.
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rename, writeFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { duckRows } from "../match/duck";
import { cantTellQuery, rowsQuery } from "./queries";
import { buildPublicData, centsText, toCents, type JoinedRow, type PublicData } from "./build";
import { auditResults, problemWithName } from "../../pipeline/audit/people.mjs";

interface Stats { run: string; fileDate: string; irsDate: string; confirmedHeadline: string }

async function all<Row>(query: string): Promise<Row[]> {
  const out: Row[] = [];
  for await (const row of duckRows<Row>(query)) out.push(row);
  return out;
}

async function writeJson(file: string, value: unknown): Promise<number> {
  const text = JSON.stringify(value) + "\n";
  await writeFile(file, text, { flag: "wx" });
  return Buffer.byteLength(text);
}

async function writeAll(dir: string, data: PublicData): Promise<number> {
  await mkdir(join(dir, "orgs"), { recursive: true });
  await mkdir(join(dir, "places"), { recursive: true });
  let bytes = await writeJson(join(dir, "index.json"), data.index);
  bytes += await writeJson(join(dir, "places", "index.json"), data.places);
  bytes += await writeJson(join(dir, "search.json"), data.search);
  for (const f of data.orgs) bytes += await writeJson(join(dir, "orgs", `${f.org.ein}.json`), f);
  return bytes;
}

async function main() {
  const root = process.env.DATA_DIR;
  if (!root || !isAbsolute(root)) throw new Error("Point DATA_DIR at an absolute local data folder.");
  const stats = JSON.parse(await readFile(join(root, "match", "stats.json"), "utf8")) as Stats;
  const blocks = join(root, "match", stats.run, "blocks.duckdb");
  if (!existsSync(blocks)) throw new Error("The match run folder named in stats.json has no blocks.duckdb.");

  const rows = await all<JoinedRow>(rowsQuery(root, blocks));
  const [cantTell] = await all<{ properties: number; orgs: number }>(cantTellQuery(root));
  const data = buildPublicData({
    rows, cantTell, fileDate: stats.fileDate, irsDate: stats.irsDate, nameProblem: problemWithName,
  });

  // Reconcile with the match job to the cent before anything is written: published + withheld by the people check.
  const published = toCents(data.index.totals.confirmed.cents);
  const withheld = data.withheld.cents.confirmed;
  if (published + withheld !== toCents(stats.confirmedHeadline)) {
    throw new Error(`Confirmed ${centsText(published)} + withheld ${centsText(withheld)} does not equal stats.json ${stats.confirmedHeadline}. Nothing written.`);
  }
  // Same people check as pipeline/audit (job E). Controller property ids are 10-digit numbers that its phone pattern
  // reads as a phone number, so the ids are blanked for this check only (every other field is checked as published).
  const people = auditResults(data.orgs.map((f) => ({ ...f, properties: f.properties.map((p) => ({ ...p, id: "" })) })));
  if (!people.ok) throw new Error(`People check failed (${JSON.stringify(people.failures)}). Nothing written.`);

  // Write a fresh folder, then swap it in. The old copy is moved (never deleted) to DATA_DIR/publish-old/.
  const repo = process.cwd();
  const live = join(repo, "public-data", "live");
  const staging = await mkdtemp(join(repo, "public-data", ".live-"));
  const bytes = await writeAll(staging, data);
  if (existsSync(live)) {
    const old = join(root, "publish-old");
    await mkdir(old, { recursive: true, mode: 0o700 });
    await rename(live, join(old, `live-${new Date().toISOString().replace(/[:.]/g, "-")}`));
  }
  await rename(staging, live);

  const t = data.index.totals;
  const report = {
    fileDate: stats.fileDate, irsDate: stats.irsDate,
    confirmed: { ...t.confirmed, matchesStats: centsText(toCents(stats.confirmedHeadline)) },
    withheld: data.withheld,
    likely: t.likely, cantTell: t.cantTell, orgFiles: data.orgs.length, places: data.places.places.length,
    people: { orgs: people.orgs, rows: people.rows, sampled: people.sampled, ok: people.ok },
    megabytes: Math.round((bytes / 1e6) * 100) / 100,
  };
  // Private report (counts and cents only) so tests can reconcile published + withheld with stats.json exactly.
  await mkdir(join(root, "publish"), { recursive: true, mode: 0o700 });
  await writeFile(join(root, "publish", "report.json"), JSON.stringify(report, null, 2) + "\n", { mode: 0o600 });
  console.log(JSON.stringify(report, null, 2));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Publishing failed.");
  process.exit(1);
});
