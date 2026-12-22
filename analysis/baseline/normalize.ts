// The "plain search" baseline (gf6, Dec 22, 2026): what a treasurer would do by hand on the State's search page.
// Type the nonprofit's IRS legal name, uppercased with punctuation stripped, and take only exact matches. City ignored.
// Nothing else: no dropping INC or THE, no short forms, no other names. Compare with Owed's matcher in engine/normalize.ts.

import { normalizeName, splitDba } from "../../engine/normalize";

/** Uppercase, whitespace to one space, every character that is not A-Z, 0-9 or a space removed, trimmed. */
export function plainKey(name: string | null | undefined): string {
  return (name ?? "")
    .toUpperCase()
    .replace(/\s+/g, " ")
    .replace(/[^A-Z0-9 ]/g, "")
    .replace(/ +/g, " ")
    .trim();
}

/** True when the plain search for `irsLegalName` returns a State row with `stateOwnerName`. */
export function plainSearch(stateOwnerName: string | null, irsLegalName: string | null): boolean {
  const key = plainKey(irsLegalName);
  return key.length > 0 && key === plainKey(stateOwnerName);
}

export type MissReason =
  | "other_name"
  | "spacing_or_and_sign"
  | "the_or_legal_ending"
  | "short_form"
  | "dba_in_state_name"
  | "spelling"
  | "other";

/** Plain-words labels, in the order the reasons are tried (the first that fits wins). */
export const MISS_REASONS: Record<MissReason, string> = {
  other_name: "The State uses the other name on the IRS record (a sort name or DBA), not the legal name",
  spacing_or_and_sign: "Only spacing or \"&\" versus \"AND\" differs",
  the_or_legal_ending: "Only a leading THE or a legal ending (INC, CORP, LTD, CO) differs",
  short_form: "A short form Owed expands (ASSN, ASSOC, FNDN, CTR, ELEM, PTA, PTSA, PTO)",
  dba_in_state_name: "The State name holds a \"DBA\" (doing business as) and one half is the IRS name",
  spelling: "A small spelling difference (1 or 2 letters)",
  other: "Something else",
};

const LEGAL_ENDINGS = new Set(["INC", "INCORPORATED", "CORP", "CORPORATION", "LTD", "LIMITED", "CO", "COMPANY"]);
const MAX_SPELLING_EDITS = 2;

const withAnd = (s: string | null) => (s ?? "").toUpperCase().replace(/&/g, " AND ");
const compactKey = (s: string | null) => withAnd(s).replace(/[^A-Z0-9]/g, "");

function coreKey(s: string | null): string {
  const words = plainKey(withAnd(s)).split(" ").filter(Boolean);
  const start = words[0] === "THE" ? 1 : 0;
  let end = words.length;
  while (end > start && LEGAL_ENDINGS.has(words[end - 1])) end -= 1;
  return words.slice(start, end).join(" ");
}

const owedKey = (s: string | null) => normalizeName(s).comparisonKey;

export function editDistance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      row.push(Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
    }
    prev = row;
  }
  return prev[b.length];
}

function sameBy(key: (s: string | null) => string, state: string, names: readonly string[]): boolean {
  const k = key(state);
  return k.length > 0 && names.some((n) => key(n) === k);
}

/** Why the plain search missed a State owner name that Owed matched to this IRS organization. */
export function missReason(stateOwnerName: string, irs: { name: string; altName: string | null }): MissReason {
  if (plainSearch(stateOwnerName, irs.name)) throw new Error("the plain search finds this pair; it is not a miss");
  const names = [irs.name, ...(irs.altName ? [irs.altName] : [])];
  if (irs.altName && plainSearch(stateOwnerName, irs.altName)) return "other_name";
  if (sameBy(compactKey, stateOwnerName, names)) return "spacing_or_and_sign";
  if (sameBy(coreKey, stateOwnerName, names)) return "the_or_legal_ending";
  if (sameBy(owedKey, stateOwnerName, names)) return "short_form";
  const dba = splitDba(normalizeName(stateOwnerName));
  if (dba && names.some((n) => [dba.primary.comparisonKey, dba.trade.comparisonKey].includes(owedKey(n)))) {
    return "dba_in_state_name";
  }
  const s = owedKey(stateOwnerName);
  if (names.some((n) => editDistance(s, owedKey(n)) <= MAX_SPELLING_EDITS)) return "spelling";
  return "other";
}
