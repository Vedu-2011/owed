// Reads the /check form (a plain GET form, so it works without JavaScript and links can prefill it).
import { cleanOrgId } from "./org-id";
import { FLAG_KEYS, unitFromText, type FeeUnit, type Flags, type FlagKey, type OfferInput } from "./rules";

export type SearchParams = Readonly<Record<string, string | string[] | undefined>>;

/** Longest text we read from any one field. Anything past it is cut off. */
const MAX_FIELD = 30;

export interface CheckForm {
  /** True when the link has go=1 or a fee or a ticked box (a bare ?amount= link only prefills), so a shared link shows its verdict at once. */
  submitted: boolean;
  amount: string;
  fee: string;
  unit: FeeUnit;
  flags: Flags;
  input: OfferInput;
  /** A group id (?org=) when the page should use that group's Confirmed cash. Null when missing or not id-shaped. */
  org: string | null;
  /** True when the link came from a sample offer button, so the verdict is labeled "Example". */
  example: boolean;
}

const first = (v: string | string[] | undefined): string => (Array.isArray(v) ? v[0] ?? "" : v ?? "").slice(0, MAX_FIELD);

export function readCheckForm(sp: SearchParams): CheckForm {
  const amount = first(sp.amount).trim();
  const fee = first(sp.fee).trim();
  const unit: FeeUnit = unitFromText(fee, first(sp.unit) === "usd" ? "usd" : "pct");
  const flags = Object.fromEntries(FLAG_KEYS.map((k: FlagKey) => [k, first(sp[k]) === "1"])) as Flags;
  const submitted = first(sp.go) === "1" || fee !== "" || FLAG_KEYS.some((k) => flags[k] === true);
  return { submitted, amount, fee, unit, flags, input: { amount, fee, feeUnit: unit, flags },
    org: cleanOrgId(sp.org), example: first(sp.ex) === "1" };
}

/** Link to the checker with the amount filled in (two decimals, no "$"), and the group id when known. */
export function checkHref(base: "/check" | "/es/check", dollars: number, org?: string | null): string {
  const q = new URLSearchParams();
  if (Number.isFinite(dollars) && dollars > 0) q.set("amount", (Math.round(dollars * 100) / 100).toFixed(2));
  const id = cleanOrgId(org ?? undefined);
  if (id) q.set("org", id);
  const s = q.toString();
  return s ? `${base}?${s}` : base;
}

/** Link to the printable claim packet for one group. */
export function packetHref(lang: "en" | "es", org: string): string {
  return `${lang === "es" ? "/es" : ""}/check/packet?org=${encodeURIComponent(org)}`;
}
