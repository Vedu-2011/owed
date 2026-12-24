// "Is this offer fair?" — pure rules, no AI. Money is worked out in whole cents.
// Every finding names the source it rests on (lib/check/sources.ts). Words live in lib/check/words.ts.
import type { SourceId } from "./sources";

/** California's cap on a finder's fee: 10% of the recovered property (CCP §1582). */
export const CAP_PCT = 10;
/** Biggest amount the form takes (well above any one Owed group). Bigger = an input mistake. */
export const MAX_AMOUNT = 100_000_000;
/** Biggest fee percent the form takes. Over 100% is allowed (it gets its own finding), past this is a typo. */
export const MAX_FEE_PCT = 1000;

export type FeeUnit = "pct" | "usd";
export type Severity = "stop" | "warn" | "info";
export type Verdict = "stop" | "careful" | "ok" | "unknown";

export const FLAG_KEYS = ["upfront", "bank", "ssn", "rush", "onlyThem", "signFirst", "saysState"] as const;
export type FlagKey = (typeof FLAG_KEYS)[number];
export type Flags = Readonly<Partial<Record<FlagKey, boolean>>>;

export interface OfferInput {
  /** Money the State holds for you, in dollars. Text like "$1,234.50" or "$1.234,50" is fine. */
  amount?: number | string | null;
  /** The finder's fee, as a percent ("15", "15%") or dollars ("$500"), per feeUnit. */
  fee?: number | string | null;
  feeUnit?: FeeUnit;
  flags?: Flags;
  /** Confirmed cash the State lists for this group, in cents, when the check is about a known group. */
  listedCents?: number | null;
  /** Set when my own accuracy check did not agree with this group's match. */
  doubt?: "wrong" | "unsure" | null;
}

export type FindingId =
  | "fee_over_cap"
  | "fee_over_amount"
  | "fee_at_cap"
  | "fee_under_cap"
  | "fee_zero"
  | "fee_unknown"
  | "amount_over_listed"
  /** The group's match is one my own accuracy check called wrong, or could not confirm. */
  | "match_wrong"
  | "match_unsure"
  | FlagKey;

export interface Finding {
  id: FindingId;
  severity: Severity;
  sources: readonly SourceId[];
  /** Numbers the sentence needs (cents or percent). */
  values: Readonly<{ feePct?: number; feeCents?: number; capCents?: number; overCents?: number; amountCents?: number; listedCents?: number }>;
}

export type InputError = "amount_bad" | "amount_negative" | "amount_too_big" | "fee_bad" | "fee_negative" | "fee_too_big";

export interface Keep {
  /** Claim it yourself: you keep all of it. */
  yourselfCents: number;
  /** The most a finder may legally charge (10%, rounded down to the cent so it never goes over). */
  capCents: number;
  /** What you keep if the finder charges the full 10%. */
  atCapCents: number;
  /** What you keep with this finder's fee (never below 0). Null when no fee was given. */
  withFinderCents: number | null;
}

export interface CheckResult {
  errors: readonly InputError[];
  amountCents: number | null;
  feeCents: number | null;
  /** Fee as a percent of the amount, two decimals. Null when it can't be worked out. */
  feePct: number | null;
  keep: Keep | null;
  findings: readonly Finding[];
  verdict: Verdict;
}

/**
 * Percents and plain numbers ("10.004" stays 10.004; dollars go through parseMoney).
 * "$1,234.50" / " 1234.5 " / 1234.5 → 1234.5. Empty → null. Anything else → NaN.
 * Commas: "2,500" and "1,234.56" are thousands; "12,5" or "2,50" (Spanish style) is a decimal comma.
 */
export function parseNumber(raw: number | string | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : Number.NaN;
  let cleaned = raw.trim().replace(/^\$/, "").replace(/%$/, "").trim();
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(cleaned)) cleaned = cleaned.replace(/,/g, "");
  else if (/^-?\d+,\d{1,2}$/.test(cleaned)) cleaned = cleaned.replace(",", ".");
  if (cleaned === "") return null;
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return Number.NaN;
  return Number(cleaned);
}

/** Spaces that people type between thousands: plain, no-break, thin, narrow no-break. */
const THOUSANDS_SPACE = /[ \u00a0\u2009\u202f]/g;

/**
 * Dollars as text → number. Reads the US way (12,400.00), the Spanish way (12.400,00) and spaces (12 400).
 * Three digits after the only dot or comma are thousands ("12.400" is 12400), because money has two decimals.
 * Empty → null. Anything that does not fit one of these shapes → NaN, never a guess.
 */
export function parseMoney(raw: number | string | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === "number") return parseNumber(raw);
  const s = raw.trim().replace(/^(-?)\$\s*/, "$1").trim();
  if (s === "") return null;
  if (/^-?[1-9]\d{0,2}(,\d{3})+(\.\d{1,2})?$/.test(s)) return Number(s.replace(/,/g, ""));
  if (/^-?[1-9]\d{0,2}(\.\d{3})+(,\d{1,2})?$/.test(s)) return Number(s.replace(/\./g, "").replace(",", "."));
  if (/^-?[1-9]\d{0,2}([ \u00a0\u2009\u202f]\d{3})+([.,]\d{1,2})?$/.test(s)) {
    return Number(s.replace(THOUSANDS_SPACE, "").replace(",", "."));
  }
  if (/^-?(\d+([.,]\d{0,2})?|[.,]\d{1,2})$/.test(s)) return Number(s.replace(",", "."));
  return Number.NaN;
}

// toFixed first so 1.005 → 101 cents, not 100 (1.005 * 100 = 100.49999…).
const toCents = (dollars: number) => Math.round(Number((dollars * 100).toFixed(6)));

/** "$500" means dollars and "15%" means percent, whatever the unit buttons say. */
export function unitFromText(raw: OfferInput["fee"], picked: FeeUnit): FeeUnit {
  if (typeof raw !== "string") return picked;
  const t = raw.trim();
  if (t.startsWith("$")) return "usd";
  if (t.endsWith("%")) return "pct";
  return picked;
}

/** The most a finder may charge on this amount: 10%, rounded down so it is never over the cap. */
export function capCents(amountCents: number): number {
  return Math.floor((amountCents * CAP_PCT) / 100);
}

/** Dollars version for pages: the most a finder could charge on `dollars`. */
export function maxFinderFee(dollars: number): number {
  if (!Number.isFinite(dollars) || dollars <= 0) return 0;
  return capCents(toCents(dollars)) / 100;
}

function readAmount(raw: OfferInput["amount"]): { cents: number | null; error?: InputError } {
  const n = parseMoney(raw);
  if (n === null) return { cents: null };
  if (Number.isNaN(n)) return { cents: null, error: "amount_bad" };
  if (n < 0) return { cents: null, error: "amount_negative" };
  if (n > MAX_AMOUNT) return { cents: null, error: "amount_too_big" };
  return { cents: toCents(n) };
}

interface FeeRead { value: number | null; error?: InputError }

function readFee(raw: OfferInput["fee"], unit: FeeUnit): FeeRead {
  const n = unit === "usd" ? parseMoney(raw) : parseNumber(raw);
  if (n === null) return { value: null };
  if (Number.isNaN(n)) return { value: null, error: "fee_bad" };
  if (n < 0) return { value: null, error: "fee_negative" };
  if (unit === "pct" && n > MAX_FEE_PCT) return { value: null, error: "fee_too_big" };
  if (unit === "usd" && n > MAX_AMOUNT) return { value: null, error: "fee_too_big" };
  return { value: n };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

interface FeeFacts { feeCents: number | null; feePct: number | null; overCap: boolean | null; atCap: boolean }

/** Works out the fee in cents and percent. "Over the cap" is decided exactly, never from a rounded number. */
function feeFacts(amountCents: number | null, fee: number, unit: FeeUnit): FeeFacts {
  if (unit === "pct") {
    const feeCents = amountCents === null ? null : Math.floor(Number(((amountCents * fee) / 100).toFixed(6)));
    return { feeCents, feePct: round2(fee), overCap: fee > CAP_PCT, atCap: fee === CAP_PCT };
  }
  const feeCents = toCents(fee);
  if (amountCents === null || amountCents === 0) return { feeCents, feePct: null, overCap: null, atCap: false };
  // fee ≤ 10% of amount  ⇔  fee × 100 ≤ amount × 10, all in whole cents.
  const over = feeCents * 100 > amountCents * CAP_PCT;
  return { feeCents, feePct: round2((feeCents / amountCents) * 100), overCap: over, atCap: feeCents * 100 === amountCents * CAP_PCT };
}

function feeFindings(amountCents: number | null, fee: number | null, unit: FeeUnit): Finding[] {
  if (fee === null) return [{ id: "fee_unknown", severity: "info", sources: ["ccp1582_cap"], values: {} }];
  const f = feeFacts(amountCents, fee, unit);
  const cap = amountCents === null ? undefined : capCents(amountCents);
  const values = { feePct: f.feePct ?? undefined, feeCents: f.feeCents ?? undefined, capCents: cap, amountCents: amountCents ?? undefined };
  const out: Finding[] = [];
  if (f.feeCents !== null && amountCents !== null && amountCents > 0 && f.feeCents > amountCents) {
    out.push({ id: "fee_over_amount", severity: "stop", sources: ["ccp1582_cap"], values });
  }
  if (fee === 0) {
    out.push({ id: "fee_zero", severity: "info", sources: ["sco_free"], values });
  } else if (f.overCap === true) {
    const overCents = f.feeCents !== null && cap !== undefined ? Math.max(0, f.feeCents - cap) : undefined;
    out.push({ id: "fee_over_cap", severity: "stop", sources: ["ccp1582_cap"], values: { ...values, overCents } });
  } else if (f.atCap) {
    out.push({ id: "fee_at_cap", severity: "info", sources: ["ccp1582_cap", "sco_free"], values });
  } else if (f.overCap === false) {
    out.push({ id: "fee_under_cap", severity: "info", sources: ["ccp1582_cap", "sco_free"], values });
  } else {
    // A dollar fee with no amount: we can't tell the percent yet.
    out.push({ id: "fee_unknown", severity: "info", sources: ["ccp1582_cap"], values });
  }
  return out;
}

export const FLAG_RULES: Readonly<Record<FlagKey, { severity: Severity; sources: readonly SourceId[] }>> = {
  upfront: { severity: "stop", sources: ["ccp1582_upfront", "ftc_upfront"] },
  bank: { severity: "stop", sources: ["ftc_personal"] },
  ssn: { severity: "warn", sources: ["ftc_personal"] },
  rush: { severity: "warn", sources: ["sco_no_deadline", "ftc_pressure"] },
  onlyThem: { severity: "stop", sources: ["sco_free", "naupa_free"] },
  signFirst: { severity: "stop", sources: ["ccp1582_disclose"] },
  saysState: { severity: "stop", sources: ["sco_not_state", "ftc_fake_gov"] },
};

const SEVERITY_ORDER: Readonly<Record<Severity, number>> = { stop: 0, warn: 1, info: 2 };

/** Fee findings that tell us where the fee stands against the cap. */
const KNOWN_FEE: ReadonlySet<FindingId> = new Set(["fee_zero", "fee_under_cap", "fee_at_cap"]);

function verdictOf(findings: readonly Finding[]): Verdict {
  if (findings.some((f) => f.severity === "stop")) return "stop";
  if (findings.some((f) => f.severity === "warn")) return "careful";
  return findings.some((f) => KNOWN_FEE.has(f.id)) ? "ok" : "unknown";
}

/** The simple rule for a known group: any amount above the group's Confirmed total on the State's list gets a warning. */
function listedFindings(amountCents: number | null, listedCents: number | null | undefined): Finding[] {
  if (amountCents === null || !listedCents || amountCents <= listedCents) return [];
  return [{ id: "amount_over_listed", severity: "warn", sources: ["sco_free"], values: { amountCents, listedCents } }];
}

/**
 * A fee finding when I can't stand behind the amount (above the State's list, or a match my check did not agree with).
 * No dollars that sound like the group's money. A flat dollar fee also can't be turned into a percent of money I did not
 * find, so "under the limit" becomes "ask for the percent in writing". A fee over the limit still stops.
 */
function unprovenFee(f: Finding, unit: FeeUnit): Finding {
  if (unit === "usd" && (f.id === "fee_under_cap" || f.id === "fee_at_cap")) return { id: "fee_unknown", severity: "info", sources: ["ccp1582_cap"], values: {} };
  if (f.id === "fee_under_cap" || f.id === "fee_at_cap") return { ...f, values: { ...f.values, feeCents: undefined } };
  if (f.id === "fee_over_cap") return { ...f, values: { ...f.values, overCents: undefined } };
  return f;
}

/** Checks one finder's offer. Pure: same input, same answer. */
export function checkOffer(input: OfferInput): CheckResult {
  const unit = unitFromText(input.fee, input.feeUnit === "usd" ? "usd" : "pct");
  const amount = readAmount(input.amount);
  const fee = readFee(input.fee, unit);
  const errors = [amount.error, fee.error].filter((e): e is InputError => e !== undefined);
  const flags = input.flags ?? {};
  const flagFindings: Finding[] = FLAG_KEYS.filter((k) => flags[k] === true).map((k) => ({
    id: k, severity: FLAG_RULES[k].severity, sources: FLAG_RULES[k].sources, values: {},
  }));
  const overListed = listedFindings(amount.cents, input.listedCents);
  const doubted: Finding[] = input.doubt ? [{ id: `match_${input.doubt}`, severity: "warn", sources: ["sco_free"], values: {} }] : [];
  const unproven = overListed.length > 0 || doubted.length > 0;
  const feeFound = fee.error ? [] : feeFindings(amount.cents, fee.value, unit).map((f) => (unproven ? unprovenFee(f, unit) : f));
  const findings = [...doubted, ...overListed, ...feeFound, ...flagFindings]
    .map((f, i) => ({ f, i }))
    .sort((a, b) => SEVERITY_ORDER[a.f.severity] - SEVERITY_ORDER[b.f.severity] || a.i - b.i)
    .map(({ f }) => f);
  const facts = fee.value === null ? null : feeFacts(amount.cents, fee.value, unit);
  // No "you keep $X" on an amount I did not find on the State's list: that would promise money that may not exist.
  const keep: Keep | null = amount.cents === null || unproven ? null : {
    yourselfCents: amount.cents,
    capCents: capCents(amount.cents),
    atCapCents: amount.cents - capCents(amount.cents),
    withFinderCents: facts?.feeCents == null ? null : Math.max(0, amount.cents - facts.feeCents),
  };
  return {
    errors,
    amountCents: amount.cents,
    feeCents: facts?.feeCents ?? null,
    feePct: facts?.feePct ?? null,
    keep,
    findings,
    verdict: verdictOf(findings),
  };
}
