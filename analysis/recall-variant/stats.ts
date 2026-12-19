// Pure helpers for the looser-variant study. No I/O here, so they can be tested.
import { wilson } from "../../bench/tally";

export type Answer = "same" | "different" | "cant_tell";
export type Range = { low: number; high: number };

/** Strict truth rule: a pair is a real match only when BOTH blind reviewers said "same". */
export const bothSame = (a: Answer, b: Answer): boolean => a === "same" && b === "same";

export type VariantInput = {
  /** Every pair the variant adds (one row per State property, unpaid only), with its cash. */
  population: { count: number; cash: number };
  /** The blind sample drawn from that population, with both answers and the cash of each sampled property. */
  sample: { a: Answer; b: Answer; cash: number | null }[];
};

export type VariantResult = {
  sampled: number; bothSame: number; eitherSame: number; bothDifferent: number; agreed: number;
  precision: number; precisionRange: Range;
  extraMatches: number; extraMatchesRange: Range;
  extraDollars: number; extraDollarsRange: Range;
  sampleDollarShare: number;
};

/**
 * Precision = both-said-same / sampled (can't tell counts as NOT a match: careful).
 * Extra matches and dollars = the variant's whole population scaled by precision, with the Wilson 95% range.
 * sampleDollarShare = cash of both-same pairs / cash of all sampled pairs (a check: dollars can behave unlike counts).
 */
export function scoreVariant({ population, sample }: VariantInput): VariantResult {
  if (sample.length === 0) throw new Error("Empty sample.");
  const same = sample.filter((p) => bothSame(p.a, p.b));
  const precision = same.length / sample.length;
  const range = wilson(same.length, sample.length);
  if (!range) throw new Error("No Wilson range.");
  const sampleCash = sample.reduce((n, p) => n + (p.cash ?? 0), 0);
  const sameCash = same.reduce((n, p) => n + (p.cash ?? 0), 0);
  const round2 = (x: number) => Math.round(x * 100) / 100;
  return {
    sampled: sample.length,
    bothSame: same.length,
    eitherSame: sample.filter((p) => p.a === "same" || p.b === "same").length,
    bothDifferent: sample.filter((p) => p.a === "different" && p.b === "different").length,
    agreed: sample.filter((p) => p.a === p.b).length,
    precision,
    precisionRange: range,
    extraMatches: Math.round(population.count * precision),
    extraMatchesRange: { low: Math.round(population.count * range.low), high: Math.round(population.count * range.high) },
    extraDollars: round2(population.cash * precision),
    extraDollarsRange: { low: round2(population.cash * range.low), high: round2(population.cash * range.high) },
    sampleDollarShare: sampleCash > 0 ? sameCash / sampleCash : 0,
  };
}

/**
 * Dollar-weighted estimate: population cash × (cash of both-same sampled pairs / cash of all sampled pairs),
 * with a seeded bootstrap 95% range over the sampled pairs. Missing amounts count as $0.
 */
export function dollarRatioEstimate(
  populationCash: number,
  sample: readonly { a: Answer; b: Answer; cash: number | null }[],
  random: () => number,
  draws = 5000,
): { point: number; range: Range } {
  if (sample.length === 0) throw new Error("Empty sample.");
  const ratio = (rows: readonly { a: Answer; b: Answer; cash: number | null }[]) => {
    const total = rows.reduce((n, p) => n + (p.cash ?? 0), 0);
    const same = rows.reduce((n, p) => n + (bothSame(p.a, p.b) ? p.cash ?? 0 : 0), 0);
    return total > 0 ? same / total : 0;
  };
  const shares: number[] = [];
  for (let d = 0; d < draws; d++) {
    const resample = Array.from({ length: sample.length }, () => sample[Math.floor(random() * sample.length)]);
    shares.push(ratio(resample));
  }
  shares.sort((x, y) => x - y);
  const round2 = (x: number) => Math.round(x * 100) / 100;
  return {
    point: round2(populationCash * ratio(sample)),
    range: { low: round2(populationCash * shares[Math.floor(draws * 0.025)]), high: round2(populationCash * shares[Math.ceil(draws * 0.975) - 1]) },
  };
}
