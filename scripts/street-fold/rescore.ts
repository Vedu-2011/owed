// Street fold (job KK): re-score the old benchmarks with the NEW engine, read-only.
// Never writes a marker, never uses up the frozen run (its saved result stays the published number).
//   DATA_DIR=... npx tsx scripts/street-fold/rescore.ts <scratch-root>
// Prints counts and percents only. Frozen/dev: pairs run through the engine in the working tree (the new one).
// Fresh-200: the same blind labels, with each property's tier read from the new rematch in <scratch-root>/match.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { dataDirOf, loadBench } from "../../bench/load";
import { scoreFresh } from "../../bench/score-fresh";
import { tally } from "../../bench/tally";
import { duckRows, sqlText } from "../match/duck";

type Tier = "confirmed" | "likely" | "cant_tell";

async function main() {
  const root = dataDirOf();
  const scratch = process.argv[2];
  if (!scratch) throw new Error("Give the scratch root.");
  const read = async (...parts: string[]) => JSON.parse(await readFile(join(...parts), "utf8"));

  const out: Record<string, unknown> = {};
  for (const split of ["dev", "frozen"] as const) {
    const loaded = await loadBench(split, root);
    const t = tally(loaded.rows);
    out[split] = { answered: loaded.answered, confirmed: t.tiers.confirmed, likely: t.tiers.likely, sameInCantTellShare: t.sameInCantTellShare };
  }
  const saved = await read(root, "bench-private", "frozen-scored.json");
  out.frozenSavedBefore = { confirmed: saved.result.tiers.confirmed, likely: saved.result.tiers.likely };

  const fresh = await read(root, "bench-private", "fresh-v2.json") as { pairs: { id: string; propertyId: string; tier: "confirmed" | "likely" }[] };
  const newTier = new Map<string, Tier>();
  for await (const row of duckRows<{ propertyId: string; tier: Tier }>(
    `SELECT propertyId, tier FROM read_parquet(${sqlText(join(scratch, "match", "matches.parquet"))});`)) newTier.set(row.propertyId, row.tier);
  const a = await read(root, "bench-private", "labels-v2-a.json");
  const b = await read(root, "bench-private", "labels-v2-b.json");
  const withNew = fresh.pairs.map((p) => ({ id: p.id, was: p.tier, now: newTier.get(p.propertyId) ?? "cant_tell" }));
  const stayed = withNew.filter((p) => p.now === "confirmed" || p.now === "likely").map((p) => ({ id: p.id, tier: p.now as "confirmed" | "likely" }));
  const before = scoreFresh(fresh.pairs.map(({ id, tier }) => ({ id, tier })), a, b);
  const after = scoreFresh(stayed, a, b);
  out.freshBefore = { confirmed: before.tiers.confirmed, likely: before.tiers.likely, agreement: before.agreement };
  out.freshAfter = { confirmed: after.tiers.confirmed, likely: after.tiers.likely, differentIds: after.differentIds };
  out.freshTierChanges = withNew.reduce<Record<string, number>>((acc, p) => {
    if (p.was !== p.now) acc[`${p.was}->${p.now}`] = (acc[`${p.was}->${p.now}`] ?? 0) + 1;
    return acc;
  }, {});
  console.log(JSON.stringify(out, null, 2));
}

main().catch((error) => {
  console.error(`Rescore failed: ${error instanceof Error && error.name === "Error" ? error.message : "unexpected error"}`);
  process.exitCode = 1;
});
