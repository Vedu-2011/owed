// The proof panel on a group page: the State's record next to the IRS record, part by part, with a verdict in
// words. Uses the same cleanup code as the matcher (engine/normalize.ts), so the panel and the engine agree.
import { exactNameMatch, normalize, normalizeName } from "@/engine/normalize";
import type { Org, Property } from "@/lib/schema";

export type ProofVerdict = "same" | "same_after_cleanup" | "close" | "different" | "missing" | "not_counted";
export type ProofField = "name" | "city" | "zip" | "street";
/** stateHidden: the published files leave out the State's street, so the panel can't show it. */
export interface ProofRow { field: ProofField; state: string | null; irs: string | null; verdict: ProofVerdict; stateHidden?: boolean }

/** The matcher's own line (engine/score.ts) when the two streets agree. */
const SAME_STREET_LINE = "Same street";

const blank = (v: string | null | undefined) => !v || !v.trim();
const plainKey = (v: string) => v.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");

function nameRow(org: Org, p: Property): ProofRow {
  const state = normalizeName(p.ownerName);
  const candidates = [org.name, org.altName].filter((n): n is string => !blank(n));
  const same = candidates.find((n) => plainKey(n) === plainKey(p.ownerName));
  if (same) return { field: "name", state: p.ownerName, irs: same, verdict: "same" };
  const cleaned = candidates.find((n) => exactNameMatch(state, normalizeName(n)));
  if (cleaned) return { field: "name", state: p.ownerName, irs: cleaned, verdict: "same_after_cleanup" };
  return { field: "name", state: p.ownerName, irs: org.name, verdict: "close" };
}

function compare(field: ProofField, state: string | null, irs: string | null, a: string | null, b: string | null): ProofRow {
  if (blank(state) || blank(irs) || !a || !b) return { field, state: blank(state) ? null : state, irs: blank(irs) ? null : irs, verdict: "missing" };
  return { field, state, irs, verdict: a === b ? "same" : "different" };
}

// The site never publishes the State's street, but the matcher saw it. Its "why" lines say if the streets agreed.
function streetRow(org: Org, p: Property, why: readonly string[], a: string | null, b: string | null): ProofRow {
  if (!blank(p.ownerStreet)) return compare("street", p.ownerStreet, org.street, a, b);
  const irs = blank(org.street) ? null : org.street;
  const verdict: ProofVerdict = why.includes(SAME_STREET_LINE) ? "same" : irs ? "not_counted" : "missing";
  return { field: "street", state: null, irs, verdict, stateHidden: true };
}

/** One row each for name, city, ZIP and street. `why` = the matcher's reason lines for this property. */
export function proofRows(org: Org, p: Property, why: readonly string[] = []): ProofRow[] {
  const s = normalize({ name: p.ownerName, city: p.ownerCity, zip: p.ownerZip, street: p.ownerStreet });
  const i = normalize({ name: org.name, city: org.city, zip: org.zip, street: org.street });
  return [
    nameRow(org, p),
    compare("city", p.ownerCity, org.city, s.city.key, i.city.key),
    compare("zip", p.ownerZip, org.zip, s.zip.key, i.zip.key),
    streetRow(org, p, why, s.street.base ?? s.street.box, i.street.base ?? i.street.box),
  ];
}

/** True when every match came only through the group's second IRS name (SORT_NAME), never its main name.
 * Then the State's records use the second name, so the page should say so. Driven by the matcher's why-lines. */
export function matchedOnlyOnAltName(matches: readonly { why: readonly string[] }[]): boolean {
  if (matches.length === 0) return false;
  return matches.every((m) => m.why.some((w) => w.includes("IRS SORT_NAME")) && !m.why.some((w) => /IRS NAME\b/.test(w)));
}
