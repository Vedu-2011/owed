// Money is added up by code only, from the matches. Only Confirmed matches count in the headline.
import type { OrgResult, Tier } from "@/lib/schema";

const toCents = (dollars: number) => Math.round(dollars * 100);

/**
 * Money the State still holds, for matches in one tier. Shares and deposit boxes have no amount and add 0.
 * Property already paid out is not counted (its card still shows the amount).
 */
export function tierTotal(result: OrgResult, tier: Tier): number {
  const byId = new Map(result.properties.map((p) => [p.id, p]));
  const cents = result.matches
    .filter((m) => m.tier === tier)
    .map((m) => byId.get(m.propertyId))
    .filter((p) => p !== undefined && p.claimState !== "paid")
    .reduce((sum, p) => sum + toCents(p?.amount ?? 0), 0);
  return cents / 100;
}

export interface Headline { dollars: number; orgCount: number }

/** "$X found for N charities and PTAs": Confirmed only; N = groups with at least one Confirmed cash amount. */
export function headline(results: OrgResult[]): Headline {
  let cents = 0;
  let orgCount = 0;
  for (const r of results) {
    const c = toCents(tierTotal(r, "confirmed"));
    if (c > 0) { cents += c; orgCount += 1; }
  }
  return { dollars: cents / 100, orgCount };
}

export interface HomeFacts {
  headline: Headline;
  /** The one group holding the most Confirmed dollars, and its share of the headline (0–100, one decimal). */
  biggest: { dollars: number; percent: number } | null;
  likely: { dollars: number; orgCount: number };
  cantTell: { dollars: number; orgCount: number };
}

function tierSum(results: OrgResult[], tier: Tier): { cents: number; orgCount: number; maxCents: number } {
  let cents = 0, orgCount = 0, maxCents = 0;
  for (const r of results) {
    const c = toCents(tierTotal(r, tier));
    if (c > 0) { cents += c; orgCount += 1; maxCents = Math.max(maxCents, c); }
  }
  return { cents, orgCount, maxCents };
}

/** Every number on the home page's honest-headline lines, added up by code from the org files. */
export function homeFacts(results: OrgResult[]): HomeFacts {
  const sure = tierSum(results, "confirmed");
  const likely = tierSum(results, "likely");
  const cant = tierSum(results, "cant_tell");
  return {
    headline: { dollars: sure.cents / 100, orgCount: sure.orgCount },
    biggest: sure.cents > 0 ? { dollars: sure.maxCents / 100, percent: Math.round((sure.maxCents / sure.cents) * 1000) / 10 } : null,
    likely: { dollars: likely.cents / 100, orgCount: likely.orgCount },
    cantTell: { dollars: cant.cents / 100, orgCount: cant.orgCount },
  };
}

export function formatDollars(dollars: number, opts: { cents?: boolean } = {}): string {
  return dollars.toLocaleString("en-US", {
    style: "currency", currency: "USD",
    minimumFractionDigits: opts.cents ? 2 : 0, maximumFractionDigits: opts.cents ? 2 : 0,
  });
}

/** "2026-12-03" → "December 3, 2026" (read as a calendar date, no time zone shift). */
export function formatDate(iso: string, lang: "en" | "es" = "en"): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(lang === "es" ? "es-US" : "en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
