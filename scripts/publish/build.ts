// Turns joined match rows into the public files in public-data/live (same shapes as public-data/sample).
// Pure: no files, no DuckDB. The CLI (build-public-data.ts) feeds it rows and writes what it returns.
// Rules (prompts/day2-publish-codex-c.md + day2-decisions.md #1, #7):
// - organizations only: only Confirmed and Likely rows are published; Can't tell is a count only
// - owner street lines are never published, and c/o / attention text is cut from owner names
// - money = cash reported to the State, each property once, paid claims never counted; adding is done in cents
import { CLAIM_STATES, ORG_KINDS, OrgResultSchema, type ClaimState, type OrgKind, type OrgResult } from "@/lib/schema";
import { MAP_COUNTIES, PlacesFileSchema, slugify, type Place, type PlacesFile } from "@/components/place/data";

export const PUBLISHED_TIERS = ["confirmed", "likely"] as const;
export type PublishedTier = (typeof PUBLISHED_TIERS)[number];

/** One Confirmed or Likely property, joined on the owner row the match engine selected. */
export interface JoinedRow {
  propertyId: string;
  ownerRowPropertyId: string; // the id stored on the selected owner row; must equal propertyId
  ein: string;
  tier: string;
  nameScore: number;
  addressScore: number;
  anchor: boolean;
  why: string[];
  ownerName: string;
  ownerCity: string | null;
  ownerZip: string | null;
  amount: string | null; // dollars as text with 2 decimals (exact), null for shares or a deposit box
  type: string;
  holder: string;
  reportedOn: string | null;
  claimState: string;
  org: { ein: string; name: string; altName: string | null; street: string; city: string; zip: string; county: string | null; kind: string };
}

export interface PublishInput {
  rows: JoinedRow[];
  cantTell: { properties: number; orgs: number }; // real Can't tell only (not the "names too different" rows)
  fileDate: string; // Controller snapshot
  irsDate: string; // IRS snapshot
  /** The people check (pipeline/audit/people.mjs problemWithName): non-null = the name looks like a person. */
  nameProblem: (name: string) => string | null;
  /** Two-letter state of this file (default CA). Only decides the county names and whether the California map's counties are listed. */
  state?: string;
}

export interface IndexEntry {
  ein: string; name: string; altName: string | null; city: string; county: string | null; kind: OrgKind;
  totalConfirmed: number; totalLikely: number;
}

export interface TierTotals { dollars: number; cents: string; properties: number; orgs: number; orgsWithCash: number }

export interface PublicIndex {
  source: "live";
  fileDate: string;
  irsDate: string;
  totals: { confirmed: TierTotals; likely: TierTotals; cantTell: { properties: number; orgs: number } };
  orgs: IndexEntry[];
}

export interface PublicData {
  withheld: Withheld; // for the publisher's report only; never written to public-data
  index: PublicIndex;
  orgs: (OrgResult & { irsDate: string })[];
  places: PlacesFile & { irsDate: string };
  search: { fileDate: string; irsDate: string; fields: string[]; rows: (string | null)[][] };
}

/** Exact dollars-with-cents text ("1234.5", "-0.10" is rejected) to integer cents. */
export function toCents(text: string | null): number {
  if (text === null) return 0;
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!m) throw new Error("An amount is not plain dollars and cents.");
  return Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0"));
}

export const centsText = (cents: number) => `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;

// Care-of / attention markers (C/O, IN CARE OF, ATTN, ATTENTION, FAO) and a lone "%" start text about a person or an
// office: cut it and everything after. Bare "care of" and "att" are NOT cut: real names use them ("Hospice Care of ...").
// If nothing is left, the matched organization's own name is shown instead.
const CARE_OF = /(?:^|[^\p{L}\p{N}])(?:c\s*\/\s*o|in care of|attn|attention|fao)(?:[^\p{L}\p{N}]|$)|(?:^|\s)%/iu;

/** The owner name with any care-of / attention text removed. Empty when nothing is left. */
export function stripCareOf(name: string): string {
  const cut = CARE_OF.exec(name);
  const kept = cut ? name.slice(0, cut.index) : name;
  return kept.replace(/[\s,;:/-]+$/, "").replace(/\s+/g, " ").trim();
}

const SMALL_WORDS = new Set(["de", "del", "la", "las", "los", "el", "of", "and"]);
/** "SAN LUIS OBISPO" → "San Luis Obispo", "LA CANADA FLINTRIDGE" → "La Canada Flintridge". */
export function titleCase(text: string): string {
  return text.trim().toLowerCase().split(/\s+/).filter(Boolean)
    .map((w, i) => (i > 0 && SMALL_WORDS.has(w) && w !== "la" ? w : w.replace(/(^|[-'’])(\p{L})/gu, (_, a, b) => a + b.toUpperCase())))
    .join(" ");
}

const MAP_BY_KEY = new Map(MAP_COUNTIES.map((c) => [c.name.toLowerCase(), c]));
/** IRS county ("LOS ANGELES") → "Los Angeles County" using the map's own spelling; null if unknown. */
export function countyLabel(raw: string | null, state = "CA"): string | null {
  if (!raw?.trim()) return null;
  // Other states have no map in the app yet: the IRS/HUD county name is shown as "<Name> County".
  if (state !== "CA") return `${titleCase(raw.trim().replace(/\s+county$/i, ""))} County`;
  const hit = MAP_BY_KEY.get(raw.trim().toLowerCase().replace(/\s+county$/, ""));
  return hit ? `${hit.name} County` : null;
}

const isTier = (t: string): t is PublishedTier => (PUBLISHED_TIERS as readonly string[]).includes(t);
const isKind = (k: string): k is OrgKind => (ORG_KINDS as readonly string[]).includes(k);
const isClaim = (c: string): c is ClaimState => (CLAIM_STATES as readonly string[]).includes(c);
const round1 = (n: number) => Math.round(n * 10) / 10;

function checkRow(row: JoinedRow): void {
  // Error text never quotes the data (it can be read from logs).
  if (row.ownerRowPropertyId !== row.propertyId) throw new Error("A selected owner row belongs to a different property.");
  if (!isTier(row.tier)) throw new Error("A row that is not Confirmed or Likely reached the publisher.");
  if (row.org.ein !== row.ein) throw new Error("A row was joined to the wrong organization.");
  if (!isKind(row.org.kind)) throw new Error("An organization has an unknown kind.");
  if (!isClaim(row.claimState)) throw new Error("A property has an unknown claim state.");
}

interface OrgAcc { org: OrgResult["org"]; rows: JoinedRow[]; cents: Record<PublishedTier, number> }

/** What the people check kept out of the public files (counts and cents only, never a name). */
export interface Withheld {
  orgs: number; // the organization's own name looks like a person: the whole org is left out
  properties: Record<PublishedTier, number>;
  cents: Record<PublishedTier, number>; // unpaid cash left out, so published + withheld = the match total
  altNamesDropped: number; // the other name looks like a person: only that field is left out
}

function buildOrgFiles({ rows, fileDate, irsDate, nameProblem, state = "CA" }: PublishInput):
  { files: PublicData["orgs"]; accs: OrgAcc[]; withheld: Withheld } {
  const seen = new Set<string>();
  const byEin = new Map<string, OrgAcc>();
  const withheld: Withheld = { orgs: 0, properties: { confirmed: 0, likely: 0 }, cents: { confirmed: 0, likely: 0 }, altNamesDropped: 0 };
  const withheldOrgs = new Set<string>();
  const shownName = (r: JoinedRow) => stripCareOf(r.ownerName) || r.org.name;
  for (const row of rows) {
    checkRow(row);
    if (seen.has(row.propertyId)) throw new Error("A property appears twice; each property must be counted once.");
    seen.add(row.propertyId);
    const tier = row.tier as PublishedTier;
    const unpaid = row.claimState === "paid" ? 0 : toCents(row.amount);
    if (nameProblem(row.org.name) !== null || nameProblem(shownName(row)) !== null) {
      if (nameProblem(row.org.name) !== null) withheldOrgs.add(row.ein);
      withheld.properties[tier] += 1;
      withheld.cents[tier] += unpaid;
      continue;
    }
    let acc = byEin.get(row.ein);
    if (!acc) {
      const alt = row.org.altName?.trim() || null;
      const altOk = alt === null || nameProblem(alt) === null;
      if (!altOk) withheld.altNamesDropped += 1;
      acc = {
        org: {
          ein: row.org.ein, name: row.org.name, altName: altOk ? alt : null, street: row.org.street,
          city: titleCase(row.org.city), zip: row.org.zip, county: countyLabel(row.org.county, state), kind: row.org.kind as OrgKind,
        },
        rows: [], cents: { confirmed: 0, likely: 0 },
      };
      byEin.set(row.ein, acc);
    }
    acc.rows.push(row);
    acc.cents[tier] += unpaid;
  }
  withheld.orgs = withheldOrgs.size;
  const accs = [...byEin.values()].sort((a, b) => a.org.ein.localeCompare(b.org.ein));
  const files = accs.map(({ org, rows: own, cents }) => {
    const sorted = [...own].sort((a, b) => (a.tier === b.tier ? toCents(b.amount) - toCents(a.amount) || a.propertyId.localeCompare(b.propertyId) : a.tier === "confirmed" ? -1 : 1));
    const result = {
      org,
      properties: sorted.map((r) => ({
        id: r.propertyId,
        ownerName: shownName(r),
        ownerStreet: null, // never published
        ownerCity: r.ownerCity?.trim() ? titleCase(r.ownerCity) : null,
        ownerZip: r.ownerZip?.trim() || null,
        amount: r.amount === null ? null : toCents(r.amount) / 100,
        type: r.type, holder: r.holder, reportedOn: r.reportedOn, claimState: r.claimState as ClaimState,
      })),
      matches: sorted.map((r) => ({
        ein: r.ein, propertyId: r.propertyId, tier: r.tier as PublishedTier,
        nameScore: round1(r.nameScore), addressScore: r.addressScore, why: r.why, aiUsed: false,
        checks: { anchor: r.anchor, notAPerson: nameProblem(shownName(r)) === null, orgListed: true },
      })),
      totalConfirmed: cents.confirmed / 100,
      totalLikely: cents.likely / 100,
      fileDate,
      irsDate,
    };
    return { ...OrgResultSchema.parse(result), irsDate };
  });
  return { files, accs, withheld };
}

function tierTotals(accs: OrgAcc[], tier: PublishedTier): TierTotals {
  const withTier = accs.filter((a) => a.rows.some((r) => r.tier === tier));
  const cents = withTier.reduce((s, a) => s + a.cents[tier], 0);
  return {
    dollars: cents / 100, cents: centsText(cents),
    properties: accs.reduce((s, a) => s + a.rows.filter((r) => r.tier === tier).length, 0),
    orgs: withTier.length, orgsWithCash: withTier.filter((a) => a.cents[tier] > 0).length,
  };
}

interface PlaceAcc { name: string; kind: "town" | "county"; counties: Map<string, number>; conf: number; likely: number; confOrgs: number; likelyOrgs: number }

function buildPlaces(accs: OrgAcc[], fileDate: string, irsDate: string, state = "CA"): PublicData["places"] {
  const places = new Map<string, PlaceAcc>();
  const add = (slug: string, name: string, kind: "town" | "county", county: string | null, a: OrgAcc) => {
    const p = places.get(slug) ?? { name, kind, counties: new Map(), conf: 0, likely: 0, confOrgs: 0, likelyOrgs: 0 };
    if (county) p.counties.set(county, (p.counties.get(county) ?? 0) + 1);
    p.conf += a.cents.confirmed;
    p.likely += a.cents.likely;
    if (a.rows.some((r) => r.tier === "confirmed")) p.confOrgs += 1;
    if (a.rows.some((r) => r.tier === "likely")) p.likelyOrgs += 1;
    places.set(slug, p);
  };
  // Every county on the map is listed, even at $0, so the map has a number for each shape.
  if (state === "CA") for (const c of MAP_COUNTIES) places.set(c.slug, { name: `${c.name} County`, kind: "county", counties: new Map(), conf: 0, likely: 0, confOrgs: 0, likelyOrgs: 0 });
  for (const a of accs) {
    if (a.org.county) add(slugify(a.org.county), a.org.county, "county", null, a);
    const town = a.org.city.trim();
    const slug = slugify(town);
    if (slug) add(slug, town, "town", a.org.county, a);
  }
  const list = [...places.entries()].map(([slug, p]): Place & { likelyDollars: number } => ({
    slug, name: p.name, kind: p.kind,
    // a town's county = the county most of its groups list (ties: first by name)
    county: p.kind === "town" ? ([...p.counties.entries()].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))[0]?.[0] ?? null) : null,
    confirmedDollars: p.conf / 100, likelyDollars: p.likely / 100, confirmedOrgCount: p.confOrgs, likelyOrgCount: p.likelyOrgs,
  })).sort((a, b) => a.kind.localeCompare(b.kind) || a.slug.localeCompare(b.slug));
  PlacesFileSchema.parse({ fileDate, places: list });
  return { fileDate, irsDate, places: list };
}

export function buildPublicData(input: PublishInput): PublicData {
  const { fileDate, irsDate } = input;
  const { files, accs, withheld } = buildOrgFiles(input);
  const entries: IndexEntry[] = files.map((f) => ({
    ein: f.org.ein, name: f.org.name, altName: f.org.altName, city: f.org.city, county: f.org.county, kind: f.org.kind,
    totalConfirmed: f.totalConfirmed, totalLikely: f.totalLikely,
  }));
  return {
    withheld,
    index: {
      source: "live", fileDate, irsDate,
      totals: { confirmed: tierTotals(accs, "confirmed"), likely: tierTotals(accs, "likely"), cantTell: input.cantTell },
      orgs: entries,
    },
    orgs: files,
    places: buildPlaces(accs, fileDate, irsDate, input.state),
    search: {
      fileDate, irsDate, fields: ["ein", "name", "altName", "city", "county", "kind"],
      rows: entries.map((e) => [e.ein, e.name, e.altName, e.city, e.county, e.kind]),
    },
  };
}
