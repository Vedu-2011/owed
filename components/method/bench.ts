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

// strictPercent = right out of everything shown (can't-tell counts as not right); percent = right out of the pairs that were called.
const Counts = z.object({
  strictPercent: z.string().min(1),
  shown: z.number().int().nonnegative(),
  right: z.number().int().nonnegative(),
  different: z.number().int().nonnegative(),
  cantTell: z.number().int().nonnegative(),
  percent: z.string().min(1),
  rangeLow: z.string().min(1),
  rangeHigh: z.string().min(1),
});

/** The newer test: pairs drawn at random from the final match, after the fix. Percents are copied by hand from the scoring script output (bench/score-fresh.ts); loadFresh checks the counts add up. */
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

/** The street fold check (job KK): written by scripts/street-fold/write-results.ts from the scorer files, never typed. */
export const StreetFoldResults = z.object({
  date: z.string().min(1),
  newConfirmed: z.number().int().positive(),
  checked: z.number().int().positive(),
  same: z.number().int().nonnegative(),
  different: z.number().int().nonnegative(),
  cantTell: z.number().int().nonnegative(),
  reviewers: z.number().int().positive(),
  freshConfirmedShown: z.number().int().positive(),
  freshConfirmedRight: z.number().int().nonnegative(),
  freshConfirmedDifferent: z.number().int().nonnegative(),
});
export type StreetFoldResults = z.infer<typeof StreetFoldResults>;

// "previous" and "fresh" are read separately, so a broken new block never hides the first test (or the other way round).
const BenchFile = z.object({ version: z.literal(2), previous: z.unknown(), fresh: z.unknown().optional(), streetFold: z.unknown().optional() });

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
  const wrapper = BenchFile.safeParse(raw);
  const old = BenchResults.safeParse(wrapper.success ? wrapper.data.previous : raw);
  if (!old.success || old.data.confirmedRight > old.data.confirmedShown) return null;
  return old.data;
}

/** The new test (after the fix). Null when the file has none, it does not fit the shape, or its counts do not add up. */
export function loadFresh(file: string = BENCH_PATH): FreshResults | null {
  const wrapper = BenchFile.safeParse(readJson(file));
  if (!wrapper.success) return null;
  const parsed = FreshResults.safeParse(wrapper.data.fresh);
  if (!parsed.success) return null;
  const { confirmed, likely, pairs } = parsed.data;
  if (!countsAddUp(confirmed) || !countsAddUp(likely) || confirmed.shown + likely.shown !== pairs) return null;
  return parsed.data;
}

/** The street fold line's numbers. Null when the file has none, it does not fit the shape, or its counts do not add up. */
export function loadStreetFold(file: string = BENCH_PATH): StreetFoldResults | null {
  const wrapper = BenchFile.safeParse(readJson(file));
  if (!wrapper.success) return null;
  const parsed = StreetFoldResults.safeParse(wrapper.data.streetFold);
  if (!parsed.success) return null;
  const f = parsed.data;
  if (f.same + f.different + f.cantTell !== f.checked || f.checked > f.newConfirmed) return null;
  return f;
}

/** Share of Confirmed matches that were right, with one decimal. Null when none were shown. */
export function confirmedAccuracy(b: BenchResults): string | null {
  if (b.confirmedShown === 0) return null;
  return `${((b.confirmedRight / b.confirmedShown) * 100).toFixed(1)}%`;
}
