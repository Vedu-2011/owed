// Words for the home page and the group page, in English and Spanish. Same keys, same meaning.
// Spanish was written by AI and is checked by code tests only (same keys, same safety line).
import type { Property, Tier } from "@/lib/schema";

export type Lang = "en" | "es";

interface TierText { label: string; title: string; note: string }

export interface UiStrings {
  home: string; // link target for "Owed" and "search again"
  orgBase: string; // "/org" or "/es/org"
  switchLink: { label: string; href: (path: string) => string };
  safetyLine: string;
  practiceTitle: string;
  practiceBody: string;
  headlineRest: (count: string) => string;
  headlineWords: string;
  biggestLine: (dollars: string, percent: string) => string;
  likelyLine: (dollars: string, groups: string) => string;
  cantTellLine: (dollars: string, groups: string) => string;
  practiceFileBefore: string;
  liveBefore: string;
  searchTitle: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchButton: string;
  none: (q: string) => string;
  found: (n: number, q: string) => string;
  back: string;
  alsoListed: string;
  held: { practice: string; live: string; tail: string };
  noStrong: string;
  plusLikely: (hasSure: boolean, dollars: string) => string;
  fileDated: { practice: string; live: string };
  tiers: Record<Tier, TierText>;
  claim: Record<Property["claimState"], string | null>;
  noAmount: string;
  notCash: (type: string) => string;
  kind: string; reportedBy: string; reportedOn: string; notGiven: string; recordName: string;
  propertyId: { practice: string; live: string };
  whyCant: string; whyOther: string;
  notUsTitle: string; notUsBody: string;
  notUsButton: string; notUsThanks: string; notUsFail: string; notUsNet: string;
  notUsCount: (n: number) => string;
  skip: string;
  howTitle: string; howBody: string; howButton: string;
  claimHref: string;
}

export const UI_EN: UiStrings = {
  home: "/", orgBase: "/org",
  switchLink: { label: "Español", href: (p) => `/es${p === "/" ? "" : p}` },
  safetyLine: "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.",
  practiceTitle: "Practice data.",
  practiceBody: "Every group on this page is made up so I can test the site. Real results come soon.",
  headlineRest: (c) => ` found for ${c} charities and PTAs`,
  headlineWords: "These are Confirmed matches: same name, same town, and the same ZIP code or street.",
  biggestLine: (d, p) => `The biggest single group holds ${d} of this (${p}%).`,
  likelyLine: (d, g) => `${d} more may belong to ${g}; I didn't count it.`,
  cantTellLine: (d, g) => `${d} more is a maybe for ${g}; I can't tell, so I didn't count it.`,
  practiceFileBefore: "Practice numbers from made-up groups, so I can test the site. Practice file dated",
  liveBefore: "California is holding this money for them. I only count Confirmed matches. From the State Controller's file dated",
  searchTitle: "Is your group owed money?",
  searchLabel: "Charity, PTA, booster club or town",
  searchPlaceholder: "Type a group name or a town",
  searchButton: "Search",
  none: (q) => `Nothing found for "${q}". Try one word from the name, or the town.`,
  found: (n, q) => `${n} ${n === 1 ? "group" : "groups"} found for "${q}".`,
  back: "← Search again",
  alsoListed: "Also listed as",
  held: { practice: "Practice amount held", live: "California is holding", tail: "for this group, in Confirmed matches." },
  noStrong: "No confirmed match is still held for this group. Look at the other matches below.",
  plusLikely: (s, d) => `${s ? "Plus" : "There is"} ${d} that is likely theirs.`,
  fileDated: { practice: "Practice file dated", live: "From the State Controller's file dated" },
  tiers: {
    confirmed: { label: "Confirmed match", title: "The records match this group", note: "The name and the address agree. The State Controller still checks every claim and decides." },
    likely: { label: "Likely match", title: "Probably yours", note: "Very close, but not proven. Check the details before you claim." },
    cant_tell: { label: "Possible — check it yourself", title: "Maybe yours — I can't tell", note: "I can't tell if this is your group. Look it up yourself on the State Controller's site." },
  },
  claim: { none: null, unknown: null, pending: "Someone has already started a claim for this.", paid: "This has already been paid out." },
  noAmount: "No dollar amount",
  notCash: (t) => `This is ${t.toLowerCase()}, not cash.`,
  kind: "Kind", reportedBy: "Reported by", reportedOn: "Reported on", notGiven: "Not given", recordName: "Name on the state's record",
  propertyId: { practice: "Property ID (made up)", live: "State's property ID" },
  whyCant: "What I found", whyOther: "Why I think this is you",
  notUsTitle: "Is this not your group?", notUsBody: "If these matches are about a different group, tell me. I keep a count, and a scrambled code for one day so nobody is counted twice.",
  notUsButton: "This isn't my group", notUsThanks: "Thank you. I counted it. I did not save your name or address.",
  notUsFail: "Something went wrong. Please try again.", notUsNet: "I could not reach the site. Please try again.",
  notUsCount: (n) => `${n.toLocaleString("en-US")} ${n === 1 ? "person" : "people"} said this isn't them.`,
  skip: "Skip to main content",
  howTitle: "How to get this money",
  howBody: "Claiming is free. You do it on ClaimIt, the State Controller's own website. Keep the property IDs shown above handy. I show you each step.",
  howButton: "See the 3 steps to claim",
  claimHref: "/claim",
};

export const UI_ES: UiStrings = {
  home: "/es", orgBase: "/es/org",
  switchLink: { label: "English", href: (p) => p.replace(/^\/es/, "") || "/" },
  safetyLine: "Owed no es el Estado. Reclamar es gratis en el sitio del Contralor del Estado. Nunca le pague a nadie para reclamar.",
  practiceTitle: "Datos de práctica.",
  practiceBody: "Todos los grupos de esta página son inventados para probar el sitio. Los resultados reales llegan pronto.",
  headlineRest: (c) => ` encontrados para ${c} organizaciones benéficas y PTA`,
  headlineWords: "Son coincidencias Confirmadas: mismo nombre, misma ciudad y mismo código postal o calle.",
  biggestLine: (d, p) => `El grupo más grande tiene ${d} de esto (${p}%).`,
  likelyLine: (d, g) => `Otros ${d} podrían ser de ${g}; no los cuento.`,
  cantTellLine: (d, g) => `Otros ${d} son un quizás para ${g}; no puedo saberlo, así que no los cuento.`,
  practiceFileBefore: "Números de práctica de grupos inventados, para probar el sitio. Archivo de práctica con fecha del",
  liveBefore: "California guarda este dinero para ellos. Solo cuento coincidencias confirmadas. Del archivo del Contralor del Estado con fecha del",
  searchTitle: "¿A su grupo le deben dinero?",
  searchLabel: "Organización benéfica, PTA, club de apoyo o ciudad",
  searchPlaceholder: "Nombre de un grupo o ciudad",
  searchButton: "Buscar",
  none: (q) => `No encontré nada para "${q}". Pruebe con una palabra del nombre, o con la ciudad.`,
  found: (n, q) => `${n} ${n === 1 ? "grupo encontrado" : "grupos encontrados"} para "${q}".`,
  back: "← Buscar de nuevo",
  alsoListed: "También aparece como",
  held: { practice: "Cantidad de práctica guardada", live: "California está guardando", tail: "para este grupo, en coincidencias confirmadas." },
  noStrong: "Ya no hay una coincidencia confirmada guardada para este grupo. Vea las otras coincidencias abajo.",
  plusLikely: (s, d) => `${s ? "Además," : "Hay"} ${d} que probablemente es de ellos.`,
  fileDated: { practice: "Archivo de práctica con fecha del", live: "Del archivo del Contralor del Estado con fecha del" },
  tiers: {
    confirmed: { label: "Coincidencia confirmada", title: "Los registros coinciden con este grupo", note: "El nombre y la dirección coinciden. El Contralor del Estado igual revisa cada reclamo y decide." },
    likely: { label: "Coincidencia probable", title: "Probablemente es suyo", note: "Muy parecido, pero no comprobado. Revise los datos antes de reclamar." },
    cant_tell: { label: "Posible — revíselo usted", title: "Quizás es suyo — no puedo saberlo", note: "No puedo saber si es su grupo. Búsquelo usted en el sitio del Contralor del Estado." },
  },
  claim: { none: null, unknown: null, pending: "Alguien ya empezó un reclamo por esto.", paid: "Esto ya se pagó." },
  noAmount: "Sin cantidad en dólares",
  notCash: (t) => `Esto no es dinero en efectivo. Tipo: ${t}.`,
  kind: "Tipo", reportedBy: "Reportado por", reportedOn: "Reportado el", notGiven: "No se indica", recordName: "Nombre en el registro del Estado",
  propertyId: { practice: "ID de propiedad (inventado)", live: "ID de propiedad del Estado" },
  whyCant: "Lo que encontré", whyOther: "Por qué creo que es usted",
  notUsTitle: "¿Este no es su grupo?", notUsBody: "Si estas coincidencias son de otro grupo, avíseme. Guardo un conteo, y un código revuelto por un día para no contar a nadie dos veces.",
  notUsButton: "Este no es mi grupo", notUsThanks: "Gracias. Lo conté. No guardé su nombre ni su dirección.",
  notUsFail: "Algo salió mal. Inténtelo de nuevo.", notUsNet: "No pude conectar con el sitio. Inténtelo de nuevo.",
  notUsCount: (n) => `${n.toLocaleString("en-US")} ${n === 1 ? "persona dijo" : "personas dijeron"} que este no es su grupo.`,
  skip: "Saltar al contenido principal",
  howTitle: "Cómo recibir este dinero",
  howBody: "Reclamar es gratis. Se hace en ClaimIt, el sitio web del propio Contralor del Estado. Tenga a la mano los ID de propiedad que se muestran arriba. Le muestro cada paso.",
  howButton: "Vea los 3 pasos para reclamar",
  claimHref: "/es/claim",
};

export const UI_STRINGS: Record<Lang, UiStrings> = { en: UI_EN, es: UI_ES };
