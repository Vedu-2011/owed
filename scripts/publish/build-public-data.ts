// PUBLISH: DATA_DIR/match/matches.parquet (+ the two Parquets) → public-data/live (index, orgs/<ein>, places/, search).
//   DATA_DIR="$HOME/Hackathons/_data/owed" npx --offline tsx scripts/publish/build-public-data.ts
// Joins each Confirmed/Likely property on the owner row the engine selected (matches.ownerRow = owners.row_id in the run's
// blocks.duckdb), never on the property id alone. Prints counts and totals only, never a name.
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rename, writeFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { duckRows } from "../match/duck";
import { cantTellQuery, rowsQuery } from "./queries";
import { runState } from "../match/prepare";
import { buildPublicData, centsText, toCents, type JoinedRow, type PublicData } from "./build";
import { writeSiteStats } from "./site-stats";
import { auditResults, problemWithName } from "../../pipeline/audit/people.mjs";

interface Stats {
  run: string; fileDate: string; irsDate: string; confirmedHeadline: string;
  tiers: { tier: string; rows: number; reportedCashUnpaid: string }[];
}

const EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
const PHONE = /(^|[^0-9])(?:\+?1[ ./-]*)?(?:\([ ]*[0-9]{3}[ ]*\)|[0-9]{3})[ ./-]*[0-9]{3}[ ./-]*[0-9]{4}([^0-9]|$)/;

/** Every string in every published file, except property ids ("id", "propertyId": 10-digit Controller numbers). Counts only. */
function contactHits(data: PublicData): number {
  let hits = 0;
  const walk = (value: unknown, key = ""): void => {
    if (typeof value === "string") { if (key !== "id" && key !== "propertyId" && (EMAIL.test(value) || PHONE.test(value))) hits += 1; }
    else if (Array.isArray(value)) value.forEach((v) => walk(v));
    else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, k);
  };
  walk([data.index, data.orgs, data.places, data.search]);
  return hits;
}

/** Same total, same number of properties per tier as the match job: no row was lost in a join. */
function reconcile(data: PublicData, stats: Stats): void {
  for (const tier of ["confirmed", "likely"] as const) {
    const s = stats.tiers.find((t) => t.tier === tier);
    if (!s) throw new Error(`stats.json has no ${tier} tier. Nothing written.`);
    const total = data.index.totals[tier];
    const rows = total.properties + data.withheld.properties[tier];
    const cents = toCents(total.cents) + data.withheld.cents[tier];
    if (rows !== s.rows || cents !== toCents(s.reportedCashUnpaid)) {
      throw new Error(`${tier}: ${rows} properties / ${centsText(cents)} (published + withheld) does not equal stats.json ${s.rows} / ${s.reportedCashUnpaid}. Nothing written.`);
    }
  }
  if (toCents(stats.confirmedHeadline) !== toCents(stats.tiers.find((t) => t.tier === "confirmed")?.reportedCashUnpaid ?? "0")) {
    throw new Error("stats.json headline and Confirmed tier disagree. Nothing written.");
  }
}

/**
 * Write a fresh folder in DATA_DIR (outside the repo), then swap it in. The old live folder is moved to
 * DATA_DIR/publish-old (never deleted); if the swap fails it is put back. Nothing private is ever left in the repo.
 */
async function swapIn(repo: string, root: string, data: PublicData): Promise<number> {
  const live = join(repo, "public-data", "live");
  const work = join(root, "publish");
  const keep = join(root, "publish-old");
  await mkdir(work, { recursive: true, mode: 0o700 });
  await mkdir(keep, { recursive: true, mode: 0o700 });
  const staging = await mkdtemp(join(work, ".live-"));
  const bytes = await writeAll(staging, data);
  const old = join(keep, `live-${new Date().toISOString().replace(/[:.]/g, "-")}`);
  const hadLive = existsSync(live);
  if (hadLive) await rename(live, old); // fails before any change if DATA_DIR is on another disk
  try {
    await rename(staging, live);
  } catch (error) {
    if (hadLive) {
      await rename(old, live).catch(() => console.error("Could not put the old live folder back; it is in DATA_DIR/publish-old."));
    }
    throw error;
  }
  return bytes;
}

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
    rows, cantTell, fileDate: stats.fileDate, irsDate: stats.irsDate, nameProblem: problemWithName, state: runState,
  });

  // Reconcile with the match job before anything is written: published + withheld by the people check, per tier.
  reconcile(data, stats);
  // Same people check as pipeline/audit (job E). Controller property ids are 10-digit numbers that its phone pattern
  // reads as a phone number, so the ids are blanked for this check only. Then every published string gets the
  // email/phone check (the audit only samples 200 property rows).
  const people = auditResults(data.orgs.map((f) => ({ ...f, properties: f.properties.map((p) => ({ ...p, id: "" })) })));
  if (!people.ok) throw new Error(`People check failed (${JSON.stringify(people.failures)}). Nothing written.`);
  const contacts = contactHits(data);
  if (contacts > 0) throw new Error(`${contacts} published strings look like an email or phone number. Nothing written.`);

  // OWED_PUBLISH_REPO: write into <that folder>/public-data/live instead of this repo (a trial run on a fresh State file).
  const repo = process.env.OWED_PUBLISH_REPO ?? process.cwd();
  const bytes = await swapIn(repo, root, data);
  const t = data.index.totals;
  const report = {
    fileDate: stats.fileDate, irsDate: stats.irsDate,
    confirmed: { ...t.confirmed, matchesStats: centsText(toCents(stats.confirmedHeadline)) },
    withheld: data.withheld,
    likely: t.likely, cantTell: t.cantTell, orgFiles: data.orgs.length, places: data.places.places.length,
    people: { orgs: people.orgs, rows: people.rows, sampled: people.sampled, ok: people.ok }, contactHits: contacts,
    megabytes: Math.round((bytes / 1e6) * 100) / 100,
  };
  // Private report (counts and cents only) so tests can reconcile published + withheld with stats.json exactly.
  await writeFile(join(root, "publish", "report.json"), JSON.stringify(report, null, 2) + "\n", { mode: 0o600 });
  // The strip's numbers read publish/report.json, so this runs after it is written.
  writeSiteStats(repo, root);
  console.log(JSON.stringify(report, null, 2));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Publishing failed.");
  process.exit(1);
});
