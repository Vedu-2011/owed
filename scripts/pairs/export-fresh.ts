// Fresh blind test (job AA): 150 random Confirmed + up to 50 random Likely properties from the FINAL match,
// none of them in the old 300-pair test. Writes:
//   DATA_DIR/bench/to-label-v2.json                 pairs only (no score, tier, split) — what the blind reviewers read
//   DATA_DIR/bench-private/fresh-v2.json            tier + scores + ids, OUTSIDE bench/ so reviewers never see it
// The seed is written down here BEFORE any label exists. Names are never printed.
import { existsSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import type { OrganizationInput, OwnerInput } from "../../engine/inputs";
import { duckRows, sqlText } from "../match/duck";
import { assertBlind, shuffle, toLabelPair } from "./export-pairs";

export const FRESH_SEED = 20261212;
const ORDER_SEED = 20261213;
export const WANT_CONFIRMED = 150;
export const WANT_LIKELY = 50;

export type Candidate = { propertyId: string; ownerRow: number; ein: string; tier: "confirmed" | "likely"; nameScore: number; addressScore: number };
export type Pick = Candidate & { key: string };

/** Pure: seeded draw per tier, skipping old pairs and pairs that look identical to one already taken. */
export function drawFresh(
  candidates: readonly Candidate[],
  keyOf: (c: Candidate) => string | null,
  isOld: (c: Candidate, key: string) => boolean,
): Pick[] {
  const seen = new Set<string>();
  const out: Pick[] = [];
  for (const [tier, want] of [["confirmed", WANT_CONFIRMED], ["likely", WANT_LIKELY]] as const) {
    const pool = candidates.filter((c) => c.tier === tier).sort((a, b) => a.propertyId.localeCompare(b.propertyId));
    let taken = 0;
    for (const c of shuffle(pool, FRESH_SEED + (tier === "likely" ? 1 : 0))) {
      if (taken === want) break;
      const key = keyOf(c);
      if (key === null || seen.has(key) || isOld(c, key)) continue;
      seen.add(key);
      out.push({ ...c, key });
      taken++;
    }
  }
  return out;
}

async function main() {
  const root = process.env.DATA_DIR;
  if (!root || !isAbsolute(root)) throw new Error("Point DATA_DIR at an absolute local data folder.");
  const target = join(root, "bench", "to-label-v2.json");
  const privateFile = join(root, "bench-private", "fresh-v2.json");
  if (existsSync(privateFile) || existsSync(target)) throw new Error("A fresh draw already exists. Not drawing again.");

  const match = join(root, "match");
  const { run } = JSON.parse(await readFile(join(match, "stats.json"), "utf8"));
  if (!/^[0-9a-f]{64}$/.test(run)) throw new Error("Unrecognized match run.");
  const database = join(match, run, "blocks.duckdb");

  const candidates: Candidate[] = [];
  for await (const row of duckRows<Candidate>(
    `SELECT propertyId, ownerRow, ein, tier, nameScore, addressScore FROM read_parquet(${sqlText(join(match, "matches.parquet"))}) WHERE tier IN ('confirmed','likely');`)) {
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

  const visible = (c: Candidate) => {
    const owner = owners.get(c.ownerRow);
    const org = orgs.get(c.ein);
    return owner && org ? JSON.stringify([owner.ownerName, owner.ownerCity, owner.ownerZip, org.ein]) : null;
  };

  // Old test: same visible text (names, city, ZIP, EIN) or the same owner row + EIN counts as "in the old 300".
  const oldFile = JSON.parse(await readFile(join(root, "bench", "to-label.json"), "utf8"));
  const oldSplit = JSON.parse(await readFile(join(root, "bench-private", "split.json"), "utf8"));
  const oldKeys = new Set<string>(oldFile.pairs.map((p: { owner: { name: string; city: string | null; zip: string | null }; org: { id: string } }) =>
    JSON.stringify([p.owner.name, p.owner.city ?? "", p.owner.zip ?? "", p.org.id])));
  const oldRowPairs = new Set<string>(oldSplit.pairs.map((p: { ownerRow: number; ein: string }) => `${p.ownerRow}|${p.ein}`));
  const loose = (key: string) => JSON.stringify((JSON.parse(key) as (string | null)[]).map((v) => v ?? ""));
  const picks = drawFresh(candidates, visible, (c, key) => oldKeys.has(loose(key)) || oldRowPairs.has(`${c.ownerRow}|${c.ein}`));

  const ordered = shuffle(picks, ORDER_SEED).map((p, i) => ({ ...p, id: `F${String(i + 1).padStart(3, "0")}` }));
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
    version: 1, run, seeds: { draw: FRESH_SEED, order: ORDER_SEED }, drawnAt: file.createdAt,
    pairs: ordered.map(({ id, propertyId, ownerRow, ein, tier, nameScore, addressScore }) => ({ id, propertyId, ownerRow, ein, tier, nameScore, addressScore })),
  }, null, 2) + "\n", { mode: 0o600, flag: "wx" });
  await writeFile(targetTemp, JSON.stringify(file, null, 2) + "\n", { mode: 0o600, flag: "wx" });
  await rename(targetTemp, target);
  await rename(privateTemp, privateFile);
  console.log(JSON.stringify({
    pairs: ordered.length,
    confirmed: ordered.filter((p) => p.tier === "confirmed").length,
    likely: ordered.filter((p) => p.tier === "likely").length,
    confirmedAvailable: candidates.filter((c) => c.tier === "confirmed").length,
    likelyAvailable: candidates.filter((c) => c.tier === "likely").length,
  }));
}

if (process.argv[1]?.endsWith("export-fresh.ts")) {
  main().catch((error) => {
    console.error(`Fresh export failed: ${error instanceof Error && error.name === "Error" ? error.message : "unexpected error"}`);
    process.exitCode = 1;
  });
}
