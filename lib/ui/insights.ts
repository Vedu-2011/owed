// /insights "Where nonprofit money gets lost": reads insights.json (sample or live, same switch as the rest of the site)
// and builds every sentence from the data. Nothing here types a number by hand.
import fs from "node:fs";
import path from "node:path";
import { InsightsSchema, type Insights } from "@/lib/schema/insights";
import { DATA_DIR } from "@/lib/ui/data";
import { plainType } from "@/lib/ui/home-data";
import { formatDollars } from "@/lib/ui/money";

type Lang = "en" | "es";

let cached: Insights | null | undefined;
/** The insights file, or null when this data folder has none yet (the page then says so plainly). */
export function readInsights(dir: string = DATA_DIR): Insights | null {
  if (dir === DATA_DIR && cached !== undefined) return cached;
  const file = path.join(dir, "insights.json");
  let out: Insights | null = null;
  if (fs.existsSync(file)) {
    try {
      const parsed = InsightsSchema.safeParse(JSON.parse(fs.readFileSync(file, "utf8")));
      if (parsed.success) out = parsed.data;
      else console.error(`insights.json does not match the contract: ${parsed.error.message}`);
    } catch (err) {
      console.error("insights.json could not be read", err);
    }
  }
  if (dir === DATA_DIR) cached = out;
  return out;
}

/** Whole-number percent; "less than 1%" for tiny shares so nothing reads as 0%. */
export function pct(part: number, whole: number, lang: Lang = "en"): string {
  if (whole <= 0 || part <= 0) return "0%";
  const p = (part / whole) * 100;
  if (p < 1) return lang === "es" ? "menos del 1%" : "less than 1%";
  return `${Math.round(p)}%`;
}

/** Lowercase a State label for use inside a sentence, but keep short all-caps words like "IRA" or "CD". */
export function softLower(label: string): string {
  return label.split(" ").map((w) => (/^[A-Z0-9.&/-]{2,}$/.test(w) ? w : w.toLowerCase())).join(" ");
}

const byCashDesc = <T extends { cash: number }>(xs: readonly T[]) => [...xs].sort((a, b) => b.cash - a.cash);

export interface BigSentence { lead: string; count: string | null }

/**
 * The one plain answer at the top. It leads with the COUNT view (what happens most often), because one huge payment can
 * hide the usual case. A second line gives the biggest dollar amount, and says "one payment" when it is just one.
 * Nothing here says "lost": a commission paid to a group is one payment, not proof of a loss.
 */
export function bigSentence(d: Insights, lang: Lang = "en"): BigSentence | null {
  const top = byCashDesc(d.byPropertyType).filter((t) => t.cash > 0)[0];
  if (!top || d.totals.cash <= 0) return null;
  const label = (t: (typeof d.byPropertyType)[number]) => softLower(lang === "es" ? t.labelEs : t.label);
  const byCount = [...d.byPropertyType].sort((a, b) => b.properties - a.properties || b.cash - a.cash)[0] ?? top;
  const es = lang === "es";
  const n = (x: number) => x.toLocaleString("en-US");
  const lead = es
    ? `Lo más común es ${label(byCount)}: ${n(byCount.properties)} de ${n(d.totals.properties)} pagos, ${formatDollars(byCount.cash)} en total.`
    : `The most common kind is ${label(byCount)}: ${n(byCount.properties)} of ${n(d.totals.properties)} payments, ${formatDollars(byCount.cash)} in all.`;
  if (byCount.code === top.code) return { lead, count: null };
  const share = pct(top.cash, d.totals.cash, lang);
  const total = formatDollars(d.totals.cash);
  const amount = es
    ? (top.properties === 1 ? `un solo pago de ${formatDollars(top.cash)}` : `${formatDollars(top.cash)} en ${n(top.properties)} pagos`)
    : (top.properties === 1 ? `one payment of ${formatDollars(top.cash)}` : `${formatDollars(top.cash)} in ${n(top.properties)} payments`);
  const count = es
    ? `La mayor suma en dólares es ${label(top)}: ${amount}, de ${total} (${share}).`
    : `The biggest dollar amount is ${label(top)}: ${amount}, out of ${total} (${share}).`;
  return { lead, count };
}

/**
 * The finder line. maxFeesAvoided is a CEILING (planner, Round 2): always "up to", always with the assumption beside it,
 * never called savings.
 */
export function finderLine(d: Insights, lang: Lang = "en"): string {
  const fee = formatDollars(d.finderFee.maxFeesAvoided);
  const cap = `${d.finderFee.capPct}%`;
  return lang === "es"
    ? `Si cada grupo usara un buscador al límite del ${cap}, los buscadores podrían quedarse con hasta ${fee}. Reclamar directamente con el Estado es gratis.`
    : `If every group used a finder at the ${cap} cap, finders could take up to ${fee}. Claiming straight from the State is free.`;
}

const countWord = (n: number, lang: Lang, en: [string, string], es: [string, string]) => {
  const [one, many] = lang === "es" ? es : en;
  return `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
};

/**
 * Honest note on the "other" holder kind: how much money comes from holders whose name doesn't say what they are.
 * Null when there is no "other" money.
 */
export function otherHolderNote(d: Insights, lang: Lang = "en"): string | null {
  const other = d.byHolderKind.find((k) => k.kind === "other");
  if (!other || other.cash <= 0 || d.totals.cash <= 0) return null;
  const raw = pct(other.cash, d.totals.cash, lang);
  const share = raw.charAt(0).toUpperCase() + raw.slice(1);
  const amount = formatDollars(other.cash);
  const n = countWord(other.properties, lang, ["payment", "payments"], ["pago", "pagos"]);
  return lang === "es"
    ? `${share} del dinero (${amount}, ${n}) viene de quienes tienen un nombre que no dice qué son. Por eso salen como «Otros». No adivino.`
    : `${share} of the money (${amount}, ${n}) comes from holders whose name doesn't say what they are. That's why they show as "Other". I don't guess.`;
}

export interface SpreadLines { middle: string; under500: string; /** Null when the biggest payment's share is 0 (nothing to say). */ biggest: string | null }

/**
 * Median vs average, small groups, and the biggest single payment, from the optional stats block.
 * Null when the file has no stats yet (older files).
 */
export function spreadLines(d: Insights, lang: Lang = "en"): SpreadLines | null {
  const st = d.stats;
  if (!st) return null;
  const median = formatDollars(st.medianGroupCash);
  const mean = formatDollars(st.meanGroupCash);
  const pulled = st.meanGroupCash > st.medianGroupCash;
  const small = countWord(st.groupsUnder500, lang, ["group", "groups"], ["grupo", "grupos"]);
  const of = d.totals.groups.toLocaleString("en-US");
  const share = st.topPropertyShare > 0 && st.topPropertyShare < 0.01
    ? (lang === "es" ? "menos del 1%" : "less than 1%")
    : `${Math.round(st.topPropertyShare * 100)}%`;
  const row = d.byPropertyType.find((t) => t.label === st.topPropertyTypeLabel);
  const label = softLower(lang === "es" && row ? row.labelEs : st.topPropertyTypeLabel);
  const alone = row?.properties === 1;
  const shareEs = share.startsWith("menos") ? share : `el ${share}`;
  if (lang === "es") {
    return {
      middle: `Al grupo del medio le deben ${median}. El promedio es ${mean}${pulled ? ", más alto porque unas pocas cantidades grandes lo suben" : ""}.`,
      under500: `A ${small} de ${of} ${st.groupsUnder500 === 1 ? "le" : "les"} deben menos de $500.`,
      biggest: st.topPropertyShare > 0 ? `Un solo pago (${label}) es ${shareEs} de todo el dinero.${alone ? " Es un pago, no un patrón." : ""}` : null,
    };
  }
  return {
    middle: `The middle group is owed ${median}. The average is ${mean}${pulled ? ", higher because a few big amounts pull it up" : ""}.`,
    under500: `${small} of ${of} ${st.groupsUnder500 === 1 ? "is" : "are"} owed under $500.`,
    biggest: st.topPropertyShare > 0 ? `One single payment (${label}) is ${share} of all the money.${alone ? " It is one payment, not a pattern." : ""}` : null,
  };
}

// ---------- "How a treasurer can stop this" ----------
// Each tip covers some property type codes (exact code, or a 2-letter family like "AC" = bank accounts).
// The page shows the tips that match the biggest types in the data, in that order, then the yearly check.

export type TipId = "accounts" | "uncashed" | "owedByBusiness" | "payouts" | "insurance" | "deposits" | "mail" | "yearly";
interface Tip { id: TipId; codes: readonly string[]; en: string; es: string }

export const TIPS: readonly Tip[] = [
  {
    id: "owedByBusiness", codes: ["MS08", "MS09", "CK13", "MS05", "MS07"],
    en: "When a business owes your group a refund or a payment, write it down and follow up until it comes. Tell every vendor when your address or treasurer changes.",
    es: "Cuando una empresa le debe a su grupo un reembolso o un pago, anótelo y pregunte hasta que llegue. Avise a cada proveedor cuando cambie su dirección o su tesorero.",
  },
  {
    id: "payouts", codes: ["MS02", "MS03", "MS04"],
    en: "If a partner pays your group a share of sales or fees, check each payout arrives. Ask them where they send it.",
    es: "Si un socio le paga a su grupo una parte de ventas o comisiones, revise que llegue cada pago. Pregúnteles a dónde lo mandan.",
  },
  {
    id: "accounts", codes: ["AC"],
    en: "Use every bank account at least once a year, even old ones. Close accounts you don't need and move the money.",
    es: "Use cada cuenta de banco al menos una vez al año, incluso las viejas. Cierre las que no necesite y pase el dinero.",
  },
  {
    id: "uncashed", codes: ["CK", "MS01"],
    en: "Deposit every check, cashier's check and money order the week it arrives. Checks that sit go to the State.",
    es: "Deposite cada cheque, cheque de caja y giro postal la misma semana que llegue. Los cheques que se quedan guardados terminan con el Estado.",
  },
  {
    id: "insurance", codes: ["IN"],
    en: "When an insurance claim or refund is paid, make sure the check reaches your current treasurer, not someone who left.",
    es: "Cuando le paguen un reclamo o reembolso de seguro, asegúrese de que el cheque llegue a su tesorero actual, no a alguien que ya se fue.",
  },
  {
    id: "deposits", codes: ["UT", "CT", "MS10", "MS11"],
    en: "Ask for your deposit back when you stop using a utility, a hall or a court filing.",
    es: "Pida que le devuelvan su depósito cuando deje de usar un servicio, un salón o un trámite de la corte.",
  },
  {
    id: "mail", codes: ["MS17", "MS16"],
    en: "Forward mail from every old address for a year, and open all mail sent to the group.",
    es: "Reenvíe el correo de cada dirección vieja por un año, y abra todo el correo que llegue para el grupo.",
  },
];
const YEARLY: Tip = {
  id: "yearly", codes: [],
  en: "Once a year, search your group's name on the State Controller's site. It's free and takes two minutes.",
  es: "Una vez al año, busque el nombre de su grupo en el sitio del Contralor del Estado. Es gratis y toma dos minutos.",
};

/** The tip for one property type code: exact code first, then its 2-letter family. Null when no tip fits. */
export function tipFor(code: string): Tip | null {
  return TIPS.find((t) => t.codes.includes(code)) ?? TIPS.find((t) => t.codes.includes(code.slice(0, 2))) ?? null;
}

export interface ShownTip { id: TipId; text: string; because: string | null }

/**
 * Tips for the most common property types (by number of payments, then dollars), no repeats, at most `max`, always ending
 * with the yearly check. Ranked by count so one huge payment (one group's commission) never leads as if it were a pattern.
 */
export function treasurerTips(d: Insights, lang: Lang = "en", lookAt = 6, max = 4): ShownTip[] {
  const out: ShownTip[] = [];
  const byCount = [...d.byPropertyType].filter((t) => t.properties > 0)
    .sort((a, b) => b.properties - a.properties || b.cash - a.cash);
  for (const t of byCount.slice(0, lookAt)) {
    const tip = tipFor(t.code);
    if (!tip || out.some((o) => o.id === tip.id) || out.length >= max) continue;
    const label = lang === "es" ? t.labelEs : t.label;
    const n = t.properties.toLocaleString("en-US");
    const because = lang === "es"
      ? `El porqué: ${n} ${t.properties === 1 ? "pago" : "pagos"} (${formatDollars(t.cash)}) en «${label}».`
      : `Why: ${n} ${t.properties === 1 ? "payment" : "payments"} (${formatDollars(t.cash)}) in "${label}".`;
    out.push({ id: tip.id, text: lang === "es" ? tip.es : tip.en, because });
  }
  out.push({ id: YEARLY.id, text: lang === "es" ? YEARLY.es : YEARLY.en, because: null });
  return out;
}

/**
 * The kind of money in the page's language: the Spanish label from insights.json when the code has one,
 * otherwise the State's own English words. `lang` is the language of the text, for the lang attribute.
 */
export function typeName(type: string, lang: Lang, d: Insights | null = readInsights()): { text: string; lang: Lang } {
  const code = type.split(":")[0].trim();
  const es = lang === "es" ? d?.byPropertyType.find((t) => t.code === code)?.labelEs : undefined;
  return es ? { text: es, lang: "es" } : { text: plainType(type), lang: "en" };
}
