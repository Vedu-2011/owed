// Dollar-weighted estimate per variant (added after the one-time scoring; labels unchanged). Aggregates only.
//   OUT_DIR=<gf6 scratch>  npx tsx analysis/recall-variant/dollars.ts   → OUT_DIR/dollars.json
import { readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { seededRandom } from "../../scripts/match/reservoir";
import { dollarRatioEstimate, type Answer } from "./stats";
import type { VKeyRow } from "./draw";

export const BOOTSTRAP_SEED = 20261283;

async function main() {
  const outDir = process.env.OUT_DIR;
  if (!outDir) throw new Error("Set OUT_DIR.");
  const key = JSON.parse(readFileSync(join(outDir, "key.json"), "utf8")) as { batches: string[]; pairs: VKeyRow[] };
  const scored = JSON.parse(readFileSync(join(outDir, "scored.json"), "utf8")) as { variants: Record<string, { population: { cash: number } }> };
  const labels = (dir: string) => Object.assign({}, ...key.batches.map((n) =>
    JSON.parse(readFileSync(join(outDir, dir, n.replace("to-label", "labels")), "utf8")))) as Record<string, Answer>;
  const a = labels("blind-a");
  const b = labels("blind-b");
  const out: Record<string, unknown> = { seed: BOOTSTRAP_SEED };
  Object.keys(scored.variants).sort().forEach((variant, index) => {
    const sample = key.pairs.filter((r) => r.variant === variant).map((r) => ({ a: a[r.id], b: b[r.id], cash: r.pair.amount }));
    out[variant] = {
      ...dollarRatioEstimate(scored.variants[variant].population.cash, sample, seededRandom(BOOTSTRAP_SEED + index)),
      sampledMissingAmount: sample.filter((p) => p.cash === null).length,
    };
  });
  await writeFile(join(outDir, "dollars.json"), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
}

main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exit(1); });
