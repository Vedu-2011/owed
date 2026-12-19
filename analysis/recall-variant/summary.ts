// Copies the recall-variant study's AGGREGATES from the private scratch folder into the repo, so the
// consolidated analysis/REPORT.md can be checked against a file (tests/analysis/report-numbers.test.ts).
// No names, no single amounts: the largest property is kept only as a rounded share, as the report does.
//   OUT_DIR=<gf6 scratch>  npx tsx analysis/recall-variant/summary.ts   → analysis/recall-variant/results.json
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { duckRows, sqlText } from "../../scripts/match/duck";
import type { Answer } from "./stats";
import type { VKeyRow } from "./draw";

type Range = { low: number; high: number };
type Scored = {
  pairs: number; agreement: number;
  confirmedControls: { pairs: number; bothWant: number };
  unrelatedControls: { pairs: number; bothWant: number };
  variants: Record<string, {
    population: { count: number; cash: number; top1: number };
    sampled: number; bothSame: number; bothDifferent: number; precision: number; precisionRange: Range;
    extraMatches: number; extraMatchesRange: Range; extraDollars: number; extraDollarsRange: Range; sampleDollarShare: number;
  }>;
};
type Dollars = Record<string, { point: number; range: Range; sampledMissingAmount: number }>;

const ROUND_TO = 100_000; // coarse on purpose: with the exact V1 total next to it, a finer rounding lets the largest property be worked out
const cents = (n: number) => Math.round(n * 100) / 100;
const roundTo = (n: number) => Math.round(n / ROUND_TO) * ROUND_TO;

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(file, "utf8")) as T;
}

function labels(outDir: string, dir: string, batches: readonly string[]): Record<string, Answer> {
  return Object.assign({}, ...batches.map((n) => readJson(join(outDir, dir, n.replace("to-label", "labels")))));
}

async function query<Row>(sql: string): Promise<Row[]> {
  const rows: Row[] = [];
  for await (const row of duckRows<Row>(sql)) rows.push(row);
  return rows;
}

async function main() {
  const outDir = process.env.OUT_DIR;
  if (!outDir) throw new Error("Set OUT_DIR.");
  const root = process.cwd();
  const scored = readJson<Scored>(join(outDir, "scored.json"));
  const dollars = readJson<Dollars>(join(outDir, "dollars.json"));
  const key = readJson<{ batches: string[]; pairs: VKeyRow[] }>(join(outDir, "key.json"));
  const headline = readJson<{ totals: { cash: number; properties: number } }>(join(root, "public-data/live/research/holders.json")).totals;
  const a = labels(outDir, "blind-a", key.batches);
  const b = labels(outDir, "blind-b", key.batches);
  const pairs = sqlText(join(outDir, "variant_pairs.parquet"));

  const orgs = new Map((await query<{ variant: string; orgs: number }>(
    `select variant, count(distinct ein)::int orgs from ${pairs} where claimState <> 'paid' group by 1`)).map((r) => [r.variant, r.orgs]));
  const overlaps = await query<{ a: string; b: string; properties: number; cash: number }>(
    `with p as (select distinct variant, pid, amount from ${pairs} where claimState <> 'paid')
     select x.variant a, y.variant b, count(*)::int properties, sum(coalesce(x.amount, 0))::double cash
     from p x join p y on x.pid = y.pid and x.variant < y.variant group by 1, 2 order by 1, 2`);

  const variants: Record<string, unknown> = {};
  for (const [id, v] of Object.entries(scored.variants).sort()) {
    const sample = key.pairs.filter((r) => r.kind === "variant" && r.variant === id);
    const answers = { same: 0, different: 0, cant_tell: 0 } as Record<Answer, number>;
    for (const r of sample) if (a[r.id] === b[r.id]) answers[a[r.id]] += 1;
    const sampledCash = cents(sample.reduce((sum, r) => sum + (r.pair.amount ?? 0), 0));
    variants[id] = {
      population: { properties: v.population.count, orgs: orgs.get(id), cash: v.population.cash, largestPropertyShare: Math.round((v.population.top1 / v.population.cash) * 10) / 10 },
      sampled: v.sampled, sampledCash, sampledMissingAmount: dollars[id].sampledMissingAmount, answersBothAgreed: answers,
      bothSame: v.bothSame, precision: v.precision, precisionRange: v.precisionRange,
      extraProperties: v.extraMatches, extraPropertiesRange: v.extraMatchesRange,
      extraDollarsCountBased: v.extraDollars, extraDollarsCountBasedRange: v.extraDollarsRange,
      sampleDollarShare: v.sampleDollarShare,
      extraDollarsDollarWeighted: dollars[id].point, extraDollarsDollarWeightedRange: dollars[id].range,
    };
  }

  const v1 = scored.variants.V1_same_city_zip_differs;
  const v2 = dollars.V2_more_short_forms;
  const v3 = dollars.V3_sort_name;
  const v1v2 = { point: cents(v1.extraDollars + v2.point), low: cents(v1.extraDollarsRange.low + v2.range.low), high: cents(v1.extraDollarsRange.high + v2.range.high) };
  const v1v2v3 = { point: cents(v1v2.point + v3.point), low: cents(v1v2.low + v3.range.low), high: cents(v1v2.high + v3.range.high) };
  const v1WithoutLargest = v1.extraDollars - v1.population.top1;
  const out = {
    title: "How much is Owed missing? Three looser matching rules, blind-checked (aggregates only)",
    generatedBy: "OUT_DIR=<gf6 scratch> npx tsx analysis/recall-variant/summary.ts",
    sources: { scored: "scratch scored.json (one-time scoring, Dec 18, 2026)", dollars: "scratch dollars.json (bootstrap seed 20261283)" },
    stateFileDate: "2026-12-16",
    irsFileDate: "2026-12-07",
    headline: { properties: headline.properties, cash: headline.cash },
    reviewers: { pairs: scored.pairs, agreement: scored.agreement, confirmedControls: scored.confirmedControls, unrelatedControls: scored.unrelatedControls },
    variants,
    overlaps,
    combined: {
      v1v2: { ...v1v2, shareOfHeadline: v1v2.point / headline.cash, shareLow: v1v2.low / headline.cash, shareHigh: v1v2.high / headline.cash },
      v1v2v3: { ...v1v2v3, shareOfHeadline: v1v2v3.point / headline.cash },
    },
    stress: {
      note: "If the single largest V1 property (not in the blind sample) were wrong. Rounded to the nearest $100,000 (and the share to whole percent; the largest-property share to one decimal) so the property's amount cannot be worked back out from the exact V1 total.",
      v1WithoutLargestRounded: roundTo(v1WithoutLargest),
      v1v2WithoutLargestRounded: roundTo(v1WithoutLargest + v2.point),
      v1v2WithoutLargestShare: Math.round(((v1WithoutLargest + v2.point) / headline.cash) * 100) / 100,
      v1UnsampledCash: cents(v1.population.cash - (variants.V1_same_city_zip_differs as { sampledCash: number }).sampledCash),
    },
  };
  writeFileSync(join(root, "analysis/recall-variant/results.json"), JSON.stringify(out, null, 1) + "\n");
  console.log("wrote analysis/recall-variant/results.json");
}

main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exit(1); });
