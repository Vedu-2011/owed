// INSIGHTS: published org files (public-data/live/orgs/*.json) → insights.json ("where nonprofit money gets lost").
// Pure: no files, no DuckDB. The CLI (run.ts) reads the folder and writes what this returns.
// Same rows the site headline uses: Confirmed only, each State property once, paid-out claims never counted, and groups the
// people check held back are already missing from the published files. Money is added in whole cents; cents become dollars once.
import { HOLDER_KINDS, holderKind, type HolderKind } from "./kinds";
import { LABELS_ES } from "./labels-es";

export const SIZE_BUCKETS = ["<100", "100-499", "500-1999", "2000-9999", "10000-49999", "50000+"] as const;
export type SizeBucket = (typeof SIZE_BUCKETS)[number];
export const FINDER_FEE_CAP_PCT = 10; // California Code of Civil Procedure 1582: "not in excess of 10 percent"
export const TOP_HOLDERS = 15;

/** The parts of a published org file this reads. */
export interface OrgFileLike {
  org: { ein: string };
  properties: { id: string; amount: number | null; type: string; holder: string; claimState: string }[];
  matches: { propertyId: string; tier: string }[];
}

export interface InsightsInput {
  orgs: OrgFileLike[];
  labels: Map<string, string>; // code → English label (pipeline/insights/property-types.csv)
  fileDate: string;
  irsDate: string;
  generatedAt: string;
  /** The people check's name test (pipeline/audit/people.mjs problemWithName): non-null = looks like a person. */
  nameProblem: (name: string) => string | null;
  /** Controller property ids of an older file; when given, newSince is filled from them. */
  prev?: { fileDate: string; propertyIds: Set<string> } | null;
}

export interface Insights {
  fileDate: string; irsDate: string; generatedAt: string; basis: "confirmed";
  totals: { groups: number; properties: number; cash: number };
  byPropertyType: { code: string; label: string; labelEs: string; properties: number; groups: number; cash: number }[];
  byHolderKind: { kind: HolderKind; properties: number; groups: number; cash: number }[];
  topHolders: { name: string; kind: HolderKind; properties: number; groups: number; cash: number }[];
  bySize: { bucket: SizeBucket; groups: number; cash: number }[];
  finderFee: { capPct: number; maxFeesAvoided: number };
  /** Round 2. Same Confirmed rows as everything above. Null only when there are no groups with cash. */
  stats?: {
    medianGroupCash: number; meanGroupCash: number; groupsUnder500: number;
    topPropertyShare: number; topPropertyTypeLabel: string;
  };
  newSince: null | { prevFileDate: string; newProperties: number; newGroups: number; newCash: number };
}

/** Notes the run prints (counts only). */
export interface InsightsNotes {
  otherHolderShareOfCash: number; // 0–1, share of Confirmed cash held by "other" holders
  otherHolderShareOfProperties: number;
  codesWithoutSpanish: string[];
  codesWithoutLabel: string[];
  holdersKeptOutOfTopList: number; // look like a person (only checked when no keyword rule placed them)
}

const NON_STANDARD_PREFIX = /^Non Standard NAUPA Code for - /i;
const toDollars = (cents: number) => cents / 100;

/** "85: VENDOR PAYMENTS" → "85". The State writes every type as CODE: LABEL. */
export function propertyTypeCode(type: string): string {
  const colon = type.indexOf(":");
  return (colon === -1 ? type : type.slice(0, colon)).trim();
}

/** Plain bucket for one group's total unpaid Confirmed cash, in cents. Edges: 100 / 500 / 2,000 / 10,000 / 50,000 dollars. */
export function sizeBucket(cents: number): SizeBucket {
  if (cents < 10_000) return "<100";
  if (cents < 50_000) return "100-499";
  if (cents < 200_000) return "500-1999";
  if (cents < 1_000_000) return "2000-9999";
  if (cents < 5_000_000) return "10000-49999";
  return "50000+";
}

export const cleanHolder = (name: string) => name.replace(/\s+/g, " ").trim();
const titleish = (text: string) => text.toLowerCase().replace(/(^|[\s(/-])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase());

interface Bucket { properties: number; cents: number; eins: Set<string> }
const bucket = (): Bucket => ({ properties: 0, cents: 0, eins: new Set() });
function add(b: Bucket, ein: string, cents: number) {
  b.properties += 1;
  b.cents += cents;
  if (cents > 0) b.eins.add(ein);
}
const toCents = (amount: number | null) => (amount === null ? 0 : Math.round(amount * 100));

/** Median of whole cents; an even count averages the middle two and rounds to the cent. */
export function medianCents(sorted: number[]): number {
  const n = sorted.length;
  const mid = n >> 1;
  return n % 2 === 1 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

/**
 * Groups = those with cash above zero (the same groups bySize counts). Mean is totals.cash / totals.groups to the cent,
 * which is what the schema check recomputes, so the group count here must equal totals.groups.
 */
function buildStats(
  sizes: Map<SizeBucket, { groups: number; cents: number }>,
  groupCents: Map<string, number>,
  topProperty: { cents: number; code: string },
  totalCents: number,
  byPropertyType: { code: string; label: string }[],
): Insights["stats"] | undefined {
  const withCash = [...groupCents.values()].filter((c) => c > 0).sort((a, b) => a - b);
  if (withCash.length === 0 || totalCents <= 0) return undefined;
  const topLabel = byPropertyType.find((t) => t.code === topProperty.code)?.label ?? titleish(topProperty.code);
  return {
    medianGroupCash: toDollars(medianCents(withCash)),
    meanGroupCash: toDollars(Math.round(totalCents / withCash.length)),
    groupsUnder500: sizes.get("<100")!.groups + sizes.get("100-499")!.groups,
    topPropertyShare: topProperty.cents / totalCents,
    topPropertyTypeLabel: topLabel,
  };
}

export function buildInsights(input: InsightsInput): { insights: Insights; notes: InsightsNotes } {
  const byType = new Map<string, Bucket>();
  const byKind = new Map<HolderKind, Bucket>(HOLDER_KINDS.map((k) => [k, bucket()]));
  const byHolder = new Map<string, { display: string; kind: HolderKind; b: Bucket }>();
  const groupCents = new Map<string, number>();
  const total = bucket();
  const newIds = { properties: 0, cents: 0, eins: new Set<string>() };
  const seen = new Set<string>();
  let topProperty = { cents: 0, code: "" };

  for (const file of input.orgs) {
    const ein = file.org.ein;
    const tierOf = new Map(file.matches.map((m) => [m.propertyId, m.tier]));
    for (const p of file.properties) {
      if (tierOf.get(p.id) !== "confirmed") continue; // Likely is never added in
      if (p.claimState === "paid") continue; // paid-out claims are never counted
      if (seen.has(p.id)) throw new Error("A property appears twice; each property must be counted once.");
      seen.add(p.id);
      const cents = toCents(p.amount);
      const holder = cleanHolder(p.holder);
      const kind = holderKind(holder);
      add(total, ein, cents);
      if (cents > topProperty.cents) topProperty = { cents, code: propertyTypeCode(p.type) };
      groupCents.set(ein, (groupCents.get(ein) ?? 0) + cents);
      const code = propertyTypeCode(p.type);
      add(byType.get(code) ?? byType.set(code, bucket()).get(code)!, ein, cents);
      add(byKind.get(kind)!, ein, cents);
      const key = holder.toUpperCase();
      const h = byHolder.get(key) ?? { display: holder, kind, b: bucket() };
      byHolder.set(key, h);
      add(h.b, ein, cents);
      if (input.prev && !input.prev.propertyIds.has(p.id)) {
        newIds.properties += 1;
        newIds.cents += cents;
        if (cents > 0) newIds.eins.add(ein);
      }
    }
  }

  const noLabel: string[] = [];
  const noSpanish: string[] = [];
  const byPropertyType = [...byType.entries()].map(([code, b]) => {
    const official = input.labels.get(code);
    if (official === undefined) noLabel.push(code);
    const label = (official ?? titleish(code)).replace(NON_STANDARD_PREFIX, "");
    const es = LABELS_ES[code];
    if (es === undefined) noSpanish.push(code);
    return { code, label, labelEs: es ?? label, properties: b.properties, groups: b.eins.size, cash: toDollars(b.cents) };
  }).sort((a, b) => b.cash - a.cash || b.properties - a.properties || a.code.localeCompare(b.code));

  const byHolderKind = HOLDER_KINDS.map((kind) => {
    const b = byKind.get(kind)!;
    return { kind, properties: b.properties, groups: b.eins.size, cash: toDollars(b.cents) };
  });

  // The people check was written for group names, so it would flag "WELLS FARGO" (no group word). A holder a keyword rule
  // already placed as a bank, insurer, payroll/vendor or government office is a company; "other" holders and the two broad
  // round-2 kinds (health_plan, payments: "JOHN SMITH MEDICAL" is possible) get the check.
  let keptOut = 0;
  const contactText = (name: string) => /^(?:email|phone)$/.test(input.nameProblem(name) ?? "");
  const eligible = [...byHolder.values()].filter((h) => {
    const ok = h.kind === "other" || h.kind === "health_plan" || h.kind === "payments" ? input.nameProblem(h.display) === null : !contactText(h.display);
    if (!ok) keptOut += 1;
    return ok;
  });
  const topHolders = eligible
    .sort((a, b) => b.b.cents - a.b.cents || b.b.properties - a.b.properties || a.display.localeCompare(b.display))
    .slice(0, TOP_HOLDERS)
    .map((h) => ({ name: h.display, kind: h.kind, properties: h.b.properties, groups: h.b.eins.size, cash: toDollars(h.b.cents) }));

  const sizes = new Map<SizeBucket, { groups: number; cents: number }>(SIZE_BUCKETS.map((s) => [s, { groups: 0, cents: 0 }]));
  for (const cents of groupCents.values()) {
    if (cents <= 0) continue; // a group with no readable dollars is not "a group with cash"
    const s = sizes.get(sizeBucket(cents))!;
    s.groups += 1;
    s.cents += cents;
  }

  const stats = buildStats(sizes, groupCents, topProperty, total.cents, byPropertyType);
  const insights: Insights = {
    fileDate: input.fileDate, irsDate: input.irsDate, generatedAt: input.generatedAt, basis: "confirmed",
    totals: { groups: total.eins.size, properties: total.properties, cash: toDollars(total.cents) },
    byPropertyType, byHolderKind, topHolders,
    bySize: SIZE_BUCKETS.map((bk) => ({ bucket: bk, groups: sizes.get(bk)!.groups, cash: toDollars(sizes.get(bk)!.cents) })),
    finderFee: { capPct: FINDER_FEE_CAP_PCT, maxFeesAvoided: Math.round((total.cents * FINDER_FEE_CAP_PCT) / 100) / 100 },
    ...(stats ? { stats } : {}),
    newSince: input.prev
      ? { prevFileDate: input.prev.fileDate, newProperties: newIds.properties, newGroups: newIds.eins.size, newCash: toDollars(newIds.cents) }
      : null,
  };
  const other = byKind.get("other")!;
  return {
    insights,
    notes: {
      otherHolderShareOfCash: total.cents === 0 ? 0 : other.cents / total.cents,
      otherHolderShareOfProperties: total.properties === 0 ? 0 : other.properties / total.properties,
      codesWithoutSpanish: noSpanish, codesWithoutLabel: noLabel, holdersKeptOutOfTopList: keptOut,
    },
  };
}
