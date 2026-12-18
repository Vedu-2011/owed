// insights.json contract for /insights "Where nonprofit money gets lost" (Global FinTech, gf-plan.md).
// gf1 owns this file; gf2's pipeline writes the data. Ask on BOARD before changing a field.
import { z } from "zod";
import { isoDate } from "@/lib/schema";

const count = z.number().int().min(0);
const money = z.number().min(0);
const nonEmpty = z.string().trim().min(1);

// Round 2 (Dec 17): "health_plan" and "payments" added. Old files without them still parse.
export const HOLDER_KINDS = [
  "bank", "insurance", "health_plan", "payroll_vendor", "payments", "government", "other",
] as const;
export const SIZE_BUCKETS = ["<100", "100-499", "500-1999", "2000-9999", "10000-49999", "50000+"] as const;
export type HolderKind = (typeof HOLDER_KINDS)[number];
export type SizeBucket = (typeof SIZE_BUCKETS)[number];

const Slice = z.object({ properties: count, groups: count, cash: money });

export const InsightsSchema = z.object({
  fileDate: isoDate,
  irsDate: isoDate,
  generatedAt: isoDate,
  basis: z.literal("confirmed"),
  totals: z.object({ groups: count, properties: count, cash: money }),
  byPropertyType: z.array(Slice.extend({ code: nonEmpty, label: nonEmpty, labelEs: nonEmpty })),
  byHolderKind: z.array(Slice.extend({ kind: z.enum(HOLDER_KINDS) })),
  /** Max 15. Names come from the State file only. */
  topHolders: z.array(Slice.extend({ name: nonEmpty, kind: z.string() })).max(15),
  bySize: z.array(z.object({ bucket: z.enum(SIZE_BUCKETS), groups: count, cash: money })),
  /** maxFeesAvoided = capPct% of totals.cash, computed by code. */
  finderFee: z.object({ capPct: z.number().min(0).max(100), maxFeesAvoided: money }),
  /** Round 2, OPTIONAL: per-group spread so the page can show median vs mean honestly. */
  stats: z
    .object({
      medianGroupCash: money,
      meanGroupCash: money,
      groupsUnder500: count,
      /** Biggest single property's share of totals.cash, 0–1. */
      topPropertyShare: z.number().min(0).max(1),
      topPropertyTypeLabel: nonEmpty,
    })
    .optional(),
  newSince: z
    .object({ prevFileDate: isoDate, newProperties: count, newGroups: count, newCash: money })
    .nullable(),
});
export type Insights = z.infer<typeof InsightsSchema>;

const cents = (n: number) => Math.round(n * 100);
const sumCents = (xs: { cash: number }[]) => xs.reduce((s, x) => s + cents(x.cash), 0);
const sumOf = <T,>(xs: T[], f: (x: T) => number) => xs.reduce((s, x) => s + f(x), 0);

/**
 * Every way the parts fail to add up to the totals (empty = all good). Groups are only summed for size buckets,
 * because one group can have money of several types / from several holders.
 */
export function insightsSumProblems(d: Insights): string[] {
  const out: string[] = [];
  const total = cents(d.totals.cash);
  const check = (name: string, got: number, want: number) => {
    if (got !== want) out.push(`${name}: ${got} ≠ ${want}`);
  };
  check("byPropertyType cash (cents)", sumCents(d.byPropertyType), total);
  check("byPropertyType properties", sumOf(d.byPropertyType, (x) => x.properties), d.totals.properties);
  check("byHolderKind cash (cents)", sumCents(d.byHolderKind), total);
  check("byHolderKind properties", sumOf(d.byHolderKind, (x) => x.properties), d.totals.properties);
  check("bySize cash (cents)", sumCents(d.bySize), total);
  check("bySize groups", sumOf(d.bySize, (x) => x.groups), d.totals.groups);
  check("finderFee (cents)", cents(d.finderFee.maxFeesAvoided), Math.round((total * d.finderFee.capPct) / 100));
  if (d.stats) {
    const under500 = sumOf(d.bySize.filter((x) => x.bucket === "<100" || x.bucket === "100-499"), (x) => x.groups);
    check("stats.groupsUnder500", d.stats.groupsUnder500, under500);
    if (d.totals.groups > 0) {
      check("stats.meanGroupCash (cents)", cents(d.stats.meanGroupCash), Math.round(total / d.totals.groups));
    }
  }
  if (new Set(d.byHolderKind.map((x) => x.kind)).size !== d.byHolderKind.length) out.push("byHolderKind: repeated kind");
  if (new Set(d.bySize.map((x) => x.bucket)).size !== d.bySize.length) out.push("bySize: repeated bucket");
  return out;
}
