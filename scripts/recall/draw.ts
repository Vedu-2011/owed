// Draws the blind pairs for the recall check (seeds fixed here, before any label exists).
//   RUN_DIR=<match run folder>  OUT_DIR=<recall scratch folder with wide_pairs.parquet>  npx tsx scripts/recall/draw.ts
// Writes OUT_DIR/to-label-<n>.json (blind: names, city, ZIP only) and OUT_DIR/key.json (private: strata, tags).
// Never run twice into the same folder: it refuses if key.json exists.
import { existsSync, readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { duckRows, sqlText } from "../match/duck";
import { seededRandom } from "../match/reservoir";

export const SEEDS = { strata: 20261219, order: 20261220, literal: 20261221, control: 20261222 } as const;
export const BATCH_SIZE = 120;
export const LITERAL_ORGS = 100;
export const LITERAL_PAIRS_PER_ORG = 4;
export const CONFIRMED_CONTROLS = 40;
export const UNRELATED_CONTROLS = 15;

/** How many pairs to sample from each (status, name band, place) group of pairs Owed did not confirm. */
export const ALLOCATION: Readonly<Record<string, number>> = {
  "cant_tell_same_org|A_all_words|geo": 20, "cant_tell_same_org|B_75|geo": 15,
  "cant_tell_same_org|C_50|geo": 30, "cant_tell_same_org|D_spelling_only|geo": 10,
  "cant_tell_other_org|A_all_words|geo": 20, "cant_tell_other_org|B_75|geo": 12,
  "cant_tell_other_org|C_50|geo": 25, "cant_tell_other_org|D_spelling_only|geo": 8,
  "cant_tell_other_org|A_all_words|nogeo": 25, "cant_tell_other_org|B_75|nogeo": 15,
  "cant_tell_other_org|C_50|nogeo": 30, "cant_tell_other_org|D_spelling_only|nogeo": 10,
  "no_row_match|A_all_words|geo": 6, "no_row_match|A_all_words|nogeo": 25,
  "no_row_match|B_75|nogeo": 12, "no_row_match|C_50|geo": 7, "no_row_match|C_50|nogeo": 25,
  "no_row_match|D_spelling_only|nogeo": 8,
  "row_taken_by_other_org|A_all_words|geo": 8, "row_taken_by_other_org|B_75|geo": 5,
  "row_taken_by_other_org|C_50|geo": 8, "row_taken_by_other_org|D_spelling_only|geo": 2,
  "row_taken_by_other_org|A_all_words|nogeo": 6, "row_taken_by_other_org|B_75|nogeo": 3,
  "row_taken_by_other_org|C_50|nogeo": 5, "row_taken_by_other_org|D_spelling_only|nogeo": 2,
};

export type Pair = {
  oid: number; ein: string; oname: string; ocity: string | null; ozip: string | null;
  jaccard: number; jw: number; status: string; wband: string; geo: string;
  orgName: string; altName: string | null; orgCity: string | null; orgZip: string | null;
};
export type Tag = { kind: "stratum" | "literal" | "confirmed_control" | "likely_census" | "unrelated_control"; key?: string; org?: string };
export type KeyRow = { id: string; tags: Tag[]; pair: Pair };

export function shuffle<T>(items: readonly T[], seed: number): T[] {
  const random = seededRandom(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const pairKey = (p: { oid: number; ein: string }) => `${p.oid}|${p.ein}`;
const stratumKey = (p: Pair) => `${p.status}|${p.wband}|${p.geo}`;
const words = (text: string) => new Set(text.toUpperCase().replace(/&/g, " AND ").split(/[^A-Z0-9]+/).filter((w) => w.length > 1));
export const shareAWord = (a: string, b: string) => [...words(a)].some((w) => words(b).has(w));

export function toBlind(id: string, p: Pair) {
  return {
    id,
    owner: { name: p.oname, city: p.ocity, zip: p.ozip },
    org: { id: p.ein, name: p.orgName, sortName: p.altName, city: p.orgCity, zip: p.orgZip },
  };
}

async function loadPairs(runDir: string, outDir: string, classifySql: string): Promise<Pair[]> {
  const sql = classifySql.replaceAll("${OUT_DIR}", outDir).replaceAll("${RUN_DIR}", runDir);
  const query = `${sql}
select s.oid, s.ein, s.oname, s.ocity, s.ozip, s.jaccard, s.jw, s.status, s.wband, s.geo,
       o.name orgName, o.altName, o.city orgCity, o.zip orgZip
from s join ${sqlText(join(runDir, "parquet/irs_ca_orgs.parquet"))} o on o.ein = s.ein
order by s.oid, s.ein;`;
  const rows: Pair[] = [];
  for await (const row of duckRows<Pair>(query)) rows.push(row);
  return rows;
}

async function main() {
  const runDir = process.env.RUN_DIR;
  const outDir = process.env.OUT_DIR;
  if (!runDir || !outDir) throw new Error("Set RUN_DIR and OUT_DIR.");
  if (existsSync(join(outDir, "key.json"))) throw new Error("A draw already exists (key.json). Not drawing again.");
  const classifySql = readFileSync(new URL("./classify.sql", import.meta.url), "utf8");
  const all = await loadPairs(runDir, outDir, classifySql);
  const chosen = new Map<string, { pair: Pair; tags: Tag[] }>();
  const add = (pair: Pair, tag: Tag) => {
    const entry = chosen.get(pairKey(pair));
    if (entry) entry.tags.push(tag);
    else chosen.set(pairKey(pair), { pair, tags: [tag] });
  };

  // 1. Strata of pairs Owed did not confirm.
  const groups = new Map<string, Pair[]>();
  for (const p of all) {
    if (p.status === "confirmed" || p.status === "likely") continue;
    const key = stratumKey(p);
    const list = groups.get(key);
    if (list) list.push(p);
    else groups.set(key, [p]);
  }
  for (const [key, want] of Object.entries(ALLOCATION)) {
    const pool = groups.get(key) ?? [];
    if (pool.length === 0) throw new Error(`Stratum ${key} is empty.`);
    shuffle(pool, SEEDS.strata + key.length * 7919 + [...key].reduce((n, c) => n + c.charCodeAt(0), 0))
      .slice(0, want).forEach((p) => add(p, { kind: "stratum", key }));
  }

  // 2. Every Likely pair the wide search found.
  all.filter((p) => p.status === "likely").forEach((p) => add(p, { kind: "likely_census" }));

  // 3. Random Confirmed controls (known good pairs).
  shuffle(all.filter((p) => p.status === "confirmed"), SEEDS.control).slice(0, CONFIRMED_CONTROLS)
    .forEach((p) => add(p, { kind: "confirmed_control" }));

  // 4. 100 random IRS orgs and their best candidates.
  const einList: string[] = [];
  for await (const row of duckRows<{ ein: string }>(`select ein from ${sqlText(join(runDir, "parquet/irs_ca_orgs.parquet"))} order by ein`)) einList.push(row.ein);
  const literal = shuffle(einList, SEEDS.literal).slice(0, LITERAL_ORGS);
  const byEin = new Map<string, Pair[]>();
  for (const p of all) {
    const list = byEin.get(p.ein);
    if (list) list.push(p);
    else byEin.set(p.ein, [p]);
  }
  const literalReport = literal.map((ein) => {
    const candidates = (byEin.get(ein) ?? []).sort((a, b) => b.jaccard + b.jw - (a.jaccard + a.jw) || a.oid - b.oid);
    candidates.slice(0, LITERAL_PAIRS_PER_ORG).forEach((p) => add(p, { kind: "literal", org: ein }));
    return { ein, candidates: candidates.length };
  });

  // 5. Unrelated controls: a random owner row with a random org that shares no word with it.
  const random = seededRandom(SEEDS.control + 1);
  const owners = shuffle([...new Map(all.map((p) => [p.oid, p])).values()], SEEDS.control + 2);
  const orgs = [...new Map(all.map((p) => [p.ein, p])).values()];
  const unrelated: Pair[] = [];
  for (const owner of owners) {
    if (unrelated.length === UNRELATED_CONTROLS) break;
    const other = orgs[Math.floor(random() * orgs.length)];
    if (shareAWord(owner.oname, other.orgName) || shareAWord(owner.oname, other.altName ?? "")) continue;
    unrelated.push({ ...owner, ein: other.ein, orgName: other.orgName, altName: other.altName, orgCity: other.orgCity, orgZip: other.orgZip, status: "unrelated", wband: "none", geo: "nogeo", jaccard: 0, jw: 0 });
  }
  unrelated.forEach((p) => add(p, { kind: "unrelated_control" }));

  // 6. Blind files: shuffled order, ids that carry no meaning, fixed-size batches.
  const ordered = shuffle([...chosen.values()], SEEDS.order);
  const key: KeyRow[] = ordered.map((entry, index) => ({ id: `R${String(index + 1).padStart(3, "0")}`, tags: entry.tags, pair: entry.pair }));
  await mkdir(outDir, { recursive: true });
  const batches: string[] = [];
  for (let start = 0; start < key.length; start += BATCH_SIZE) {
    const name = `to-label-${batches.length + 1}.json`;
    const file = { version: 1, pairs: key.slice(start, start + BATCH_SIZE).map((row) => toBlind(row.id, row.pair)) };
    const text = JSON.stringify(file, null, 1);
    if (/"(?:score|status|tier|stratum|tag|wband|jaccard|jw|geo)"/i.test(text)) throw new Error("A hidden field leaked into the blind file.");
    await writeFile(join(outDir, name), text, { mode: 0o600 });
    batches.push(name);
  }
  await writeFile(join(outDir, "key.json"), JSON.stringify({
    seeds: SEEDS, batches, literal: literalReport,
    strataSizes: Object.fromEntries([...groups].map(([k, v]) => [k, v.length])), allocation: ALLOCATION, pairs: key,
  }, null, 1), { mode: 0o600 });
  console.log(JSON.stringify({ pairs: key.length, batches: batches.length, unrelated: unrelated.length,
    literalWithCandidates: literalReport.filter((r) => r.candidates > 0).length }));
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exit(1); });
}
