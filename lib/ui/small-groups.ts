// Numbers for the "most groups are owed a small amount" story: the median line, the amount buckets, a handful of
// real small-group cards, the claim-started total and the "most records" list. Pure functions, money in whole cents.
import type { OrgResult } from "@/lib/schema";
import { groupRows, kindGroupOf, kindTotals, type GroupRow, type KindGroup } from "@/lib/ui/home-data";
import { tierTotal } from "@/lib/ui/money";

const toCents = (dollars: number) => Math.round(dollars * 100);

/** Confirmed cash per group (groups with $0 left out), smallest first, in cents. */
function confirmedCents(results: readonly OrgResult[]): number[] {
  return groupRows(results).map((g) => toCents(g.dollars)).filter((c) => c > 0).sort((a, b) => a - b);
}

/**
 * The smallest whole-dollar amount D where at least half the groups are owed LESS than D, so the sentence
 * "Half of these groups are owed less than $D" is always true. Null with no money.
 */
export function halfBelow(results: readonly OrgResult[]): number | null {
  const cents = confirmedCents(results);
  if (cents.length === 0) return null;
  const middle = cents[Math.ceil(cents.length / 2) - 1];
  return Math.floor(middle / 100) + 1;
}

/** Bucket edges in dollars. Each bucket holds amounts from its low edge up to (not including) the next edge. */
export const BUCKET_EDGES = [0, 500, 2_000, 10_000, 50_000] as const;

export interface AmountBucket { low: number; high: number | null; orgCount: number; dollars: number }

/** How many groups are owed an amount in each bucket, and how much that bucket adds up to. Every bucket is listed. */
export function amountBuckets(results: readonly OrgResult[]): AmountBucket[] {
  const buckets = BUCKET_EDGES.map((low, i) => ({ low, high: BUCKET_EDGES[i + 1] ?? null, orgCount: 0, cents: 0 }));
  for (const c of confirmedCents(results)) {
    const i = BUCKET_EDGES.findLastIndex((edge) => c >= edge * 100);
    buckets[i] = { ...buckets[i], orgCount: buckets[i].orgCount + 1, cents: buckets[i].cents + c };
  }
  return buckets.map(({ cents, ...b }) => ({ ...b, dollars: cents / 100 }));
}

export interface BucketSummary {
  /** Groups owed less than `edge` dollars, out of `of` groups. */
  below: number; of: number; edge: number;
  /** The top bucket: its group count, low edge, and its whole-number share of all the dollars. */
  top: { orgCount: number; low: number; percent: number };
}

/** The two sentences around the bucket chart. `edgeIndex` picks the edge for "N of M groups are owed less than $X". */
export function bucketSummary(buckets: readonly AmountBucket[], edgeIndex = 2): BucketSummary | null {
  const of = buckets.reduce((s, b) => s + b.orgCount, 0);
  const edgeBucket = buckets[edgeIndex];
  const last = buckets[buckets.length - 1];
  if (of === 0 || !edgeBucket || !last) return null;
  const allCents = buckets.reduce((s, b) => s + toCents(b.dollars), 0);
  return {
    below: buckets.slice(0, edgeIndex).reduce((s, b) => s + b.orgCount, 0),
    of,
    edge: edgeBucket.low,
    top: { orgCount: last.orgCount, low: last.low, percent: allCents > 0 ? Math.round((toCents(last.dollars) / allCents) * 100) : 0 },
  };
}

/** How many groups are owed less than `dollars` (Confirmed cash), and how many have any Confirmed cash at all. */
export function groupsBelow(results: readonly OrgResult[], dollars: number): { below: number; of: number } {
  const cents = confirmedCents(results);
  return { below: cents.filter((c) => c < dollars * 100).length, of: cents.length };
}

/**
 * Real small groups to show as cards: the ones nearest the middle amount, picked so the kinds and towns are
 * mixed (a new kind first, then a new town, then anything). Biggest first in the result. At most `n`.
 */
export function smallGroupPicks(results: readonly OrgResult[], n = 6): GroupRow[] {
  const rows = groupRows(results).filter((g) => toCents(g.dollars) > 0);
  if (rows.length === 0) return [];
  const sorted = [...rows].sort((a, b) => toCents(a.dollars) - toCents(b.dollars) || a.ein.localeCompare(b.ein));
  const middle = toCents(sorted[Math.ceil(sorted.length / 2) - 1].dollars);
  const byCloseness = [...sorted].sort((a, b) =>
    Math.abs(toCents(a.dollars) - middle) - Math.abs(toCents(b.dollars) - middle) || a.ein.localeCompare(b.ein));
  const town = (g: GroupRow) => g.city.trim().toLowerCase();
  const picked: GroupRow[] = [];
  const rules: ((g: GroupRow) => boolean)[] = [
    (g) => !picked.some((p) => kindGroupOf(p.kind) === kindGroupOf(g.kind)) && !picked.some((p) => town(p) === town(g)),
    (g) => !picked.some((p) => town(p) === town(g)),
    () => true,
  ];
  for (const rule of rules) {
    for (const g of byCloseness) {
      if (picked.length >= n) break;
      if (!picked.includes(g) && rule(g)) picked.push(g);
    }
  }
  return picked.sort((a, b) => toCents(b.dollars) - toCents(a.dollars) || a.ein.localeCompare(b.ein));
}

/** The "small groups first" line on the home: Confirmed cash under this many dollars. */
export const SMALL_FIRST_UNDER = 2_000;

/** Kinds shown first in the "small groups first" row: the community groups Owed is about. */
export const SMALL_FIRST_KINDS: readonly KindGroup[] = ["schools", "food", "youth", "faith"];

/** Groups whose Confirmed cash shows as less than `under` dollars (same cut as the bucket chart and the "small first" row). */
export function owedUnder(results: readonly OrgResult[], under: number = SMALL_FIRST_UNDER): OrgResult[] {
  return results.filter((r) => {
    const c = toCents(tierTotal(r, "confirmed"));
    // A card shows whole dollars, so a $1,999.60 group would read "$2,000" under "less than $2,000": cut at the rounded value.
    return c > 0 && c < under * 100 - 50;
  });
}

/**
 * A few small groups to show before the biggest ones: only groups with Confirmed cash under `under` dollars.
 * PTAs, food, youth and faith groups come first; other kinds only fill empty spots. Within each, picked the same
 * mixed way as smallGroupPicks (kinds and towns mixed, near the middle of those small amounts). Biggest first.
 */
export function smallFirstPicks(results: readonly OrgResult[], n = 3, under: number = SMALL_FIRST_UNDER): GroupRow[] {
  const small = owedUnder(results, under);
  const first = small.filter((r) => SMALL_FIRST_KINDS.includes(kindGroupOf(r.org.kind)));
  const rest = small.filter((r) => !SMALL_FIRST_KINDS.includes(kindGroupOf(r.org.kind)));
  const picks = smallGroupPicks(first, n);
  const fill = picks.length < n ? smallGroupPicks(rest, n - picks.length) : [];
  return [...picks, ...fill].sort((a, b) => toCents(b.dollars) - toCents(a.dollars) || a.ein.localeCompare(b.ein));
}

/** Confirmed cash (still held) where the State's record says someone has already started a claim. */
export function claimStarted(results: readonly OrgResult[]): { dollars: number; orgCount: number } {
  let cents = 0, orgCount = 0;
  for (const r of results) {
    const byId = new Map(r.properties.map((p) => [p.id, p]));
    const c = r.matches
      .filter((m) => m.tier === "confirmed")
      .map((m) => byId.get(m.propertyId))
      .filter((p) => p?.claimState === "pending")
      .reduce((s, p) => s + toCents(p?.amount ?? 0), 0);
    if (c > 0) { cents += c; orgCount += 1; }
  }
  return { dollars: cents / 100, orgCount };
}

/** The groups with the most Confirmed records (ties: more money first). Only groups with Confirmed cash. */
export function mostRecords(results: readonly OrgResult[], n = 10): GroupRow[] {
  return groupRows(results)
    .filter((g) => toCents(g.dollars) > 0)
    .sort((a, b) => b.confirmedProperties - a.confirmedProperties || toCents(b.dollars) - toCents(a.dollars) || a.name.localeCompare(b.name))
    .slice(0, n);
}

/** True when at least one Confirmed record has a date, so a "newest" sort would mean something. */
export function hasRecordDates(results: readonly OrgResult[]): boolean {
  return results.some((r) => {
    const sure = new Set(r.matches.filter((m) => m.tier === "confirmed").map((m) => m.propertyId));
    return r.properties.some((p) => sure.has(p.id) && p.reportedOn !== null);
  });
}

/** The groups whose newest Confirmed record has the latest date. Groups with no dated record are left out. */
export function newestRecords(results: readonly OrgResult[], n = 10): GroupRow[] {
  const newest = new Map<string, string>();
  for (const r of results) {
    const sure = new Set(r.matches.filter((m) => m.tier === "confirmed").map((m) => m.propertyId));
    const dates = r.properties.filter((p) => sure.has(p.id) && p.reportedOn).map((p) => (p.reportedOn ?? "").slice(0, 10)).sort();
    if (dates.length > 0) newest.set(r.org.ein, dates[dates.length - 1]);
  }
  return groupRows(results)
    .filter((g) => toCents(g.dollars) > 0 && newest.has(g.ein))
    .sort((a, b) => (newest.get(b.ein) ?? "").localeCompare(newest.get(a.ein) ?? "") || toCents(b.dollars) - toCents(a.dollars))
    .slice(0, n);
}

/** Kinds that have Confirmed money, biggest dollars first, without "other" (used to name a few kinds in the hero). */
export function namedKinds(results: readonly OrgResult[], n = 3): KindGroup[] {
  return [...kindTotals(results)]
    .filter((k) => k.orgCount > 0 && k.dollars > 0 && k.group !== "other")
    .sort((a, b) => toCents(b.dollars) - toCents(a.dollars) || b.orgCount - a.orgCount)
    .slice(0, n)
    .map((k) => k.group);
}

/** How many kinds with Confirmed money are not named in the hero line ("and N other kinds of groups"). */
export function otherKindCount(results: readonly OrgResult[], named: readonly KindGroup[]): number {
  return kindTotals(results).filter((k) => k.orgCount > 0 && k.dollars > 0 && !named.includes(k.group)).length;
}
