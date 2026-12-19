// Draws the fresh blind check for the looser-variant study (gf6, Dec 18, 2026). Seeds are fixed HERE, before any label exists.
//   RUN_DIR=<match run>  OUT_DIR=<gf6 scratch with variant_pairs.parquet>  npx tsx analysis/recall-variant/draw.ts
// Writes OUT_DIR/to-label-<n>.json (blind: names, city, ZIP only) and OUT_DIR/key.json (private). Refuses to run twice.
import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { duckRows, sqlText } from "../../scripts/match/duck";
import { shuffle, shareAWord } from "../../scripts/recall/draw";

export const SEEDS = { variants: 20261280, order: 20261281, controls: 20261282 } as const;
export const PER_VARIANT = 50;
export const CONFIRMED_CONTROLS = 6;
export const UNRELATED_CONTROLS = 6;
export const BATCH_SIZE = 41;

export type VPair = {
  variant: string; pid: string; ein: string; oname: string; ocity: string | null; ozip: string | null;
  gname: string; galt: string | null; gcity: string | null; gzip: string | null; amount: number | null; claimState: string;
};
export type VKeyRow = { id: string; kind: "variant" | "confirmed_control" | "unrelated_control"; variant?: string; pair: VPair };

const blind = (row: VKeyRow) => ({
  id: row.id,
  owner: { name: row.pair.oname, city: row.pair.ocity, zip: row.pair.ozip },
  org: { id: row.pair.ein, name: row.pair.gname, sortName: row.pair.galt, city: row.pair.gcity, zip: row.pair.gzip },
});

async function rows<T>(query: string): Promise<T[]> {
  const out: T[] = [];
  for await (const row of duckRows<T>(query)) out.push(row);
  return out;
}

async function main() {
  const runDir = process.env.RUN_DIR;
  const outDir = process.env.OUT_DIR;
  if (!runDir || !outDir) throw new Error("Set RUN_DIR and OUT_DIR.");
  if (existsSync(join(outDir, "key.json"))) throw new Error("A draw already exists (key.json). Not drawing again.");
  const all = await rows<VPair>(`select variant, pid, ein, oname, ocity, ozip, gname, galt, gcity, gzip, amount::double amount, claimState
    from ${sqlText(join(outDir, "variant_pairs.parquet"))} where claimState <> 'paid' order by variant, pid, ein`);
  const picked: Omit<VKeyRow, "id">[] = [];
  const variants = [...new Set(all.map((p) => p.variant))].sort();
  variants.forEach((variant, index) => {
    shuffle(all.filter((p) => p.variant === variant), SEEDS.variants + index).slice(0, PER_VARIANT)
      .forEach((pair) => picked.push({ kind: "variant", variant, pair }));
  });
  const confirmed = await rows<VPair>(`select 'control' variant, m.propertyId pid, m.ein, c.ownerName oname, c.ownerCity ocity, c.ownerZip ozip,
      i.name gname, i.altName galt, i.city gcity, i.zip gzip, c.amount::double amount, c.claimState
    from ${sqlText(join(runDir, "match/matches.parquet"))} m
    join (select id, any_value(ownerName) ownerName, any_value(ownerCity) ownerCity, any_value(ownerZip) ownerZip, any_value(amount) amount,
          any_value(claimState) claimState from ${sqlText(join(runDir, "parquet/controller_orgs.parquet"))} group by id) c on c.id = m.propertyId
    join ${sqlText(join(runDir, "parquet/irs_ca_orgs.parquet"))} i on i.ein = m.ein
    where m.tier = 'confirmed' order by m.propertyId`);
  shuffle(confirmed, SEEDS.controls).slice(0, CONFIRMED_CONTROLS).forEach((pair) => picked.push({ kind: "confirmed_control", pair }));
  const owners = shuffle(all, SEEDS.controls + 1);
  const orgs = shuffle(all, SEEDS.controls + 2);
  let made = 0;
  for (let i = 0; i < owners.length && made < UNRELATED_CONTROLS; i++) {
    const other = orgs[(i * 7 + 3) % orgs.length];
    if (shareAWord(owners[i].oname, other.gname) || shareAWord(owners[i].oname, other.galt ?? "")) continue;
    picked.push({ kind: "unrelated_control", pair: { ...owners[i], ein: other.ein, gname: other.gname, galt: other.galt, gcity: other.gcity, gzip: other.gzip } });
    made++;
  }
  const key: VKeyRow[] = shuffle(picked, SEEDS.order).map((row, index) => ({ ...row, id: `V${String(index + 1).padStart(3, "0")}` }));
  const batches: string[] = [];
  for (let start = 0; start < key.length; start += BATCH_SIZE) {
    const name = `to-label-${batches.length + 1}.json`;
    const text = JSON.stringify({ version: 1, pairs: key.slice(start, start + BATCH_SIZE).map(blind) }, null, 1);
    if (/"(?:variant|kind|amount|claimState|tier|score|pid)"/i.test(text)) throw new Error("A hidden field leaked into the blind file.");
    await writeFile(join(outDir, name), text, { mode: 0o600 });
    batches.push(name);
  }
  await writeFile(join(outDir, "key.json"), JSON.stringify({ seeds: SEEDS, batches, pairs: key }, null, 1), { mode: 0o600 });
  console.log(JSON.stringify({ pairs: key.length, batches: batches.length, perVariant: Object.fromEntries(variants.map((v) => [v, key.filter((k) => k.variant === v).length])) }));
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exit(1); });
}
