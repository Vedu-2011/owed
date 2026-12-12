// The "Tell this group" kit: the facts a printed notice and a short copied message show for one group.
// Pure functions (no file reads), so every number and sentence has a unit test. Money is added in whole cents.
// Owed never sends anything: these only give the visitor words and a page to hand over.
import type { Match, OrgResult, Property, Tier } from "@/lib/schema";
import { formatDollars, tierTotal } from "@/lib/ui/money";
import type { MessageArgs } from "@/lib/ui/tell-strings";

const TIER_ORDER: Tier[] = ["confirmed", "likely", "cant_tell"];
const cents = (d: number | null) => Math.round((d ?? 0) * 100);

/**
 * The match the proof shows: the strongest tier first, then not paid yet, then the biggest amount.
 * `onlyIds` (the notice) keeps the proof to records the page lists, so a "may be holding" notice never shows a paid record.
 */
export function proofMatch(result: OrgResult, onlyIds?: ReadonlySet<string>): { match: Match; property: Property } | null {
  const byId = new Map(result.properties.map((p) => [p.id, p]));
  const ranked = result.matches
    .filter((m) => !onlyIds || onlyIds.size === 0 || onlyIds.has(m.propertyId))
    .map((m) => ({ match: m, property: byId.get(m.propertyId) }))
    .filter((x): x is { match: Match; property: Property } => x.property !== undefined)
    .sort((a, b) => TIER_ORDER.indexOf(a.match.tier) - TIER_ORDER.indexOf(b.match.tier)
      || Number(a.property.claimState === "paid") - Number(b.property.claimState === "paid")
      || cents(b.property.amount) - cents(a.property.amount));
  return ranked[0] ?? null;
}

/**
 * What the notice can honestly say:
 * - confirmed: at least one Confirmed record is not paid out yet
 * - likely: no such Confirmed record, but a Likely one
 * - maybe: only "can't tell" records are left
 * - paid: every record was already paid out
 */
export type TellStatus = "confirmed" | "likely" | "maybe" | "paid";

export interface TellRecord { id: string; amount: number | null; tier: Tier; pending: boolean }

export interface TellFacts {
  status: TellStatus;
  /** Confirmed cash still held (paid left out). */
  confirmed: number;
  /** Likely cash still held (paid left out). Never added to `confirmed`. */
  likely: number;
  /** Records to look for on the State's site: the tier the status is about (Confirmed also lists Likely, marked). */
  records: TellRecord[];
}

export function tellFacts(result: OrgResult): TellFacts {
  const byId = new Map(result.properties.map((p) => [p.id, p]));
  const open = (tier: Tier): TellRecord[] => result.matches
    .filter((m) => m.tier === tier)
    .map((m) => byId.get(m.propertyId))
    .filter((p): p is Property => p !== undefined && p.claimState !== "paid")
    .map((p) => ({ id: p.id, amount: p.amount, tier, pending: p.claimState === "pending" }))
    .sort((a, b) => cents(b.amount) - cents(a.amount) || a.id.localeCompare(b.id));
  const sure = open("confirmed"), maybeTheirs = open("likely"), cant = open("cant_tell");
  const status: TellStatus = sure.length > 0 ? "confirmed" : maybeTheirs.length > 0 ? "likely" : cant.length > 0 ? "maybe" : "paid";
  const records = status === "confirmed" ? [...sure, ...maybeTheirs] : status === "likely" ? maybeTheirs : status === "maybe" ? cant : [];
  return { status, confirmed: tierTotal(result, "confirmed"), likely: tierTotal(result, "likely"), records };
}

/** The first `max` record IDs, and how many are left over. */
export function firstIds(records: readonly TellRecord[], max: number): { ids: string[]; more: number } {
  const ids = records.slice(0, max).map((r) => r.id);
  return { ids, more: Math.max(0, records.length - ids.length) };
}

/** IDs named in the copied message; the rest are on the group page. */
export const MESSAGE_IDS = 3;
/** IDs listed on the printed notice; a longer list would not fit on one page. */
export const NOTICE_IDS = 9;

export interface ArgsInput { facts: TellFacts; name: string; city: string; date: string; url: string; maxIds: number }

/**
 * Everything the notice lead and the copied message need, with money formatted.
 * A Confirmed message names only Confirmed IDs: the copied text has no room to mark a Likely one.
 */
export function messageArgs({ facts, name, city, date, url, maxIds }: ArgsInput): MessageArgs {
  const own = facts.status === "confirmed" ? facts.records.filter((r) => r.tier === "confirmed") : facts.records;
  const { ids, more } = firstIds(own, maxIds);
  const main = facts.status === "confirmed" ? facts.confirmed : facts.status === "likely" ? facts.likely : 0;
  return {
    status: facts.status, name, city, date, url, ids, more,
    amount: cents(main) > 0 ? formatDollars(main, { cents: true }) : "",
    likelyToo: facts.status === "confirmed" && cents(facts.likely) > 0 ? formatDollars(facts.likely, { cents: true }) : "",
  };
}
