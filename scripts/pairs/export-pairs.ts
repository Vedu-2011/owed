// Blind 300-pair export for /label. Reads the seeded per-band samples the statewide run saved,
// merges them across shards, and writes:
//   DATA_DIR/bench/to-label.json           the pairs only (no score, tier or split) — what /label reads
//   DATA_DIR/bench-private/split.json      split + scores, OUTSIDE bench/ so /label never sees them
// The old practice pairs (and any practice labels) are MOVED to DATA_DIR/bench/_practice/, never deleted.
import { existsSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { parsePairsFile } from "../../components/label/store";
import type { PairsFile } from "../../components/label/store";
import { duckRows } from "../match/duck";
import { scoreBands, seededRandom } from "../match/reservoir";
import type { SamplePair } from "../match/reservoir";
import { shardCount } from "../match/prepare";
import type { OrganizationInput, OwnerInput } from "../../engine/inputs";

export const TOTAL_PAIRS = 300;
export const DEV_PAIRS = 100;
const ORDER_SEED = 20261210;
const SPLIT_SEED = 20261211;

export type Drawn = SamplePair & { band: number };
export type SplitRow = Drawn & { id: string; split: "dev" | "frozen" };

/** Same rank order the reservoirs use, so merging shards gives one uniform sample per band. */
export function mergeBands(shards: readonly SamplePair[][][]): SamplePair[][] {
  return scoreBands.map((_limit, band) =>
    shards.flatMap((shard) => shard[band] ?? []).sort((a, b) =>
      a.rank - b.rank || a.ownerRow - b.ownerRow || a.ein.localeCompare(b.ein),
    ),
  );
}

/** Equal count per band (last bands may get the remainder). `visible` makes identical-looking pairs count once. */
export function pickPairs(
  bands: readonly SamplePair[][],
  visible: (pair: SamplePair) => string | null,
  total = TOTAL_PAIRS,
): Drawn[] {
  const base = Math.floor(total / bands.length);
  const extra = total - base * bands.length;
  const seen = new Set<string>();
  const picked: Drawn[] = [];
  bands.forEach((band, index) => {
    const want = base + (index < extra ? 1 : 0);
    let taken = 0;
    for (const pair of band) {
      if (taken === want) break;
      const key = visible(pair);
      if (key === null || seen.has(key)) continue;
      seen.add(key);
      picked.push({ ...pair, band: index });
      taken++;
    }
    if (taken < want) throw new Error(`Band ${index} has only ${taken} usable pairs; need ${want}.`);
  });
  return picked;
}

/** Fixed-seed shuffle (Fisher–Yates). Returns a new array. */
export function shuffle<T>(items: readonly T[], seed: number): T[] {
  const random = seededRandom(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * 100 dev / 200 frozen, spread evenly over the bands. The split is chosen with its own seed and the
 * display order (and so the P-ids) with another, so an id or its position never tells which split a pair is in.
 */
export function assignSplit(drawn: readonly Drawn[], dev = DEV_PAIRS): SplitRow[] {
  const bandCount = Math.max(...drawn.map(({ band }) => band)) + 1;
  const base = Math.floor(dev / bandCount);
  const devWant = Array.from({ length: bandCount }, (_v, band) => base + (band < dev - base * bandCount ? 1 : 0));
  const isDev = new Set<Drawn>();
  devWant.forEach((want, band) => {
    shuffle(drawn.filter((pair) => pair.band === band), SPLIT_SEED + band).slice(0, want).forEach((pair) => isDev.add(pair));
  });
  return shuffle(drawn, ORDER_SEED).map((pair, index) => ({
    ...pair,
    id: `P${String(index + 1).padStart(3, "0")}`,
    split: isDev.has(pair) ? "dev" as const : "frozen" as const,
  }));
}

type Fields = { owner: OwnerInput; org: OrganizationInput };

async function lookup(database: string, pairs: readonly SamplePair[]) {
  const rowIds = [...new Set(pairs.map(({ ownerRow }) => ownerRow))];
  const eins = [...new Set(pairs.map(({ ein }) => ein))];
  if (!eins.every((ein) => /^\d{9}$/.test(ein))) throw new Error("Unexpected EIN shape in the sample.");
  const owners = new Map<number, OwnerInput>();
  const orgs = new Map<string, OrganizationInput>();
  for await (const row of duckRows<{ row_id: number; input: OwnerInput }>(
    `SELECT row_id, input FROM owners WHERE row_id IN (${rowIds.join(",")});`, database)) owners.set(row.row_id, row.input);
  for await (const row of duckRows<{ input: OrganizationInput }>(
    `SELECT input FROM organizations WHERE input->>'ein' IN (${eins.map((e) => `'${e}'`).join(",")});`, database)) {
    orgs.set(row.input.ein, row.input);
  }
  return (pair: SamplePair): Fields | null => {
    const owner = owners.get(pair.ownerRow);
    const org = orgs.get(pair.ein);
    return owner && org ? { owner, org } : null;
  };
}

const text = (value: string | null | undefined) => (value && value.trim() ? value : null);

export function toLabelPair(id: string, { owner, org }: Fields) {
  return {
    id,
    owner: { name: owner.ownerName, city: text(owner.ownerCity), zip: text(owner.ownerZip) },
    org: { id: org.ein, name: org.name, sortName: text(org.altName), city: text(org.city), zip: text(org.zip) },
  };
}

export function assertBlind(file: PairsFile, expected = TOTAL_PAIRS) {
  if (file.pairs.length !== expected) throw new Error(`Expected ${expected} pairs, found ${file.pairs.length}.`);
  const ids = new Set(file.pairs.map(({ id }) => id));
  if (ids.size !== file.pairs.length) throw new Error("Duplicate pair ids.");
  const text = JSON.stringify(file);
  if (/"(?:score|nameScore|addressScore|tier|split|band|margin|reasonCodes|why|rank|dev|frozen)"/i.test(text)) {
    throw new Error("The pairs file contains a score, tier or split key.");
  }
}

async function main() {
  const root = process.env.DATA_DIR;
  if (!root || !isAbsolute(root)) throw new Error("Point DATA_DIR at an absolute local data folder.");
  const match = join(root, "match");
  const { run } = JSON.parse(await readFile(join(match, "stats.json"), "utf8"));
  if (!/^[0-9a-f]{64}$/.test(run)) throw new Error("Unrecognized match run.");
  const work = join(match, run);
  const bench = join(root, "bench");
  const target = join(bench, "to-label.json");
  const privateDir = join(root, "bench-private");
  const splitFile = join(privateDir, "split.json");
  if (existsSync(splitFile) && existsSync(target)) {
    throw new Error("A real draw already exists (bench-private/split.json). Not drawing again.");
  }

  const shards: SamplePair[][][] = [];
  for (let shard = 0; shard < shardCount; shard++) {
    shards.push(JSON.parse(await readFile(join(work, `shard-${shard}`, "counts.json"), "utf8")).bands);
  }
  const bands = mergeBands(shards);
  const everything = bands.flat();
  const find = await lookup(join(work, "blocks.duckdb"), everything);
  const visible = (pair: SamplePair) => {
    const found = find(pair);
    if (!found) return null;
    const { owner, org } = found;
    return JSON.stringify([owner.ownerName, owner.ownerCity, owner.ownerZip, org.ein]);
  };
  const split = assignSplit(pickPairs(bands, visible));
  const file: PairsFile = {
    version: 1,
    madeUp: false,
    createdAt: new Date().toISOString(),
    pairs: split.map((row) => toLabelPair(row.id, find(row)!)),
  };
  assertBlind(file);
  parsePairsFile(JSON.parse(JSON.stringify(file)));

  await mkdir(bench, { recursive: true, mode: 0o700 });
  await mkdir(privateDir, { recursive: true, mode: 0o700 });
  // Practice pairs and any practice labels are moved aside, never deleted.
  const practice = join(bench, "_practice");
  await mkdir(practice, { recursive: true });
  for (const name of ["to-label.json", "labels.json"]) {
    const from = join(bench, name);
    if (!existsSync(from)) continue;
    if (name === "to-label.json" && JSON.parse(await readFile(from, "utf8")).madeUp !== true) {
      // A real pairs file without a split file is a crashed earlier export (the split file is written last).
      // Same seeds give the same pairs, so it is replaced, but never once someone has started labelling.
      if (existsSync(join(bench, "labels.json"))) throw new Error("Labels already exist for the current pairs. Not replacing them.");
      continue;
    }
    if (name === "labels.json" && existsSync(target)) continue;
    let to = join(practice, name);
    if (existsSync(to)) to = join(practice, `${Date.now()}-${name}`);
    await rename(from, to);
  }
  const splitTemp = `${splitFile}.${process.pid}.tmp`;
  const targetTemp = `${target}.${process.pid}.tmp`;
  await writeFile(splitTemp, JSON.stringify({
    version: 1, seeds: { order: ORDER_SEED, split: SPLIT_SEED }, run, drawnAt: file.createdAt, bandLimits: scoreBands.map((l) => (Number.isFinite(l) ? l : null)),
    pairs: split.map(({ id, split: which, band, nameScore, ownerRow, ein }) => ({ id, split: which, band, nameScore, ownerRow, ein })),
  }, null, 2) + "\n", { mode: 0o600, flag: "wx" });
  await writeFile(targetTemp, JSON.stringify(file, null, 2) + "\n", { mode: 0o600, flag: "wx" });
  // Pairs file first, split file last: the split file is what blocks a second draw, so a crash between the two renames can be re-run (see the guard above).
  await rename(targetTemp, target);
  await rename(splitTemp, splitFile);
  const perBand = scoreBands.map((_l, band) => split.filter((row) => row.band === band).length);
  console.log(JSON.stringify({
    pairs: file.pairs.length, dev: split.filter((r) => r.split === "dev").length,
    frozen: split.filter((r) => r.split === "frozen").length, perBand,
  }));
}

if (process.argv[1]?.endsWith("export-pairs.ts")) {
  main().catch((error) => {
    // Only our own errors are printed; a parser error could quote a line of owner data.
    console.error(`Pair export failed: ${error instanceof Error && error.name === "Error" ? error.message : "unexpected error"}`);
    process.exitCode = 1;
  });
}
