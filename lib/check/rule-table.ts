// The checker's whole rule table, built from the same constants the checker runs on (rules.ts), so the page can never
// drift from the code. Words are English + Spanish. Fee rules are listed first, then the seven "did they" boxes.
import { CAP_PCT, FLAG_KEYS, FLAG_RULES, type FindingId, type Severity } from "./rules";
import type { SourceId } from "./sources";
import { findingText, wordsFor, type Lang } from "./words";

export interface RuleRow {
  id: FindingId;
  severity: Severity;
  /** "What I look for", in plain words. */
  look: string;
  /** What the checker says when it sees it. */
  says: string;
  sources: readonly SourceId[];
}

const FEE_LOOK: Readonly<Record<Lang, Readonly<Record<string, string>>>> = {
  en: {
    fee_over_cap: `A fee over ${CAP_PCT}% of the money`,
    fee_over_amount: "A fee bigger than the money itself",
    fee_at_cap: `A fee of exactly ${CAP_PCT}%`,
    fee_under_cap: `A fee under ${CAP_PCT}%`,
    fee_zero: "No fee",
  },
  es: {
    fee_over_cap: `Una comisión de más del ${CAP_PCT}% del dinero`,
    fee_over_amount: "Una comisión más grande que el dinero",
    fee_at_cap: `Una comisión de exactamente el ${CAP_PCT}%`,
    fee_under_cap: `Una comisión de menos del ${CAP_PCT}%`,
    fee_zero: "Sin comisión",
  },
};

const FEE_RULES: readonly { id: FindingId; severity: Severity; sources: readonly SourceId[] }[] = [
  { id: "fee_over_cap", severity: "stop", sources: ["ccp1582_cap"] },
  { id: "fee_over_amount", severity: "stop", sources: ["ccp1582_cap"] },
  { id: "fee_at_cap", severity: "info", sources: ["ccp1582_cap", "sco_free"] },
  { id: "fee_under_cap", severity: "info", sources: ["ccp1582_cap", "sco_free"] },
  { id: "fee_zero", severity: "info", sources: ["sco_free"] },
];

const FEE_SAYS: Readonly<Record<Lang, Readonly<Record<string, string>>>> = {
  en: {
    fee_over_cap: `Stop. A finder may charge no more than ${CAP_PCT}%. I show how many dollars the fee is over.`,
    fee_over_amount: "Stop. You would end up with nothing.",
    fee_at_cap: "Good to know. It is the most the law allows, and claiming yourself is free.",
    fee_under_cap: "Good to know. It is allowed, but claiming yourself is still free.",
    fee_zero: "Good to know. No fee is fine, and claiming yourself is free too.",
  },
  es: {
    fee_over_cap: `Alto. Un buscador no puede cobrar más del ${CAP_PCT}%. Muestro por cuántos dólares se pasa la comisión.`,
    fee_over_amount: "Alto. Usted se quedaría sin nada.",
    fee_at_cap: "Es bueno saberlo. Es lo máximo que permite la ley, y reclamarlo usted mismo es gratis.",
    fee_under_cap: "Es bueno saberlo. Está permitido, pero reclamarlo usted mismo sigue siendo gratis.",
    fee_zero: "Es bueno saberlo. Sin comisión está bien, y reclamarlo usted mismo también es gratis.",
  },
};

export function ruleTable(lang: Lang): readonly RuleRow[] {
  const w = wordsFor(lang);
  const fees = FEE_RULES.map((r): RuleRow => ({ ...r, look: FEE_LOOK[lang][r.id], says: FEE_SAYS[lang][r.id] }));
  const flags = FLAG_KEYS.map((k): RuleRow => ({
    id: k, severity: FLAG_RULES[k].severity, sources: FLAG_RULES[k].sources, look: w.flags[k],
    says: findingText({ id: k, severity: FLAG_RULES[k].severity, sources: FLAG_RULES[k].sources, values: {} }, lang),
  }));
  return [...fees, ...flags];
}
