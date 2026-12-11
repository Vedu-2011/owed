// The words on the share cards (Open Graph images): one per group page and one statewide card for the home pages.
// Pure functions, so every number and sentence has a unit test. Amounts are what the State's file says, in whole cents;
// a Likely amount is always labeled Likely, and the statewide number counts Confirmed matches only.
import type { OrgResult } from "@/lib/schema";
import { formatDollars, headline } from "@/lib/ui/money";
import type { Lang } from "@/lib/ui/strings";
import { tellFacts, type TellStatus } from "@/lib/ui/tell-group";

export type DataSource = "sample" | "live";
export type CardTone = "green" | "amber" | "gray";

export interface GroupCard {
  kicker: string;
  /** "" when there is no amount to show (can't tell, or all paid out). */
  amount: string;
  /** "for" / "para" between the amount and the name; "property (not cash) for" when the records have no cash; "" otherwise. */
  joiner: string;
  name: string;
  place: string;
  badge: string;
  tone: CardTone;
  foot: string;
}

export interface StateCard {
  kicker: string;
  amount: string;
  line: string;
  badge: string;
  foot: string;
}

interface CardWords {
  kicker: Record<TellStatus, string>;
  joiner: string;
  /** Joiner when a Confirmed or Likely group's records have no cash amount (property, not cash). */
  noCash: string;
  badge: Record<TellStatus, string>;
  fileLine: (date: string) => string;
  practice: string;
  place: (city: string) => string;
  foot: string;
  stateKicker: string;
  stateLine: (n: string) => string;
  stateEmpty: string;
  stateBadge: string;
  alt: { group: string; home: string };
}

const EN: CardWords = {
  kicker: {
    confirmed: "California's State Controller is holding",
    likely: "California's State Controller may be holding",
    maybe: "The State has records that might belong to",
    paid: "The State already paid out what it held for",
  },
  joiner: "for",
  noCash: "property (not cash) for",
  badge: { confirmed: "Confirmed match", likely: "Likely match, not proven", maybe: "Can't tell yet", paid: "Already paid out" },
  fileLine: (d) => `State file ${d}`,
  practice: "Practice data, made-up groups",
  place: (c) => (c ? `${c}, California` : "California"),
  foot: "Claiming is free on the State's site. Never pay anyone to claim.",
  stateKicker: "California's State Controller is holding",
  stateLine: (n) => `for ${n} California nonprofits`,
  stateEmpty: "Find money the State is holding for your nonprofit",
  stateBadge: "Confirmed matches only",
  alt: {
    group: "How much California's State Controller is holding for this group, from Owed",
    home: "How much California's State Controller is holding for California nonprofits, from Owed",
  },
};

const ES: CardWords = {
  kicker: {
    confirmed: "El Contralor del Estado de California guarda",
    likely: "El Contralor del Estado de California podría guardar",
    maybe: "El Estado tiene registros que podrían ser de",
    paid: "El Estado ya pagó lo que guardaba para",
  },
  joiner: "para",
  noCash: "bienes (no dinero en efectivo) para",
  badge: { confirmed: "Coincidencia confirmada", likely: "Coincidencia probable, no comprobada", maybe: "Aún no se sabe", paid: "Ya pagado" },
  fileLine: (d) => `Archivo del Estado del ${d}`,
  practice: "Datos de práctica, grupos inventados",
  place: (c) => (c ? `${c}, California` : "California"),
  foot: "Reclamar es gratis en el sitio del Estado. Nunca le pague a nadie para reclamar.",
  stateKicker: "El Contralor del Estado de California guarda",
  stateLine: (n) => `para ${n} organizaciones sin fines de lucro de California`,
  stateEmpty: "Encuentre el dinero que el Estado guarda para su organización",
  stateBadge: "Solo coincidencias confirmadas",
  alt: {
    group: "Cuánto guarda el Contralor del Estado de California para este grupo, de Owed",
    home: "Cuánto guarda el Contralor del Estado de California para organizaciones sin fines de lucro, de Owed",
  },
};

export const CARD_WORDS: Record<Lang, CardWords> = { en: EN, es: ES };

/** "2026-12-02" → "Dec 2, 2026" / "2 dic 2026" (calendar date, no time zone shift). Short, so the badge fits one line. */
export function shortDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(lang === "es" ? "es-US" : "en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

const TONE: Record<TellStatus, CardTone> = { confirmed: "green", likely: "amber", maybe: "gray", paid: "gray" };

function badgeText(w: CardWords, label: string, date: string, source: DataSource): string {
  return [source === "sample" ? w.practice : null, label, w.fileLine(date)].filter(Boolean).join(" · ");
}

/** The share card for one group page. */
export function groupCard(result: OrgResult, lang: Lang, source: DataSource): GroupCard {
  const w = CARD_WORDS[lang];
  const facts = tellFacts(result);
  const main = facts.status === "confirmed" ? facts.confirmed : facts.status === "likely" ? facts.likely : 0;
  const amount = Math.round(main * 100) > 0 ? formatDollars(main, { cents: true }) : "";
  return {
    kicker: w.kicker[facts.status],
    amount,
    joiner: amount ? w.joiner : facts.status === "confirmed" || facts.status === "likely" ? w.noCash : "",
    name: result.org.name,
    place: w.place(result.org.city),
    badge: badgeText(w, w.badge[facts.status], shortDate(result.fileDate, lang), source),
    tone: TONE[facts.status],
    foot: w.foot,
  };
}

/** The statewide share card for the home pages: Confirmed matches only, same math as the home headline. */
export function stateCard(results: readonly OrgResult[], fileDate: string, lang: Lang, source: DataSource): StateCard {
  const w = CARD_WORDS[lang];
  const top = headline([...results]);
  const date = shortDate(fileDate, lang);
  if (top.orgCount === 0) return { kicker: "", amount: "", line: w.stateEmpty, badge: badgeText(w, "", date, source), foot: w.foot };
  return {
    kicker: w.stateKicker,
    amount: formatDollars(top.dollars),
    line: w.stateLine(top.orgCount.toLocaleString("en-US")),
    badge: badgeText(w, w.stateBadge, date, source),
    foot: w.foot,
  };
}

/** Big names get smaller type so the card never cuts them off. */
export function nameSize(name: string): number {
  if (name.length <= 28) return 60;
  if (name.length <= 48) return 50;
  if (name.length <= 72) return 40;
  return 34;
}
