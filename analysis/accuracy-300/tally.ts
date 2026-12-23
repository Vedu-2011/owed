// Pure scoring for accuracy-300. No file access, so it is easy to test.
import { wilson } from "../../bench/tally";
import { BANDS } from "./bands";
import type { Band } from "./bands";

export const ANSWERS = ["same", "different", "cant_tell"] as const;
export type Answer = (typeof ANSWERS)[number];

/** One row of labels.json: every reviewer answer for a pair plus what the report needs (no score reaches a reviewer). */
export interface LabelRow {
  id: string;
  fresh: boolean;
  band: Band;
  rows: number;
  dollars: number;
  a: Answer;
  b: Answer;
  c: Answer | null;
}

/** Reviewer 2's neutral re-run on A151–A300 (sensitivity) and its tie-break, if one was needed. */
export interface NeutralLabels {
  b: Answer;
  c: Answer | null;
}

/**
 * The same row with reviewer 2 swapped for its neutral re-run, where one exists. The tie-break is the neutral one when the
 * re-run disagrees with reviewer 1 in a new way, else the original one.
 */
export function withNeutral<R extends LabelRow & { neutral?: NeutralLabels }>(row: R): LabelRow {
  if (!row.neutral) return row;
  const b = row.neutral.b;
  const c = row.a === b ? null : row.neutral.c ?? (row.a !== row.b && row.b === b ? row.c : null);
  return { ...row, b, c };
}

/** Main rule: A and B agree → that; else the tie-break C. Strict rule: any A/B disagreement → cant_tell. */
export function finalAnswer(row: Pick<LabelRow, "a" | "b" | "c">, rule: "main" | "strict"): Answer {
  if (row.a === row.b) return row.a;
  if (rule === "strict") return "cant_tell";
  if (row.c === null) throw new Error("A disagreement has no tie-break label.");
  return row.c;
}

export interface Precision {
  pairs: number;
  same: number;
  different: number;
  cantTell: number;
  /** can't tell left out: same / (same + different) */
  excluded: { value: number | null; low: number | null; high: number | null };
  /** can't tell counted as wrong: same / all */
  asWrong: { value: number | null; low: number | null; high: number | null };
}

const round = (x: number) => Math.round(x * 10000) / 10000;
function ratio(successes: number, total: number) {
  const interval = wilson(successes, total);
  return interval
    ? { value: round(successes / total), low: round(interval.low), high: round(interval.high) }
    : { value: null, low: null, high: null };
}

export function precision(answers: readonly Answer[]): Precision {
  const same = answers.filter((a) => a === "same").length;
  const different = answers.filter((a) => a === "different").length;
  const cantTell = answers.length - same - different;
  return {
    pairs: answers.length, same, different, cantTell,
    excluded: ratio(same, same + different),
    asWrong: ratio(same, answers.length),
  };
}

/** Share of a weight (rows or dollars) on pairs judged "same"; can't tell counted as wrong. Point value only. */
export function weightedShare(rows: readonly LabelRow[], weight: (r: LabelRow) => number, rule: "main" | "strict"): number {
  const total = rows.reduce((s, r) => s + weight(r), 0);
  const same = rows.filter((r) => finalAnswer(r, rule) === "same").reduce((s, r) => s + weight(r), 0);
  return total > 0 ? round(same / total) : 0;
}

export function agreement(rows: readonly LabelRow[]) {
  const agree = rows.filter((r) => r.a === r.b).length;
  return { agree, of: rows.length, ...ratio(agree, rows.length) };
}

export function scoreAll(rows: readonly LabelRow[]) {
  const by = (rule: "main" | "strict", subset: readonly LabelRow[]) => precision(subset.map((r) => finalAnswer(r, rule)));
  const groups = {
    all: rows,
    fresh: rows.filter((r) => r.fresh),
    rechecked: rows.filter((r) => !r.fresh),
  };
  return {
    pairs: rows.length,
    agreementAB: agreement(rows),
    main: Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, by("main", v)])),
    strict: Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, by("strict", v)])),
    byBand: BANDS.map((band) => {
      const subset = rows.filter((r) => r.band === band);
      return { band, ...by("main", subset), dollars: Math.round(subset.reduce((s, r) => s + r.dollars, 0) * 100) / 100 };
    }),
    weighted: {
      rowsShareSame: weightedShare(rows, (r) => r.rows, "main"),
      dollarsShareSame: weightedShare(rows, (r) => r.dollars, "main"),
      rows: rows.reduce((s, r) => s + r.rows, 0),
      dollars: Math.round(rows.reduce((s, r) => s + r.dollars, 0) * 100) / 100,
    },
  };
}
