// The proof panel on a group page: the State's record next to the IRS record, part by part, with a verdict in
// words. Uses the same cleanup code as the matcher (engine/normalize.ts), so the panel and the engine agree.
import { exactNameMatch, normalize, normalizeName } from "@/engine/normalize";
import type { Org, Property } from "@/lib/schema";

export type ProofVerdict = "same" | "same_after_cleanup" | "close" | "different" | "missing";
export type ProofField = "name" | "city" | "zip" | "street";
export interface ProofRow { field: ProofField; state: string | null; irs: string | null; verdict: ProofVerdict }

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

/** One row each for name, city, ZIP and street. */
export function proofRows(org: Org, p: Property): ProofRow[] {
  const s = normalize({ name: p.ownerName, city: p.ownerCity, zip: p.ownerZip, street: p.ownerStreet });
  const i = normalize({ name: org.name, city: org.city, zip: org.zip, street: org.street });
  return [
    nameRow(org, p),
    compare("city", p.ownerCity, org.city, s.city.key, i.city.key),
    compare("zip", p.ownerZip, org.zip, s.zip.key, i.zip.key),
    compare("street", p.ownerStreet, org.street, s.street.base ?? s.street.box, i.street.base ?? i.street.box),
  ];
}
