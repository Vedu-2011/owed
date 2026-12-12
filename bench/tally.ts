// Pure bench math: no files, no network, no names. Everything here works on counts and cents.
import type { Tier } from "../lib/schema";
import type { Candidate, ReasonCode } from "../engine";

export type Answer = "same" | "different" | "cant_tell";
export type Split = "dev" | "frozen";
/** The two hold-back rules the planner asked about. Relaxing one is a PROPOSAL only; the engine never changes. */
export type RelaxableRule = "street_conflict" | "zip_conflict";

export interface BenchRow {
  id: string;
  split: Split;
  band: number;
  answer: Answer;
  /** Needed once per property when adding up money. Never printed. */
  propertyId: string;
  /** The engine's best candidate for this one pair (null = the engine found no candidate for it). */
  best: Candidate | null;
  /** The tier the engine gives this pair as it is today. */
  tier: Tier;
  /** Reported cash in cents; 0 when the property has no readable amount or already has a paid claim. */
  cents: number;
}

/**
 * The tier for ONE pair if the listed reasons were not held against it.
 * This repeats the last lines of engine/decide.ts for a single candidate (no rival, so no "ambiguous").
 * tests/bench/tally.test.ts proves that with nothing ignored it gives the same tier as the engine.
 */
export function tierIgnoring(best: Candidate | null, ignore: readonly ReasonCode[] = []): Tier {
  if (!best) return "cant_tell";
  const blockers = best.reasonCodes.filter((code) => !ignore.includes(code));
  if (blockers.length > 0) return "cant_tell";
  if (best.sameCity && best.anchor && (best.exactName || best.verifiedTradeName)) return "confirmed";
  if (best.nameScore >= 80 && best.sameCity && best.sharedInformativeTokens.length > 0) return "likely";
  return "cant_tell";
}

/** 95% Wilson interval for a share. Honest about small samples. */
export function wilson(successes: number, total: number): { low: number; high: number } | null {
  if (total <= 0) return null;
  const z = 1.96;
  const p = successes / total;
  const denominator = 1 + (z * z) / total;
  const centre = (p + (z * z) / (2 * total)) / denominator;
  const margin = (z * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total))) / denominator;
  return { low: Math.max(0, centre - margin), high: Math.min(1, centre + margin) };
}

export interface TierTally {
  pairs: number;
  same: number;
  different: number;
  /** Pairs the person labelled "can't tell". They are left out of precision. */
  unsure: number;
  /** same / (same + different); null when nobody answered same or different. */
  precision: number | null;
  interval: { low: number; high: number } | null;
}

function emptyCounts() {
  return { pairs: 0, same: 0, different: 0, unsure: 0 };
}

function finish(counts: ReturnType<typeof emptyCounts>): TierTally {
  const decided = counts.same + counts.different;
  return {
    ...counts,
    precision: decided > 0 ? counts.same / decided : null,
    interval: wilson(counts.same, decided),
  };
}

function bump(counts: ReturnType<typeof emptyCounts>, answer: Answer) {
  counts.pairs += 1;
  if (answer === "same") counts.same += 1;
  else if (answer === "different") counts.different += 1;
  else counts.unsure += 1;
}

/** Cents for each property counted ONCE (a property that shows up in two pairs is not added twice). */
export function centsOncePerProperty(rows: readonly Pick<BenchRow, "propertyId" | "cents">[]): number {
  const seen = new Set<string>();
  let total = 0;
  for (const row of rows) {
    if (seen.has(row.propertyId)) continue;
    seen.add(row.propertyId);
    total += row.cents;
  }
  return total;
}

export interface Tally {
  answered: number;
  noCandidate: number;
  tiers: Record<Tier, TierTally>;
  /** Pairs a person called "same" in total, and how many of them the engine put in each tier. */
  sameTotal: number;
  sameByTier: Record<Tier, number>;
  /** sameInCantTell / sameTotal; null when nobody said "same". */
  sameInCantTellShare: number | null;
  confirmedCents: number;
  byBand: { band: number; pairs: number; same: number; confirmed: number; likely: number }[];
}

export function tally(rows: readonly BenchRow[], tierOf: (row: BenchRow) => Tier = (row) => row.tier): Tally {
  const counts = { confirmed: emptyCounts(), likely: emptyCounts(), cant_tell: emptyCounts() };
  const sameByTier: Record<Tier, number> = { confirmed: 0, likely: 0, cant_tell: 0 };
  const bands = new Map<number, { band: number; pairs: number; same: number; confirmed: number; likely: number }>();
  const confirmedRows: BenchRow[] = [];
  let sameTotal = 0;
  for (const row of rows) {
    const tier = tierOf(row);
    bump(counts[tier], row.answer);
    if (tier === "confirmed") confirmedRows.push(row);
    const band = bands.get(row.band) ?? { band: row.band, pairs: 0, same: 0, confirmed: 0, likely: 0 };
    band.pairs += 1;
    if (row.answer === "same") {
      sameTotal += 1;
      sameByTier[tier] += 1;
      band.same += 1;
    }
    if (tier === "confirmed") band.confirmed += 1;
    if (tier === "likely") band.likely += 1;
    bands.set(row.band, band);
  }
  return {
    answered: rows.length,
    noCandidate: rows.filter((row) => row.best === null).length,
    tiers: { confirmed: finish(counts.confirmed), likely: finish(counts.likely), cant_tell: finish(counts.cant_tell) },
    sameTotal,
    sameByTier,
    sameInCantTellShare: sameTotal > 0 ? sameByTier.cant_tell / sameTotal : null,
    confirmedCents: centsOncePerProperty(confirmedRows),
    byBand: [...bands.values()].sort((a, b) => a.band - b.band),
  };
}

export interface Shift {
  rule: RelaxableRule;
  /** Dev pairs that have this reason at all. */
  hit: number;
  /** Pairs whose tier would change if ONLY this rule were relaxed. */
  moved: { toConfirmed: TierTally; toLikely: TierTally };
  before: Tally;
  after: Tally;
  /** Cents added to Confirmed, split by what the person said. */
  addedCents: { same: number; different: number; unsure: number };
}

export function whatIf(rows: readonly BenchRow[], rules: readonly RelaxableRule[]): Shift {
  const ignore = rules;
  const afterTier = (row: BenchRow) => tierIgnoring(row.best, ignore);
  const hit = rows.filter((row) => row.best?.reasonCodes.some((code) => rules.includes(code as RelaxableRule))).length;
  const toConfirmed = emptyCounts();
  const toLikely = emptyCounts();
  const added = { same: [] as BenchRow[], different: [] as BenchRow[], unsure: [] as BenchRow[] };
  for (const row of rows) {
    const next = afterTier(row);
    if (next === row.tier) continue;
    if (next === "confirmed") {
      bump(toConfirmed, row.answer);
      added[row.answer === "cant_tell" ? "unsure" : row.answer].push(row);
    } else if (next === "likely") bump(toLikely, row.answer);
  }
  return {
    rule: rules[0],
    hit,
    moved: { toConfirmed: finish(toConfirmed), toLikely: finish(toLikely) },
    before: tally(rows),
    after: tally(rows, afterTier),
    addedCents: {
      same: centsOncePerProperty(added.same),
      different: centsOncePerProperty(added.different),
      unsure: centsOncePerProperty(added.unsure),
    },
  };
}

export function formatPercent(value: number | null): string {
  return value === null ? "n/a" : `${(value * 100).toFixed(1)}%`;
}

export function formatInterval(interval: { low: number; high: number } | null): string {
  return interval ? `(95% range ${formatPercent(interval.low)}–${formatPercent(interval.high)})` : "";
}

export function formatCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}$${Math.trunc(abs / 100).toLocaleString("en-US")}.${String(abs % 100).padStart(2, "0")}`;
}

/** Reads "123.45" (a DuckDB decimal printed as text) into cents without floating point. */
export function parseCents(value: string | null | undefined): number {
  if (value === null || value === undefined || value === "") return 0;
  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) throw new Error("Unexpected amount shape.");
  const cents = Number(match[2]) * 100 + Number((match[3] ?? "").padEnd(2, "0") || 0);
  if (!Number.isSafeInteger(cents)) throw new Error("Amount too large.");
  return match[1] ? -cents : cents;
}

function tierLine(label: string, t: TierTally, missed = false): string {
  const counts = `  ${label.padEnd(10)} ${String(t.pairs).padStart(4)} pairs · said same ${t.same} · different ${t.different} · can't tell ${t.unsure}`;
  // In Can't tell, "same" means a real match we are not showing, so the useful number is that share, not "precision".
  return missed
    ? `${counts} · share said same ${formatPercent(t.precision)}`
    : `${counts} · precision ${formatPercent(t.precision)} ${formatInterval(t.interval)}`.trimEnd();
}

export function renderTally(title: string, t: Tally): string[] {
  return [
    title,
    tierLine("Confirmed", t.tiers.confirmed),
    tierLine("Likely", t.tiers.likely),
    tierLine("Can't tell", t.tiers.cant_tell, true),
    `  "Same" pairs: ${t.sameTotal} · in Confirmed ${t.sameByTier.confirmed} · in Likely ${t.sameByTier.likely}`
      + ` · in Can't tell ${t.sameByTier.cant_tell} (${formatPercent(t.sameInCantTellShare)})`,
    `  Confirmed money in this sample (each property once): ${formatCents(t.confirmedCents)}`,
    ...(t.noCandidate ? [`  Pairs the engine could not score on their own: ${t.noCandidate} (counted as Can't tell)`] : []),
    `  By name-score band (0 = lowest): ${t.byBand
      .map((b) => `${b.band}: ${b.pairs} pairs/${b.same} same/${b.confirmed} Conf/${b.likely} Likely`).join(" · ")}`,
  ];
}
