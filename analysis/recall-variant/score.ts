// Scores the looser-variant blind check ONCE (marker file scored.json). Aggregates only: no names in the output.
//   OUT_DIR=<gf6 scratch>  npx tsx analysis/recall-variant/score.ts
import { existsSync, readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { duckRows, sqlText } from "../../scripts/match/duck";
import { scoreVariant, type Answer } from "./stats";
import type { VKeyRow } from "./draw";

const ANSWERS: readonly Answer[] = ["same", "different", "cant_tell"];

function readLabels(dir: string, batches: readonly string[]): Record<string, Answer> {
  const out: Record<string, Answer> = {};
  for (const name of batches) {
    const file = JSON.parse(readFileSync(join(dir, name.replace("to-label", "labels")), "utf8")) as Record<string, string>;
    for (const [id, answer] of Object.entries(file)) {
      if (!ANSWERS.includes(answer as Answer)) throw new Error(`Bad answer for ${id}: ${answer}`);
      out[id] = answer as Answer;
    }
  }
  return out;
}

async function main() {
  const outDir = process.env.OUT_DIR;
  if (!outDir) throw new Error("Set OUT_DIR.");
  const marker = join(outDir, "scored.json");
  if (existsSync(marker)) throw new Error("Already scored once (scored.json). Not scoring again.");
  const key = JSON.parse(readFileSync(join(outDir, "key.json"), "utf8")) as { batches: string[]; pairs: VKeyRow[] };
  const a = readLabels(join(outDir, "blind-a"), key.batches);
  const b = readLabels(join(outDir, "blind-b"), key.batches);
  for (const row of key.pairs) if (!a[row.id] || !b[row.id]) throw new Error(`Missing label for ${row.id}`);

  const population = new Map<string, { count: number; cash: number; top1: number }>();
  for await (const row of duckRows<{ variant: string; n: number; cash: number; top1: number }>(
    `select variant, count(*)::int n, sum(amount)::double cash, max(amount)::double top1 from ${sqlText(join(outDir, "variant_pairs.parquet"))}
     where claimState <> 'paid' group by 1`)) population.set(row.variant, { count: row.n, cash: row.cash, top1: row.top1 });
  const union: { n: number; cash: number }[] = [];
  for await (const row of duckRows<{ n: number; cash: number }>(
    `select count(*)::int n, sum(amount)::double cash from (select distinct pid, amount from ${sqlText(join(outDir, "variant_pairs.parquet"))} where claimState <> 'paid')`)) union.push(row);

  const variants: Record<string, unknown> = {};
  for (const [variant, pop] of [...population].sort()) {
    const sample = key.pairs.filter((r) => r.kind === "variant" && r.variant === variant)
      .map((r) => ({ a: a[r.id], b: b[r.id], cash: r.pair.amount }));
    variants[variant] = { population: pop, ...scoreVariant({ population: pop, sample }) };
  }
  const controls = (kind: VKeyRow["kind"], want: Answer) => {
    const rows = key.pairs.filter((r) => r.kind === kind);
    return { pairs: rows.length, bothWant: rows.filter((r) => a[r.id] === want && b[r.id] === want).length };
  };
  const result = {
    scoredAt: new Date().toISOString(),
    pairs: key.pairs.length,
    agreement: key.pairs.filter((r) => a[r.id] === b[r.id]).length,
    confirmedControls: controls("confirmed_control", "same"),
    unrelatedControls: controls("unrelated_control", "different"),
    union: union[0],
    variants,
  };
  await writeFile(marker, JSON.stringify(result, null, 1));
  console.log(JSON.stringify(result, null, 1));
}

main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exit(1); });
