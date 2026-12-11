// Reads bench/results.json (written by the matching lane after the labeled test is scored). Until it exists or if it
// does not match this shape, the page shows a plain pending note. Nothing here is a made-up score.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";

export const BENCH_PATH = path.join(process.cwd(), "bench", "results.json");

const Miss = z.object({
  id: z.string().min(1),
  ourTier: z.enum(["confirmed", "likely", "cant_tell"]),
  label: z.enum(["same", "different", "cant_tell"]),
  note: z.string().optional(),
});

export const BenchResults = z.object({
  date: z.string().min(1),
  set: z.string().min(1),
  pairs: z.number().int().positive(),
  confirmedShown: z.number().int().nonnegative(),
  confirmedRight: z.number().int().nonnegative(),
  misses: z.array(Miss),
  /** Optional context shown under the score. Counts and percents only. */
  context: z
    .object({
      agreementPercent: z.string().min(1),
      rangeLow: z.string().min(1),
      rangeHigh: z.string().min(1),
      scoredBeforeFix: z.boolean(),
    })
    .optional(),
});
export type BenchResults = z.infer<typeof BenchResults>;

/** Returns null when the file is missing or does not match the shape. */
export function loadBench(file: string = BENCH_PATH): BenchResults | null {
  if (!existsSync(file)) return null;
  try {
    const parsed = BenchResults.safeParse(JSON.parse(readFileSync(file, "utf8")));
    if (!parsed.success || parsed.data.confirmedRight > parsed.data.confirmedShown) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

/** Share of Confirmed matches that were right, with one decimal. Null when none were shown. */
export function confirmedAccuracy(b: BenchResults): string | null {
  if (b.confirmedShown === 0) return null;
  return `${((b.confirmedRight / b.confirmedShown) * 100).toFixed(1)}%`;
}
