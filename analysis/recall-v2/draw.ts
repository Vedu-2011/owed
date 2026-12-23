// Recall v2 draw (seeds fixed here and committed with PLAN.md before any pair is drawn).
//   RUN_DIR=<match run>  WIDE_DIR=<folder with wide_pairs.parquet>  OUT_DIR=<new scratch folder>  npx tsx analysis/recall-v2/draw.ts
// Writes OUT_DIR/to-label-N.json (blind) and OUT_DIR/key.json (private). Refuses to run if key.json exists.
import { existsSync, readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { duckRows, sqlText } from "../../scripts/match/duck";
import { seededRandom } from "../../scripts/match/reservoir";
import { shareAWord, shuffle, toBlind } from "../../scripts/recall/draw";
import type { KeyRow, Pair, Tag } from "../../scripts/recall/draw";

export const SEEDS = { strata: 20261290, order: 20261291, confirmed: 20261292, unrelated: 20261293, unrelatedOwners: 20261294, simulation: 20261295 } as const;
export const BATCH_SIZE = 40;
export const CONFIRMED_CONTROLS = 60;
export const UNRELATED_CONTROLS = 30;
const COUNTED = new Set(["cant_tell_same_org", "cant_tell_other_org", "no_row_match"]);
/** Row-taken groups keep the original allocation (scripts/recall/draw.ts). */
const ROW_TAKEN: Readonly<Record<string, number>> = {
  "row_taken_by_other_org|A_all_words|geo": 8, "row_taken_by_other_org|B_75|geo": 5,
  "row_taken_by_other_org|C_50|geo": 8, "row_taken_by_other_org|D_spelling_only|geo": 2,
  "row_taken_by_other_org|A_all_words|nogeo": 6, "row_taken_by_other_org|B_75|nogeo": 3,
  "row_taken_by_other_org|C_50|nogeo": 5, "row_taken_by_other_org|D_spelling_only|nogeo": 2,
};

/** Pre-registered sample size for a counted group of this size (PLAN.md, "What is new" 1). */
export function sampleSize(population: number): number {
  const want = population > 40000 ? 400 : population > 10000 ? 200 : population > 2000 ? 100 : 40;
  return Math.min(population, want);
}

/** Same per-group seed offset formula as the original draw, new base seed. */
export const stratumSeed = (key: string) => SEEDS.strata + key.length * 7919 + [...key].reduce((n, c) => n + c.charCodeAt(0), 0);

const pairKey = (p: { oid: number; ein: string }) => `${p.oid}|${p.ein}`;
const stratumKey = (p: Pair) => `${p.status}|${p.wband}|${p.geo}`;

async function loadPairs(runDir: string, wideDir: string): Promise<Pair[]> {
  const classify = readFileSync(new URL("../../scripts/recall/classify.sql", import.meta.url), "utf8")
    .replaceAll("${OUT_DIR}", wideDir).replaceAll("${RUN_DIR}", runDir);
  const query = `${classify}
select s.oid, s.ein, s.oname, s.ocity, s.ozip, s.jaccard, s.jw, s.status, s.wband, s.geo,
       o.name orgName, o.altName, o.city orgCity, o.zip orgZip
from s join ${sqlText(join(runDir, "parquet/irs_ca_orgs.parquet"))} o on o.ein = s.ein
order by s.oid, s.ein;`;
  const rows: Pair[] = [];
  for await (const row of duckRows<Pair>(query)) rows.push(row);
  return rows;
}

async function main() {
  const { RUN_DIR: runDir, WIDE_DIR: wideDir, OUT_DIR: outDir } = process.env;
  if (!runDir || !wideDir || !outDir) throw new Error("Set RUN_DIR, WIDE_DIR and OUT_DIR.");
  if (existsSync(join(outDir, "key.json"))) throw new Error("A draw already exists (key.json). Not drawing again.");
  const all = await loadPairs(runDir, wideDir);
  const chosen = new Map<string, { pair: Pair; tags: Tag[] }>();
  const add = (pair: Pair, tag: Tag) => {
    const entry = chosen.get(pairKey(pair));
    if (entry) entry.tags.push(tag);
    else chosen.set(pairKey(pair), { pair, tags: [tag] });
  };

  const groups = new Map<string, Pair[]>();
  for (const p of all) {
    if (p.status === "confirmed" || p.status === "likely") continue;
    const key = stratumKey(p);
    const list = groups.get(key);
    if (list) list.push(p);
    else groups.set(key, [p]);
  }
  const allocation: Record<string, number> = {};
  for (const [key, pool] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
    const want = COUNTED.has(key.split("|")[0]) ? sampleSize(pool.length) : Math.min(pool.length, ROW_TAKEN[key] ?? 0);
    allocation[key] = want;
    shuffle(pool, stratumSeed(key)).slice(0, want).forEach((p) => add(p, { kind: "stratum", key }));
  }

  all.filter((p) => p.status === "likely").forEach((p) => add(p, { kind: "likely_census" }));
  shuffle(all.filter((p) => p.status === "confirmed"), SEEDS.confirmed).slice(0, CONFIRMED_CONTROLS)
    .forEach((p) => add(p, { kind: "confirmed_control" }));

  const random = seededRandom(SEEDS.unrelated);
  const owners = shuffle([...new Map(all.map((p) => [p.oid, p])).values()], SEEDS.unrelatedOwners);
  const orgs = [...new Map(all.map((p) => [p.ein, p])).values()];
  const unrelated: Pair[] = [];
  for (const owner of owners) {
    if (unrelated.length === UNRELATED_CONTROLS) break;
    const other = orgs[Math.floor(random() * orgs.length)];
    if (shareAWord(owner.oname, other.orgName) || shareAWord(owner.oname, other.altName ?? "")) continue;
    unrelated.push({ ...owner, ein: other.ein, orgName: other.orgName, altName: other.altName, orgCity: other.orgCity, orgZip: other.orgZip, status: "unrelated", wband: "none", geo: "nogeo", jaccard: 0, jw: 0 });
  }
  unrelated.forEach((p) => add(p, { kind: "unrelated_control" }));

  const ordered = shuffle([...chosen.values()], SEEDS.order);
  const key: KeyRow[] = ordered.map((entry, index) => ({ id: `V${String(index + 1).padStart(4, "0")}`, tags: entry.tags, pair: entry.pair }));
  await mkdir(outDir, { recursive: true });
  const batches: string[] = [];
  for (let start = 0; start < key.length; start += BATCH_SIZE) {
    const name = `to-label-${batches.length + 1}.json`;
    const text = JSON.stringify({ version: 1, pairs: key.slice(start, start + BATCH_SIZE).map((row) => toBlind(row.id, row.pair)) });
    if (/"(?:score|status|tier|stratum|tag|wband|jaccard|jw|geo)"/i.test(text)) throw new Error("A hidden field leaked into the blind file.");
    await writeFile(join(outDir, name), text, { mode: 0o600 });
    batches.push(name);
  }
  await writeFile(join(outDir, "key.json"), JSON.stringify({
    seeds: SEEDS, batches, allocation, strataSizes: Object.fromEntries([...groups].map(([k, v]) => [k, v.length])), pairs: key,
  }), { mode: 0o600 });
  console.log(JSON.stringify({ pairs: key.length, batches: batches.length, counted: Object.entries(allocation).filter(([k]) => COUNTED.has(k.split("|")[0])).reduce((n, [, v]) => n + v, 0), unrelated: unrelated.length }));
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exit(1); });
}
