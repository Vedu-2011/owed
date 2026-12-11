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
