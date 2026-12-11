// Scores the matcher against Vedhanth's labels. Counts and percentages only, never names.
//   npx tsx bench/score.ts            DEV set only (the 100 pairs it is fine to tune on)
//   npx tsx bench/score.ts --frozen   the 200 frozen pairs, ONE time ever (a marker file blocks a second run)
import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DEV_PAIRS, TOTAL_PAIRS } from "../scripts/pairs/export-pairs";
import { BenchError, dataDirOf, loadBench } from "./load";
import { renderTally, tally } from "./tally";
import type { Tally } from "./tally";

export const FROZEN_MARKER = join("bench-private", "frozen-scored.json");

/** Everything the frozen run saved: counts only. */
export function frozenRecord(pairSet: string, result: Tally, now = new Date()) {
  return { version: 1, scoredAt: now.toISOString(), pairSet, result };
}

/** Returns the lines to print. Throws BenchError for anything the caller should fix (nothing is scored then). */
export async function runScore(
  frozen: boolean,
  dataDir = dataDirOf(),
  expectedFrozen = TOTAL_PAIRS - DEV_PAIRS,
): Promise<string[]> {
  const marker = join(dataDir, FROZEN_MARKER);
  if (frozen && existsSync(marker)) {
    throw new BenchError(`The frozen set was already scored. Its saved result is in DATA_DIR/${FROZEN_MARKER}. Not scoring it again.`);
  }
  const loaded = await loadBench(frozen ? "frozen" : "dev", dataDir);
  const name = frozen ? "FROZEN" : "DEV";
  // The one allowed run is only for the real 200 frozen pairs, not a short or re-made file.
  if (frozen && loaded.total !== expectedFrozen) {
    throw new BenchError(`The split file has ${loaded.total} frozen pairs, not ${expectedFrozen}. Nothing was scored.`);
  }
  if (loaded.answered === 0) return [`Waiting for labels: 0 of ${loaded.total} ${name} pairs have an answer yet.`];
  if (frozen && loaded.answered < loaded.total) {
    // A partial look would use up the one allowed run, so nothing is scored and no marker is written.
    throw new BenchError(`Only ${loaded.answered} of ${loaded.total} FROZEN pairs have an answer. Label them all first; nothing was scored.`);
  }
  const result = tally(loaded.rows);
  if (frozen) {
    // Marker first (create-only), then print: if printing fails the saved file still has the result.
    try {
      await writeFile(marker, `${JSON.stringify(frozenRecord(loaded.pairSet, result), null, 2)}\n`, { flag: "wx", mode: 0o600 });
    } catch {
      throw new BenchError("Could not save the frozen marker, so nothing was scored.");
    }
  }
  return [
    `${name} set · ${loaded.answered} of ${loaded.total} pairs answered${frozen ? "" : " (partial results are fine to tune on)"}`,
    "Each pair is judged on its own (no rival organizations), with the engine as it is today.",
    "Pairs were drawn evenly across name-score bands, so these are NOT statewide rates.",
    ...renderTally(`${name} results`, result),
    ...(frozen ? [`Saved to DATA_DIR/${FROZEN_MARKER}. This set can't be scored again.`] : []),
  ];
}

async function main() {
  const flags = process.argv.slice(2);
  if (flags.some((arg) => arg !== "--frozen")) throw new BenchError("Only --frozen is allowed.");
  for (const line of await runScore(flags.includes("--frozen"))) console.log(line);
}

if (process.argv[1]?.endsWith("score.ts")) {
  main().catch((error) => {
    console.error(error instanceof BenchError ? error.message : error instanceof Error && error.name === "LabelDataError" ? error.message : "Bench score failed.");
    process.exitCode = 1;
  });
}
