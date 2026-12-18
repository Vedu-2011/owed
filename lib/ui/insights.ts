// /insights "Where nonprofit money gets lost": reads insights.json (sample or live, same switch as the rest of the site)
// and builds every sentence from the data. Nothing here types a number by hand.
import fs from "node:fs";
import path from "node:path";
import { InsightsSchema, type Insights } from "@/lib/schema/insights";
import { DATA_DIR } from "@/lib/ui/data";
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
 * The one plain answer at the top of the page. "Most" is only said when the top type really is over half the money.
 * When the top type is only a few payments, a second line says what is most common by count, so one huge payment
 * can't paint the whole picture.
 */
export function bigSentence(d: Insights, lang: Lang = "en"): BigSentence | null {
  const types = byCashDesc(d.byPropertyType).filter((t) => t.cash > 0);
  const top = types[0];
  if (!top || d.totals.cash <= 0) return null;
  const label = (t: (typeof types)[number]) => softLower(lang === "es" ? t.labelEs : t.label);
  const share = pct(top.cash, d.totals.cash, lang);
  const amount = formatDollars(top.cash);
  const total = formatDollars(d.totals.cash);
  const most = top.cash * 2 > d.totals.cash;
  const lead = lang === "es"
    ? `${most ? "La mayor parte" : "La parte más grande"} del dinero que pierden las organizaciones sin fines de lucro es ${label(top)}: ${amount} de ${total} (${share}).`
    : `${most ? "Most" : "The biggest share"} of the money nonprofits lose is ${label(top)}: ${amount} of ${total} (${share}).`;

  const byCount = [...d.byPropertyType].sort((a, b) => b.properties - a.properties || b.cash - a.cash)[0];
  const fewPayments = top.properties <= 3;
  if (!fewPayments || !byCount || byCount.code === top.code) return { lead, count: null };
  const n = top.properties;
  const count = lang === "es"
    ? `Eso viene de solo ${n === 1 ? "un pago" : `${n} pagos`}. Lo que más se repite es ${label(byCount)}: ${byCount.properties} de ${d.totals.properties} pagos.`
    : `That is just ${n === 1 ? "one payment" : `${n} payments`}. The most common kind is ${label(byCount)}: ${byCount.properties} of ${d.totals.properties} payments.`;
  return { lead, count };
}

/** "Paying a finder up to 10% would cost these groups up to $X", from finderFee (worked out by the pipeline). */
export function finderLine(d: Insights, lang: Lang = "en"): string {
  const fee = formatDollars(d.finderFee.maxFeesAvoided);
  const cap = `${d.finderFee.capPct}%`;
  return lang === "es"
    ? `Pagarle a un buscador hasta el ${cap} les costaría a estos grupos hasta ${fee}. Reclamar directamente con el Estado es gratis.`
    : `Paying a finder up to ${cap} would cost these groups up to ${fee}. Claiming straight from the State is free.`;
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

/** Tips for the biggest property types (by dollars), no repeats, at most `max`, always ending with the yearly check. */
export function treasurerTips(d: Insights, lang: Lang = "en", lookAt = 6, max = 4): ShownTip[] {
  const out: ShownTip[] = [];
  for (const t of byCashDesc(d.byPropertyType).slice(0, lookAt)) {
    const tip = tipFor(t.code);
    if (!tip || out.some((o) => o.id === tip.id) || out.length >= max) continue;
    const label = lang === "es" ? t.labelEs : t.label;
    const because = lang === "es"
      ? `Por qué: ${formatDollars(t.cash)} están en «${label}».`
      : `Why: ${formatDollars(t.cash)} is in "${label}".`;
    out.push({ id: tip.id, text: lang === "es" ? tip.es : tip.en, because });
  }
  out.push({ id: YEARLY.id, text: lang === "es" ? YEARLY.es : YEARLY.en, because: null });
  return out;
}
