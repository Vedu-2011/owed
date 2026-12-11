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

const Counts = z.object({
  shown: z.number().int().nonnegative(),
  right: z.number().int().nonnegative(),
  different: z.number().int().nonnegative(),
  cantTell: z.number().int().nonnegative(),
  percent: z.string().min(1),
  strictPercent: z.string().min(1).optional(),
  rangeLow: z.string().min(1),
  rangeHigh: z.string().min(1),
});

/** The newer test: pairs drawn at random from the final match, after the fix. Percents are written by the scoring script. */
export const FreshResults = z.object({
  date: z.string().min(1),
  set: z.string().min(1),
  pairs: z.number().int().positive(),
  confirmedTotal: z.number().int().positive(),
  agreementPercent: z.string().min(1),
  afterFix: z.boolean(),
  confirmed: Counts,
  likely: Counts,
  misses: z.array(Miss),
  cantTellNote: z.string().optional(),
});
export type FreshResults = z.infer<typeof FreshResults>;

const BenchFile = z.object({ version: z.literal(2), previous: BenchResults, fresh: FreshResults.optional() });

const countsAddUp = (c: z.infer<typeof Counts>) => c.right + c.different + c.cantTell === c.shown;

function readJson(file: string): unknown {
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

/** The first test (before the fix). Reads the old flat shape or the version-2 file's "previous" part. Null when missing or broken. */
export function loadBench(file: string = BENCH_PATH): BenchResults | null {
  const raw = readJson(file);
  const parsed = BenchFile.safeParse(raw);
  const old = parsed.success ? { success: true as const, data: parsed.data.previous } : BenchResults.safeParse(raw);
  if (!old.success || old.data.confirmedRight > old.data.confirmedShown) return null;
  return old.data;
}

/** The new test (after the fix). Null when the file has none or its counts do not add up. */
export function loadFresh(file: string = BENCH_PATH): FreshResults | null {
  const parsed = BenchFile.safeParse(readJson(file));
  const fresh = parsed.success ? parsed.data.fresh : undefined;
  if (!fresh || !countsAddUp(fresh.confirmed) || !countsAddUp(fresh.likely)) return null;
  return fresh;
}

/** Share of Confirmed matches that were right, with one decimal. Null when none were shown. */
export function confirmedAccuracy(b: BenchResults): string | null {
  if (b.confirmedShown === 0) return null;
  return `${((b.confirmedRight / b.confirmedShown) * 100).toFixed(1)}%`;
}
