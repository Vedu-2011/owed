// Fresh blind test on a NEW State file (Global FinTech job 020): 100 random Confirmed pairs that no earlier blind test showed.
// Same method as export-fresh.ts (names, city, ZIP only; no score, tier or split reaches the reviewers).
//   DATA_DIR=<new run folder>  OLD_DATA_DIR=<folder of the earlier tests>  npx --offline tsx scripts/pairs/export-fresh-gf.ts
// Writes DATA_DIR/bench/to-label-gf.json (pairs only) and DATA_DIR/bench-private/fresh-gf.json (tier + scores + ids).
// The seed is written down here BEFORE any label exists. Names are never printed.
import { existsSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import type { OrganizationInput, OwnerInput } from "../../engine/inputs";
import { duckRows, sqlText } from "../match/duck";
import { assertBlind, shuffle, toLabelPair } from "./export-pairs";

export const GF_SEED = 20261217;
const GF_ORDER_SEED = 20261218;
export const GF_WANT = 100;
/** Earlier blind tests whose pairs must not be shown again (visible text: name, city, ZIP, EIN). */
export const OLD_FILES = ["to-label.json", "to-label-v2.json", "street-fold-to-label.json"] as const;

export type Candidate = { propertyId: string; ownerRow: number; ein: string; tier: string; nameScore: number; addressScore: number };

type Visible = { owner: { name: string; city: string | null; zip: string | null }; org: { id: string } };
/** Same pair text, whatever the null/empty difference. */
export const visibleKey = (p: Visible) => JSON.stringify([p.owner.name, p.owner.city ?? "", p.owner.zip ?? "", p.org.id]);

/** Pure: seeded draw of Confirmed pairs, skipping old pairs and pairs whose visible text repeats one already taken. */
export function drawGf<C extends Candidate>(
  candidates: readonly C[],
  keyOf: (c: C) => string | null,
  oldKeys: ReadonlySet<string>,
  want = GF_WANT,
): (C & { key: string })[] {
  const pool = candidates.filter((c) => c.tier === "confirmed").sort((a, b) => a.propertyId.localeCompare(b.propertyId));
  const seen = new Set<string>();
  const out: (C & { key: string })[] = [];
  for (const c of shuffle(pool, GF_SEED)) {
    if (out.length === want) break;
    const key = keyOf(c);
    if (key === null || seen.has(key) || oldKeys.has(key)) continue;
    seen.add(key);
    out.push({ ...c, key });
  }
  return out;
}

async function main() {
  const root = process.env.DATA_DIR;
  const oldRoot = process.env.OLD_DATA_DIR;
  if (!root || !isAbsolute(root)) throw new Error("Point DATA_DIR at an absolute local data folder.");
  if (!oldRoot || !isAbsolute(oldRoot)) throw new Error("Point OLD_DATA_DIR at the folder of the earlier blind tests.");
  const target = join(root, "bench", "to-label-gf.json");
  const privateFile = join(root, "bench-private", "fresh-gf.json");
  if (existsSync(privateFile) || existsSync(target)) throw new Error("A draw already exists. Not drawing again.");

  const match = join(root, "match");
  const { run } = JSON.parse(await readFile(join(match, "stats.json"), "utf8"));
  if (!/^[0-9a-f]{64}$/.test(run)) throw new Error("Unrecognized match run.");
  const database = join(match, run, "blocks.duckdb");

  const candidates: Candidate[] = [];
  for await (const row of duckRows<Candidate>(
    `SELECT propertyId, ownerRow, ein, tier, nameScore, addressScore FROM read_parquet(${sqlText(join(match, "matches.parquet"))}) WHERE tier = 'confirmed';`)) {
    candidates.push(row);
  }

  const owners = new Map<number, OwnerInput>();
  const orgs = new Map<string, OrganizationInput>();
  for await (const row of duckRows<{ row_id: number; input: OwnerInput }>(
    `SELECT row_id, input FROM owners WHERE row_id IN (${[...new Set(candidates.map((c) => c.ownerRow))].join(",")});`, database)) owners.set(row.row_id, row.input);
  const eins = [...new Set(candidates.map((c) => c.ein))];
  if (!eins.every((ein) => /^\d{9}$/.test(ein))) throw new Error("Unexpected EIN shape.");
  for await (const row of duckRows<{ input: OrganizationInput }>(
    `SELECT input FROM organizations WHERE input->>'ein' IN (${eins.map((e) => `'${e}'`).join(",")});`, database)) orgs.set(row.input.ein, row.input);

  const keyOf = (c: Candidate) => {
    const owner = owners.get(c.ownerRow);
    return owner && orgs.has(c.ein) ? visibleKey({ owner: { name: owner.ownerName, city: owner.ownerCity, zip: owner.ownerZip }, org: { id: c.ein } }) : null;
  };

  const oldKeys = new Set<string>();
  let oldPairs = 0;
  for (const name of OLD_FILES) {
    const file = JSON.parse(await readFile(join(oldRoot, "bench", name), "utf8")) as { pairs: Visible[] };
    for (const p of file.pairs) { oldKeys.add(visibleKey(p)); oldPairs++; }
  }

  const picks = drawGf(candidates, keyOf, oldKeys);
  if (picks.length < GF_WANT) throw new Error(`Only ${picks.length} new Confirmed pairs were free.`);
  const ordered = shuffle(picks, GF_ORDER_SEED).map((p, i) => ({ ...p, id: `G${String(i + 1).padStart(3, "0")}` }));
  const file = {
    version: 1 as const, madeUp: false, createdAt: new Date().toISOString(),
    pairs: ordered.map((p) => toLabelPair(p.id, { owner: owners.get(p.ownerRow)!, org: orgs.get(p.ein)! })),
  };
  assertBlind(file as never, ordered.length);

  await mkdir(join(root, "bench"), { recursive: true, mode: 0o700 });
  await mkdir(join(root, "bench-private"), { recursive: true, mode: 0o700 });
  const privateTemp = `${privateFile}.${process.pid}.tmp`;
  const targetTemp = `${target}.${process.pid}.tmp`;
  await writeFile(privateTemp, JSON.stringify({
    version: 1, run, seeds: { draw: GF_SEED, order: GF_ORDER_SEED }, drawnAt: file.createdAt,
    pairs: ordered.map(({ id, propertyId, ownerRow, ein, tier, nameScore, addressScore }) => ({ id, propertyId, ownerRow, ein, tier, nameScore, addressScore })),
  }, null, 2) + "\n", { mode: 0o600, flag: "wx" });
  await writeFile(targetTemp, JSON.stringify(file, null, 2) + "\n", { mode: 0o600, flag: "wx" });
  await rename(targetTemp, target);
  await rename(privateTemp, privateFile);
  console.log(JSON.stringify({ pairs: ordered.length, confirmedAvailable: candidates.length, earlierPairsExcluded: oldPairs }));
}

if (process.argv[1]?.endsWith("export-fresh-gf.ts")) {
  main().catch((error) => {
    console.error(`Fresh export failed: ${error instanceof Error && error.name === "Error" ? error.message : "unexpected error"}`);
    process.exitCode = 1;
  });
}
