// Every number on the redesigned home page, added up by code from the published org files.
// Pure functions (no file reads) so each one has a unit test. Money is added in whole cents.
import type { OrgKind, OrgResult } from "@/lib/schema";
import { tierTotal } from "@/lib/ui/money";

const toCents = (dollars: number) => Math.round(dollars * 100);

export interface GroupRow {
  ein: string; name: string; altName: string | null; city: string; county: string | null; kind: OrgKind;
  /** Confirmed cash the State holds for this group (paid claims left out). */
  dollars: number;
  /** How many Confirmed properties it has (cash or not). */
  confirmedProperties: number;
}

function groupRow(r: OrgResult): GroupRow {
  return {
    ein: r.org.ein, name: r.org.name, altName: r.org.altName, city: r.org.city, county: r.org.county, kind: r.org.kind,
    dollars: tierTotal(r, "confirmed"),
    confirmedProperties: r.matches.filter((m) => m.tier === "confirmed").length,
  };
}

const biggestFirst = (a: GroupRow, b: GroupRow) => toCents(b.dollars) - toCents(a.dollars) || a.name.localeCompare(b.name);

/** Every group, with its Confirmed dollars, for the search box. Order: most money first. */
export function groupRows(results: readonly OrgResult[]): GroupRow[] {
  return results.map(groupRow).sort(biggestFirst);
}

/** The groups holding the most Confirmed cash. Groups with $0 Confirmed cash are never listed. */
export function topGroups(results: readonly OrgResult[], n = 10): GroupRow[] {
  return groupRows(results).filter((g) => toCents(g.dollars) > 0).slice(0, n);
}

export interface ShareFacts {
  /** Groups with Confirmed cash, and the sum. */
  total: { dollars: number; orgCount: number };
  biggest: { dollars: number; percent: number };
  /** The headline with the biggest group taken out. */
  withoutBiggest: { dollars: number; orgCount: number };
  /** The middle group's Confirmed cash (half the groups have less, half more). */
  /** Middle amount of the groups WITHOUT the biggest one (0 when there is only one group). */
  median: number;
}

/** The honest line under the top 10: how much the single biggest group moves the headline. Null with no money. */
export function shareFacts(results: readonly OrgResult[]): ShareFacts | null {
  const cents = results.map((r) => toCents(tierTotal(r, "confirmed"))).filter((c) => c > 0).sort((a, b) => a - b);
  if (cents.length === 0) return null;
  const sum = cents.reduce((s, c) => s + c, 0);
  const max = cents[cents.length - 1];
  // The "typical group" sits in the same sentence as "without that one group", so it leaves the biggest out too.
  const rest = cents.slice(0, -1);
  const mid = Math.floor(rest.length / 2);
  const medianCents = rest.length === 0 ? 0 : rest.length % 2 ? rest[mid] : Math.round((rest[mid - 1] + rest[mid]) / 2);
  return {
    total: { dollars: sum / 100, orgCount: cents.length },
    biggest: { dollars: max / 100, percent: Math.round((max / sum) * 1000) / 10 },
    withoutBiggest: { dollars: (sum - max) / 100, orgCount: cents.length - 1 },
    median: medianCents / 100,
  };
}

/** One group at or above this share of the headline gets a line right under it, so nobody reads the total as typical. */
export const BIG_SHARE_PERCENT = 20;
export function biggestStandsOut(share: ShareFacts | null): share is ShareFacts {
  return share !== null && share.withoutBiggest.orgCount > 0 && share.biggest.percent >= BIG_SHARE_PERCENT;
}

/** Kind groups shown on the home bar chart. PTAs and school support groups share one bar. */
export const KIND_GROUPS = ["schools", "food", "health", "youth", "faith", "other"] as const;
export type KindGroup = (typeof KIND_GROUPS)[number];
export const kindGroupOf = (kind: OrgKind): KindGroup =>
  kind === "pta" || kind === "school_support" ? "schools" : kind;

export interface KindTotal { group: KindGroup; dollars: number; orgCount: number }

/** Confirmed cash and group count per kind, biggest first. Every kind is listed, even at $0, so nothing is hidden. */
export function kindTotals(results: readonly OrgResult[]): KindTotal[] {
  const cents = new Map<KindGroup, number>(KIND_GROUPS.map((g) => [g, 0]));
  const orgs = new Map<KindGroup, number>(KIND_GROUPS.map((g) => [g, 0]));
  for (const r of results) {
    const c = toCents(tierTotal(r, "confirmed"));
    if (c <= 0) continue;
    const g = kindGroupOf(r.org.kind);
    cents.set(g, (cents.get(g) ?? 0) + c);
    orgs.set(g, (orgs.get(g) ?? 0) + 1);
  }
  return KIND_GROUPS.map((group) => ({ group, dollars: (cents.get(group) ?? 0) / 100, orgCount: orgs.get(group) ?? 0 }))
    .sort((a, b) => toCents(b.dollars) - toCents(a.dollars) || KIND_GROUPS.indexOf(a.group) - KIND_GROUPS.indexOf(b.group));
}

/** Same slug rule as components/place/data.ts ("San Diego County" → "san-diego-county"). */
export const placeSlug = (name: string) =>
  name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export interface CountyTotal { slug: string; name: string; dollars: number; orgCount: number }
export interface CountyFacts {
  counties: CountyTotal[];
  /** Groups whose IRS record has no county: they are in the headline but not on the map. */
  noCounty: { dollars: number; orgCount: number };
  /** Groups inside the county counts whose Confirmed records have no dollar amount (they are not in the headline count). */
  noAmount: number;
}

/**
 * Confirmed cash per county (biggest first), from the same org files as the headline, so the two always agree.
 * A county's group count is every group with a Confirmed record (cash or not), the same rule as the /places file,
 * so the home page and /places show the same number for a county.
 */
export function countyTotals(results: readonly OrgResult[]): CountyFacts {
  const byName = new Map<string, { cents: number; orgCount: number }>();
  let noCents = 0, noOrgs = 0, noAmount = 0;
  for (const r of results) {
    const c = toCents(tierTotal(r, "confirmed"));
    const county = r.org.county?.trim();
    if (!county) {
      if (c > 0) { noCents += c; noOrgs += 1; }
      continue;
    }
    if (!r.matches.some((m) => m.tier === "confirmed")) continue;
    if (c === 0) noAmount += 1;
    const hit = byName.get(county) ?? { cents: 0, orgCount: 0 };
    byName.set(county, { cents: hit.cents + c, orgCount: hit.orgCount + 1 });
  }
  const counties = [...byName.entries()]
    .map(([name, v]) => ({ slug: placeSlug(name), name, dollars: v.cents / 100, orgCount: v.orgCount }))
    .sort((a, b) => toCents(b.dollars) - toCents(a.dollars) || a.name.localeCompare(b.name));
  return { counties, noCounty: { dollars: noCents / 100, orgCount: noOrgs }, noAmount };
}

/** "AC01: CHECKING ACCOUNTS" → "Checking accounts". The State's code stays on the group page for anyone who needs it. */
export function plainType(type: string): string {
  const words = type.replace(/^\s*[A-Z]{2}\d{2}\s*[:-]\s*/, "").trim().toLowerCase();
  return words ? words[0].toUpperCase() + words.slice(1) : type;
}

export interface FindCard {
  ein: string; name: string; city: string; county: string | null; kind: OrgKind;
  amount: number; type: string;
  /** The State's own text, with its code ("AC01: CHECKING ACCOUNTS"). */
  rawType: string;
  holder: string; ownerName: string; why: string[];
}

/**
 * Real Confirmed matches for the "Show me a random find" button: one card per group (its largest Confirmed cash
 * property), spread evenly across the list so big and small finds both show up. At most `n` cards.
 */
export function findPool(results: readonly OrgResult[], n = 40): FindCard[] {
  const cards: FindCard[] = [];
  for (const r of [...results].sort((a, b) => a.org.ein.localeCompare(b.org.ein))) {
    const byId = new Map(r.properties.map((p) => [p.id, p]));
    const best = r.matches
      .filter((m) => m.tier === "confirmed")
      .map((m) => ({ m, p: byId.get(m.propertyId) }))
      .filter((x) => x.p && x.p.claimState !== "paid" && (x.p.amount ?? 0) > 0)
      .sort((a, b) => toCents(b.p?.amount ?? 0) - toCents(a.p?.amount ?? 0))[0];
    if (!best?.p) continue;
    cards.push({
      ein: r.org.ein, name: r.org.name, city: r.org.city, county: r.org.county, kind: r.org.kind,
      amount: best.p.amount ?? 0, type: plainType(best.p.type), rawType: best.p.type, holder: best.p.holder, ownerName: best.p.ownerName, why: best.m.why,
    });
  }
  if (cards.length <= n) return cards;
  const step = cards.length / n;
  return Array.from({ length: n }, (_, i) => cards[Math.floor(i * step)]);
}
