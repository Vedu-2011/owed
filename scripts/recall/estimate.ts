// Recall maths for the recall check. Pure functions (tested in tests/pipeline/recall).
import { wilson } from "../../bench/tally";
import { seededRandom } from "../match/reservoir";

export type Answer = "same" | "different" | "cant_tell";
export type TruthRule = "strict" | "loose";
export type Stratum = { key: string; population: number; sampled: number; same: number };
export type Interval = { low: number; mid: number; high: number };

/** "strict": both reviewers said same. "loose": at least one said same. */
export function isSame(a: Answer, b: Answer, rule: TruthRule): boolean {
  return rule === "strict" ? a === "same" && b === "same" : a === "same" || b === "same";
}

function normal(random: () => number): number {
  const u = Math.max(random(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}

function gamma(shape: number, random: () => number): number {
  if (shape < 1) return gamma(shape + 1, random) * Math.pow(Math.max(random(), 1e-12), 1 / shape);
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x: number;
    let v: number;
    do {
      x = normal(random);
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = random();
    if (u < 1 - 0.0331 * x ** 4 || Math.log(Math.max(u, 1e-12)) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}

/** One draw of a share from Beta(x + prior, n - x + prior). prior 0.5 = Jeffreys. */
export function betaDraw(same: number, sampled: number, prior: number, random: () => number): number {
  const a = gamma(same + prior, random);
  const b = gamma(sampled - same + prior, random);
  return a / (a + b);
}
export const JEFFREYS = 0.5;
/** Almost no prior weight: a group with 0 hits adds almost nothing. Used for the optimistic end. */
export const LOW_PRIOR = 0.02;

export function percentile(sorted: readonly number[], q: number): number {
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(q * sorted.length)))];
}

export type RecallInput = {
  /** Confirmed owner rows (matcher total). */
  confirmed: number;
  /** Likely owner rows and the share of them the reviewers call the same. */
  likely: number;
  likelySame: number;
  likelySampled: number;
  /** Pairs Owed did not confirm or mark likely, by group. */
  strata: readonly Stratum[];
  /** Share of Owed's own Confirmed rows that the wide search also finds. */
  searchCoverage: number;
  draws: number;
  seed: number;
};

export type RecallResult = {
  /** Sum of population x observed share over the groups (no prior). */
  pointMissedPairs: number;
  pointRecallConfirmed: number;
  /** Interval = Jeffreys for the low end (3 groups with 0 hits still add prior weight) and low-prior for the high end. */
  missedPairs: Interval;
  recallConfirmed: Interval;
  recallSurfaced: Interval;
  recallConfirmedSearchCorrected: Interval;
};

function interval(values: number[]): Interval {
  const sorted = [...values].sort((a, b) => a - b);
  return { low: percentile(sorted, 0.025), mid: percentile(sorted, 0.5), high: percentile(sorted, 0.975) };
}

function run(input: RecallInput, prior: number) {
  const random = seededRandom(input.seed);
  const missed: number[] = [];
  const confirmedRecall: number[] = [];
  const surfacedRecall: number[] = [];
  const corrected: number[] = [];
  for (let i = 0; i < input.draws; i++) {
    let miss = 0;
    for (const s of input.strata) miss += s.population * betaDraw(s.same, s.sampled, prior, random);
    const likelyTrue = input.likely * betaDraw(input.likelySame, input.likelySampled, prior, random);
    const found = input.confirmed + likelyTrue + miss;
    missed.push(miss);
    confirmedRecall.push(input.confirmed / found);
    surfacedRecall.push((input.confirmed + likelyTrue) / found);
    corrected.push(input.confirmed / (found / input.searchCoverage));
  }
  return { missed, confirmedRecall, surfacedRecall, corrected };
}

/**
 * Monte Carlo over the sampling uncertainty only. missed = sum over groups of population * share;
 * recallConfirmed = confirmed / (confirmed + likelyTrue + missed). "SearchCorrected" also divides the
 * total by the share of Confirmed rows the wide search can see (true matches it cannot see are unknown).
 * The 95% interval takes its low end from Jeffreys draws and its high end from low-prior draws.
 */
export function simulateRecall(input: RecallInput): RecallResult {
  const wide = run(input, JEFFREYS);
  const tight = run(input, LOW_PRIOR);
  const both = (pick: (r: ReturnType<typeof run>) => number[]): Interval => {
    const a = interval(pick(wide));
    const b = interval(pick(tight));
    return { low: Math.min(a.low, b.low), mid: b.mid, high: Math.max(a.high, b.high) };
  };
  const pointMissed = input.strata.reduce((sum, s) => sum + (s.population * s.same) / s.sampled, 0);
  const likelyTrue = (input.likely * input.likelySame) / input.likelySampled;
  return {
    pointMissedPairs: pointMissed,
    pointRecallConfirmed: input.confirmed / (input.confirmed + likelyTrue + pointMissed),
    missedPairs: both((r) => r.missed),
    recallConfirmed: both((r) => r.confirmedRecall),
    recallSurfaced: both((r) => r.surfacedRecall),
    recallConfirmedSearchCorrected: both((r) => r.corrected),
  };
}

export const share = (x: number, n: number) => ({ x, n, rate: n === 0 ? null : x / n, wilson: wilson(x, n) });
