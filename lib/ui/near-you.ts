// "Money near you" on the home page: a ZIP code or a town → the groups there and in the rest of its county.
// Only published data is used: each group's own town, ZIP and county (from its IRS record) and the /places town list.
// No outside ZIP database: a ZIP no group has falls back to groups whose ZIP starts with the same 3 digits, and says so.
// Pure functions, so each rule has a unit test. Money is added in whole cents.
import type { OrgResult } from "@/lib/schema";
import { tierTotal } from "@/lib/ui/money";

const toCents = (d: number) => Math.round(d * 100);

export interface NearRow {
  ein: string; name: string; city: string; zip: string; county: string | null;
  /** Confirmed cash still held (paid left out). */
  confirmed: number;
  /** Likely cash still held (paid left out). Never added to `confirmed`. */
  likely: number;
}

/** A town from the /places file, with its county. */
export interface NearTown { name: string; county: string | null }

export interface NearData { rows: NearRow[]; towns: NearTown[]; counties: string[] }

export type NearResult =
  | { kind: "empty" }
  | { kind: "short"; query: string }
  | { kind: "none"; query: string }
  | {
      kind: "found";
      /** How the place was found: by ZIP, ZIP area (first 3 digits), town or county. */
      by: "zip" | "zipArea" | "town" | "county";
      query: string;
      /** Town or county name to show ("Fresno", "Fresno County"); for zipArea, "945". */
      place: string;
      county: string | null;
      /** Groups in that ZIP/town (or ZIP area, or county), most money first. */
      here: NearRow[];
      /** Other groups in the same county, most money first. */
      nearby: NearRow[];
      /** Confirmed cash and group count for `here`. */
      hereConfirmed: { dollars: number; orgCount: number };
    };

/** One row per group that still has Confirmed or Likely cash. Groups with neither are left out. */
export function nearRows(results: readonly OrgResult[]): NearRow[] {
  return results
    .map((r) => ({
      ein: r.org.ein, name: r.org.name, city: r.org.city, zip: r.org.zip.slice(0, 5), county: r.org.county,
      confirmed: tierTotal(r, "confirmed"), likely: tierTotal(r, "likely"),
    }))
    .filter((r) => toCents(r.confirmed) > 0 || toCents(r.likely) > 0);
}

/** "  San José, CA " → "san jose". Accents, case, extra spaces and a trailing state name don't matter. */
export function normPlace(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim()
    .replace(/ (ca|calif|california)$/, "").trim();
}

const countyKey = (s: string) => normPlace(s).replace(/ county$/, "");

const byMoney = (a: NearRow, b: NearRow) =>
  toCents(b.confirmed) - toCents(a.confirmed) || toCents(b.likely) - toCents(a.likely) || a.name.localeCompare(b.name);

/** The county most of these groups are in (a group with no county on file looks its town up in the places list). */
function countyOf(rows: readonly NearRow[], towns: readonly NearTown[]): string | null {
  const townCounty = new Map(towns.map((t) => [normPlace(t.name), t.county]));
  const counts = new Map<string, number>();
  for (const r of rows) {
    const c = r.county ?? townCounty.get(normPlace(r.city)) ?? null;
    if (c) counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? null;
}

function rowCounty(r: NearRow, towns: readonly NearTown[]): string | null {
  return r.county ?? towns.find((t) => normPlace(t.name) === normPlace(r.city))?.county ?? null;
}

function found(by: "zip" | "zipArea" | "town" | "county", query: string, place: string, county: string | null,
  here: NearRow[], data: NearData): NearResult {
  const hereSet = new Set(here.map((r) => r.ein));
  const nearby = county
    ? data.rows.filter((r) => !hereSet.has(r.ein) && rowCounty(r, data.towns) === county).sort(byMoney)
    : [];
  if (here.length === 0 && nearby.length === 0) return { kind: "none", query };
  const sure = here.filter((r) => toCents(r.confirmed) > 0);
  const cents = sure.reduce((s, r) => s + toCents(r.confirmed), 0);
  return {
    kind: "found", by, query, place, county, here: [...here].sort(byMoney), nearby,
    hereConfirmed: { dollars: cents / 100, orgCount: sure.length },
  };
}

export const MAX_QUERY = 60;

export function nearYou(raw: string, data: NearData): NearResult {
  const query = raw.trim().slice(0, MAX_QUERY);
  if (!query) return { kind: "empty" };
  const digits = query.replace(/[\s-]/g, "");
  if (/^\d+$/.test(digits)) {
    if (digits.length < 5) return { kind: "short", query };
    const zip = digits.slice(0, 5);
    const exact = data.rows.filter((r) => r.zip === zip);
    if (exact.length > 0) {
      const town = mostCommon(exact.map((r) => r.city));
      const here = data.rows.filter((r) => r.zip === zip || normPlace(r.city) === normPlace(town));
      return found("zip", zip, town, countyOf(exact, data.towns), here, data);
    }
    const area = data.rows.filter((r) => r.zip.slice(0, 3) === zip.slice(0, 3));
    if (area.length > 0) return found("zipArea", zip, zip.slice(0, 3), countyOf(area, data.towns), area, data);
    return { kind: "none", query };
  }
  const q = normPlace(query);
  if (!q) return { kind: "none", query };
  const town = data.towns.find((t) => normPlace(t.name) === q);
  const cityRows = data.rows.filter((r) => normPlace(r.city) === q);
  if (town || cityRows.length > 0) {
    const name = town?.name ?? cityRows[0].city;
    const county = town?.county ?? countyOf(cityRows, data.towns);
    return found("town", query, name, county, cityRows, data);
  }
  const county = data.counties.find((c) => countyKey(c) === countyKey(query));
  if (county) {
    const here = data.rows.filter((r) => rowCounty(r, data.towns) === county);
    return found("county", query, county, county, here, data);
  }
  return { kind: "none", query };
}

function mostCommon(values: readonly string[]): string {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
}
