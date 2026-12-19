// Words and numbers for the per-page share cards (/check, /insights, /research, /explore, /ok and their Spanish pages).
// Every number is read from the published data files; nothing is typed by hand. Pure: no file reads here.
import { formatDollars, formatDate } from "@/lib/ui/money";
import type { Lang } from "@/lib/ui/strings";

export type PageKey = "check" | "insights" | "research" | "explore" | "ok";

export interface PageCardData {
  nonprofitsChecked: number | null;
  ca: { groups: number; properties: number; cash: number; fileDate: string } | null;
  research: { orgs: number; confirmedOrgs: number; rate: number; fileDate: string } | null;
  ok: { orgs: number; dollars: number; fileDate: string } | null;
}

export interface PageCard {
  kicker: string;
  amount: string;
  line: string;
  badge: string;
  foot: string;
  alt: string;
}

const FOOT: Record<Lang, string> = {
  en: "Owed is not the State. Claiming is free. Never pay anyone to claim.",
  es: "Owed no es el Estado. Reclamar es gratis. Nunca le pague a nadie para reclamar.",
};

const NUM = (n: number, lang: Lang): string => n.toLocaleString(lang === "es" ? "es-US" : "en-US");
const asOf = (iso: string, lang: Lang): string => (lang === "es" ? `Datos del ${formatDate(iso, "es")}` : `Data from ${formatDate(iso, "en")}`);

/** A card that never crashes: if its data file is missing, it falls back to plain words with no number. */
function plain(lang: Lang, kicker: string, line: string): PageCard {
  return { kicker, amount: "", line, badge: "", foot: FOOT[lang], alt: `Owed: ${line}` };
}

export function pageCard(page: PageKey, data: PageCardData, lang: Lang): PageCard {
  const es = lang === "es";
  const foot = FOOT[lang];
  switch (page) {
    case "check": {
      const kicker = es ? "Revise un grupo" : "Check one group";
      const line = es ? "organizaciones de California revisadas. Busque la suya por nombre." : "California nonprofits checked. Look yours up by name.";
      if (data.nonprofitsChecked === null || !data.ca) return plain(lang, kicker, es ? "Busque su organización por nombre." : "Look up your nonprofit by name.");
      const amount = NUM(data.nonprofitsChecked, lang);
      return { kicker, amount, line, badge: asOf(data.ca.fileDate, lang), foot, alt: `Owed: ${amount} ${line}` };
    }
    case "insights": {
      const kicker = es ? "Dónde se pierde el dinero" : "Where nonprofit money gets lost";
      if (!data.ca) return plain(lang, kicker, es ? "Lo que el Estado guarda para organizaciones." : "What the State is holding for nonprofits.");
      const amount = formatDollars(data.ca.cash);
      const line = es ? `guardado para ${NUM(data.ca.groups, lang)} grupos de California` : `held for ${NUM(data.ca.groups, lang)} California groups`;
      return { kicker, amount, line, badge: asOf(data.ca.fileDate, lang), foot, alt: `Owed: ${amount} ${line}` };
    }
    case "research": {
      const kicker = es ? "¿Quién se queda atrás?" : "Who is left behind?";
      const r = data.research;
      if (!r || r.rate <= 0) return plain(lang, kicker, es ? "Qué organizaciones tienen dinero esperando." : "Which nonprofits have money waiting.");
      const amount = es ? `1 de cada ${NUM(Math.round(1 / r.rate), lang)}` : `1 in ${NUM(Math.round(1 / r.rate), lang)}`;
      const line = es
        ? `organizaciones tiene dinero esperando (${NUM(r.confirmedOrgs, lang)} de ${NUM(r.orgs, lang)})`
        : `California nonprofits has money waiting (${NUM(r.confirmedOrgs, lang)} of ${NUM(r.orgs, lang)})`;
      return { kicker, amount, line, badge: asOf(r.fileDate, lang), foot, alt: `Owed: ${amount} ${line}` };
    }
    case "explore": {
      const kicker = es ? "Explore los datos" : "Explore the data";
      if (!data.ca) return plain(lang, kicker, es ? "Ordene y descargue la tabla." : "Sort and download the table.");
      const amount = NUM(data.ca.properties, lang);
      const line = es ? `pagos guardados para ${NUM(data.ca.groups, lang)} grupos. Ordénelos y descárguelos.` : `payments held for ${NUM(data.ca.groups, lang)} groups. Sort them and download them.`;
      return { kicker, amount, line, badge: asOf(data.ca.fileDate, lang), foot, alt: `Owed: ${amount} ${line}` };
    }
    case "ok": {
      const kicker = es ? "Oklahoma" : "Oklahoma";
      if (!data.ok) return plain(lang, kicker, es ? "Dinero que Oklahoma guarda para organizaciones." : "Money Oklahoma is holding for charities.");
      const amount = formatDollars(data.ok.dollars);
      const line = es ? `que Oklahoma guarda para ${NUM(data.ok.orgs, lang)} organizaciones` : `Oklahoma is holding for ${NUM(data.ok.orgs, lang)} charities`;
      return { kicker, amount, line, badge: asOf(data.ok.fileDate, lang), foot, alt: `Owed: ${amount} ${line}` };
    }
  }
}
