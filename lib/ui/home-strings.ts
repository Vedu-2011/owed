// Words for the redesigned home page sections, English and Spanish (same keys, same meaning).
// Spanish was written by AI and is checked by code tests only. Numbers are passed in; none are typed here.
import type { KindGroup } from "@/lib/ui/home-data";
import type { Lang } from "@/lib/ui/strings";

export interface HomeStrings {
  heroLead: (orgs: string) => string;
  /** Plural nouns for the kinds named under the headline, top kinds by dollars ("health groups", "faith groups"). */
  kindNouns: Record<KindGroup, string>;
  heroKinds: (nouns: string[], otherKinds: number) => string;
  halfBelow: (dollars: string) => string;
  /** started = Confirmed cash the State's file marks as having a pending claim; open = the rest of the headline. */
  claimStartedLine: (started: string, open: string) => string;
  sortLabel: string;
  sorts: { biggest: string; records: string; newest: string };
  recordsCount: (n: number) => string;
  smallTitle: string;
  /** Used instead of smallTitle when fewer than half the groups are under the small-amount line. */
  smallTitleEven: string;
  smallSub: (below: number, of: number, edge: string) => string;
  bigShare: (n: number, edge: string, percent: string) => string;
  bucketLabel: (low: string | null, high: string | null) => string;
  bucketDollars: (dollars: string) => string;
  bucketsCaption: string;
  smallCardsTitle: string;
  /** The first group row on the home: a few small Confirmed groups, before the biggest ones. */
  smallFirstTitle: string;
  smallFirstSub: (under: string) => string;
  tellThem: string;
  tellThemFor: (name: string) => string;
  /** Two quick links in the hero: to "Money near you" and to the small-groups row (each card links to its kit). */
  helpLabel: string;
  helpNear: string;
  helpTell: string;
  mapTop: string;
  heroSub: { live: (date: string) => string; practice: (date: string) => string };
  findTitle: string;
  findHint: string;
  /** Shown under a typed name while the list is still loading (or failed to load). */
  findLoading: string;
  resultsCount: (n: number) => string;
  noResults: (q: string) => string;
  noResultsHelp: string;
  stateSearch: string;
  noMatchTitle: string;
  closeNamesTitle: string;
  likelyHelp: string;
  likelyHelpLink: string;
  openGroup: string;
  confirmedShort: string;
  noConfirmedYet: string;
  scaleTitle: string;
  scale: { properties: string; nonprofits: string; pairs: string; people: string };
  scaleNote: (sco: string, irs: string) => string;
  peopleNote: string;
  whyTitle: string;
  quoteWho: string;
  /** Spanish page only: the English quote in Spanish, marked as a translation. */
  quoteTranslation: string | null;
  quoteSource: string;
  whyBody: string;
  topTitle: string;
  topSub: string;
  seeProof: string;
  seeProofFor: (name: string) => string;
  withoutBiggest: (dollars: string, groups: string) => string;
  /** Under the headline when one group holds a big share of it. */
  biggestUpTop: (dollars: string, percent: string, rest: string, groups: string) => string;
  findCardTitle: string;
  findButtonFirst: string;
  findButtonNext: string;
  findWhat: (type: string, holder: string) => string;
  findWhy: string;
  mapTitle: string;
  mapSub: string;
  mapPick: string;
  mapGroups: (n: number) => string;
  mapOpen: (county: string) => string;
  mapNone: string;
  topCounties: string;
  noCounty: (groups: string, dollars: string) => string;
  allPlaces: string;
  kindTitle: string;
  kindSub: string;
  kinds: Record<KindGroup, string>;
  kindGroups: (n: number) => string;
  howTitle: string;
  steps: { title: string; body: string; shot: string; shotAlt: string }[];
  howLink: string;
  methodLink: string;
  insightsLink: string;
  insightsHref: string;
  researchLink: string;
  researchHref: string;
  claimTitle: string;
  claimBody: string;
  claimButton: string;
  howHref: string; methodHref: string; placesHref: string; claimHref: string;
}

const groupsEn = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "group" : "groups"}`;
const groupsEs = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "grupo" : "grupos"}`;

export const HOME_EN: HomeStrings = {
  heroLead: (n) => `that the State is holding for ${n} California nonprofits`,
  kindNouns: { health: "health groups", faith: "faith groups", youth: "youth groups", schools: "school groups", food: "food banks", other: "other nonprofits" },
  heroKinds: (nouns, other) => {
    const words = nouns.map((w, i) => (i === 0 ? w[0].toUpperCase() + w.slice(1) : w));
    if (other > 0) return `${words.join(", ")} and ${other} ${other === 1 ? "other kind" : "other kinds"} of groups.`;
    return words.length > 1 ? `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}.` : `${words.join(", ")}.`;
  },
  halfBelow: (d) => `The middle group is owed ${d}. Half are owed less.`,
  claimStartedLine: (d, o) => `${d} of this already has a claim started, says the State's file. ${o} has no claim yet.`,
  sortLabel: "Sort by",
  sorts: { biggest: "Biggest", records: "Most records", newest: "Newest file date" },
  recordsCount: (n) => `${n.toLocaleString("en-US")} Confirmed ${n === 1 ? "record" : "records"}`,
  smallTitle: "Most groups are owed a small amount",
  smallTitleEven: "How much each group is owed",
  smallSub: (below, of, edge) => `${below.toLocaleString("en-US")} of ${of.toLocaleString("en-US")} groups are owed less than ${edge}.`,
  bigShare: (n, edge, p) =>
    n === 1
      ? `The 1 group owed ${edge} or more holds ${p}% of the dollars.`
      : `The ${n.toLocaleString("en-US")} groups owed ${edge} or more hold ${p}% of the dollars.`,
  bucketLabel: (low, high) => (low === null ? `Under ${high}` : high === null ? `${low} or more` : `${low} to ${high}`),
  bucketDollars: (d) => `${d} in all`,
  bucketsCaption: "Groups by how much the State is holding for them",
  smallCardsTitle: "A few of the small ones",
  smallFirstTitle: "Small groups like these",
  smallFirstSub: (u) => `Not every find is big. Each of these groups is owed less than ${u}. Know someone there? Each one has a message you can copy and a notice you can print.`,
  tellThem: "Tell this group",
  tellThemFor: (name) => `Tell this group: ${name}`,
  helpLabel: "Ways to help",
  helpNear: "Look up money near you",
  helpTell: "Tell a small group it is owed",
  mapTop: "The county with the most",
  heroSub: {
    live: (d) => `From the State Controller's file of ${d}.`,
    practice: (d) => `Practice data, made up for testing. File of ${d}.`,
  },
  findTitle: "Find your group",
  findHint: "Pick a result to see the proof.",
  findLoading: "Loading the list… or press Search to look it up.",
  resultsCount: (n) => `${groupsEn(n)} found`,
  noResults: (q) => `No group named “${q}” is on our list.`,
  noResultsHelp: "We only list matches we are sure about. Search the State's own list too.",
  stateSearch: "Search the State's list",
  noMatchTitle: "No match is not the same as owed nothing.",
  closeNamesTitle: "Did you mean one of these?",
  likelyHelp: "“Likely match only” means we are close but not sure. Read the details and check it yourself before you claim.",
  likelyHelpLink: "How to check if this is yours",
  openGroup: "Open",
  confirmedShort: "confirmed",
  noConfirmedYet: "Likely match only",
  scaleTitle: "What Owed read to find it",
  scale: {
    properties: "properties in the State's list",
    nonprofits: "California nonprofits on the IRS list",
    pairs: "name pairs compared by code",
    people: "private people shown on this site",
  },
  scaleNote: (sco, irs) => `Counted by code from the State Controller's file of ${sco} and the IRS file of ${irs}.`,
  peopleNote: "Owed only shows groups. Records in a person's name are never published.",
  whyTitle: "Why this matters",
  quoteWho: "California State Controller Malia Cohen, March 2026",
  quoteTranslation: null,
  quoteSource: "quoted by Patch",
  whyBody: "Most of that money belongs to people. Owed looks for the part that belongs to groups that serve kids and neighbors: churches, clinics, youth groups, school groups and food banks that may not know it is there.",
  topTitle: "The biggest finds",
  topSub: "Confirmed cash the State is holding, by group. Bars are to scale.",
  seeProof: "See the proof",
  seeProofFor: (name) => `See the proof for ${name}`,
  withoutBiggest: (d, g) => `Without that one group, the total is ${d} for ${g}.`,
  biggestUpTop: (d, p, r, g) => `One group holds ${d} of this (${p}%). Without it, the total is ${r} for ${g}.`,
  findCardTitle: "A random find",
  findButtonFirst: "Show me a random find",
  findButtonNext: "Show me another find",
  findWhat: (type, holder) => `What the State calls it: ${type}. Sent to the State by ${holder.replace(/\.+$/, "")}.`,
  findWhy: "Why it matches",
  mapTitle: "Where the money is",
  mapSub: "Confirmed cash by county. Point at or tap a county to see its total.",
  mapPick: "Pick a county on the map.",
  mapGroups: (n) => groupsEn(n),
  mapOpen: (c) => `Open ${c}`,
  mapNone: "No confirmed money found here yet.",
  topCounties: "Top counties",
  noCounty: (g, d) => `${g} (${d}) have no county in the IRS file, so they are not on the map. They are still in the total.`,
  allPlaces: "See every county and town",
  kindTitle: "What kind of groups",
  kindSub: "Confirmed cash by the kind of group, from the IRS type code.",
  kinds: { schools: "Schools and PTAs", food: "Food help", health: "Health", youth: "Youth", faith: "Faith groups", other: "Other charities" },
  kindGroups: groupsEn,
  howTitle: "How Owed finds it",
  steps: [
    { title: "Read the State's list", body: "Code reads every record in the State Controller's unclaimed property file and keeps the ones in a group's name.", shot: "/how/step1-en.png", shotAlt: "Owed's search box with “food bank” typed in. Two groups come up: Yolo Food Bank, $2,000, and Merced County Food Bank, $5,731." },
    { title: "Match it to the IRS list", body: "Each name is cleaned up and compared with California's tax-exempt groups. Then the town and ZIP have to agree.", shot: "/how/step2.png", shotAlt: "The matching page. The State's list says “The Moon Moth PTA”, the IRS list says “Moon Moth Parent Teacher Association”, and step 1 tidies both names." },
    { title: "Show the proof, claim for free", body: "Every match shows why it fits. Your group claims on the State's own site. It costs nothing.", shot: "/how/step3-en.png", shotAlt: "A proof page: Glendale Youth Alliance Inc, Confirmed match. California is holding $950.00 for this group." },
  ],
  howLink: "See how it decides",
  methodLink: "Read the method",
  insightsLink: "See where nonprofit money gets lost",
  insightsHref: "/insights",
  researchLink: "For researchers: get the data and the accuracy checks",
  researchHref: "/research",
  claimTitle: "Is one of these your group?",
  claimBody: "You claim on the State's own site, and it is free. We show you the 3 steps and what papers to have ready.",
  claimButton: "See the 3 steps to claim",
  howHref: "/how", methodHref: "/method", placesHref: "/places", claimHref: "/claim",
};

export const HOME_ES: HomeStrings = {
  heroLead: (n) => `que el Estado guarda para ${n} organizaciones sin fines de lucro de California`,
  kindNouns: { health: "grupos de salud", faith: "grupos de fe", youth: "grupos juveniles", schools: "grupos escolares", food: "bancos de comida", other: "otras organizaciones" },
  heroKinds: (nouns, other) => {
    const words = nouns.map((w, i) => (i === 0 ? w[0].toUpperCase() + w.slice(1) : w));
    if (other > 0) return `${words.join(", ")} y ${other} ${other === 1 ? "otro tipo" : "otros tipos"} de grupos.`;
    return words.length > 1 ? `${words.slice(0, -1).join(", ")} y ${words[words.length - 1]}.` : `${words.join(", ")}.`;
  },
  halfBelow: (d) => `Al grupo del medio le deben ${d}. A la mitad le deben menos.`,
  claimStartedLine: (d, o) => `${d} de esto ya tiene un reclamo iniciado, según el archivo del Estado. ${o} todavía no tiene reclamo.`,
  sortLabel: "Ordenar por",
  sorts: { biggest: "Más grandes", records: "Más registros", newest: "Archivo más nuevo" },
  recordsCount: (n) => `${n.toLocaleString("en-US")} ${n === 1 ? "registro confirmado" : "registros confirmados"}`,
  smallTitle: "A la mayoría de los grupos les deben poco",
  smallTitleEven: "Cuánto le deben a cada grupo",
  smallSub: (below, of, edge) => `A ${below.toLocaleString("en-US")} de ${of.toLocaleString("en-US")} grupos les deben menos de ${edge}.`,
  bigShare: (n, edge, p) =>
    n === 1
      ? `El único grupo con ${edge} o más tiene el ${p}% del dinero.`
      : `Los ${n.toLocaleString("en-US")} grupos con ${edge} o más tienen el ${p}% del dinero.`,
  bucketLabel: (low, high) => (low === null ? `Menos de ${high}` : high === null ? `${low} o más` : `De ${low} a ${high}`),
  bucketDollars: (d) => `${d} en total`,
  bucketsCaption: "Grupos según cuánto les guarda el Estado",
  smallCardsTitle: "Algunos de los pequeños",
  smallFirstTitle: "Grupos pequeños como estos",
  smallFirstSub: (u) => `No todos los hallazgos son grandes. A cada uno de estos grupos le deben menos de ${u}. ¿Conoce a alguien ahí? Cada uno tiene un mensaje para copiar y un aviso para imprimir.`,
  tellThem: "Avísele a este grupo",
  tellThemFor: (name) => `Avísele a este grupo: ${name}`,
  helpLabel: "Cómo ayudar",
  helpNear: "Busque dinero cerca de usted",
  helpTell: "Avísele a un grupo pequeño",
  mapTop: "El condado con más dinero",
  heroSub: {
    live: (d) => `Del archivo del Contralor del Estado del ${d}.`,
    practice: (d) => `Datos de práctica, inventados para pruebas. Archivo del ${d}.`,
  },
  findTitle: "Busque su grupo",
  findHint: "Elija un resultado para ver la prueba.",
  findLoading: "Cargando la lista… o pulse Buscar para buscarlo.",
  resultsCount: (n) => `${groupsEs(n)} encontrados`,
  noResults: (q) => `Ningún grupo llamado “${q}” está en nuestra lista.`,
  noResultsHelp: "Solo mostramos coincidencias de las que estamos seguros. Busque también en la lista del Estado.",
  stateSearch: "Buscar en la lista del Estado",
  noMatchTitle: "Que no haya coincidencia no significa que no le deban nada.",
  closeNamesTitle: "¿Quiso decir alguno de estos?",
  likelyHelp: "“Solo coincidencia probable” significa que está cerca pero no estamos seguros. Lea los datos y compruebe usted mismo antes de reclamar.",
  likelyHelpLink: "Cómo comprobar si es suyo",
  openGroup: "Abrir",
  confirmedShort: "confirmado",
  noConfirmedYet: "Solo coincidencia probable",
  scaleTitle: "Lo que Owed leyó para encontrarlo",
  scale: {
    properties: "propiedades en la lista del Estado",
    nonprofits: "organizaciones sin fines de lucro de California en la lista del IRS",
    pairs: "pares de nombres comparados por código",
    people: "personas privadas en este sitio",
  },
  scaleNote: (sco, irs) => `Contado por código con el archivo del Contralor del Estado del ${sco} y el archivo del IRS del ${irs}.`,
  peopleNote: "Owed solo muestra grupos. Los registros a nombre de una persona nunca se publican.",
  whyTitle: "Por qué importa",
  quoteWho: "Malia Cohen, Contralora del Estado de California, marzo de 2026",
  quoteTranslation: "Traducción: «más de 15 mil millones de dólares en propiedad no reclamada, que son más de 84 millones de propiedades distintas».",
  quoteSource: "citada por Patch",
  whyBody: "La mayor parte de ese dinero es de personas. Owed busca la parte que es de grupos que sirven a niños y vecinos: iglesias, clínicas, grupos juveniles, grupos escolares y bancos de comida que quizá no saben que está ahí.",
  topTitle: "Los hallazgos más grandes",
  topSub: "Efectivo confirmado que guarda el Estado, por grupo. Las barras están a escala.",
  seeProof: "Ver la prueba",
  seeProofFor: (name) => `Ver la prueba de ${name}`,
  withoutBiggest: (d, g) => `Sin ese grupo, el total es ${d} para ${g}.`,
  biggestUpTop: (d, p, r, g) => `Un solo grupo tiene ${d} de esto (${p}%). Sin él, el total es ${r} para ${g}.`,
  findCardTitle: "Un hallazgo al azar",
  findButtonFirst: "Mostrar un hallazgo al azar",
  findButtonNext: "Mostrar otro hallazgo",
  findWhat: (type, holder) => `Cómo lo llama el Estado: ${type}. Lo reportó al Estado ${holder.replace(/\.+$/, "")}.`,
  findWhy: "Por qué coincide",
  mapTitle: "Dónde está el dinero",
  mapSub: "Efectivo confirmado por condado. Señale o toque un condado para ver su total.",
  mapPick: "Elija un condado en el mapa.",
  mapGroups: (n) => groupsEs(n),
  mapOpen: (c) => `Abrir ${c}`,
  mapNone: "Aún no hay dinero confirmado aquí.",
  topCounties: "Condados principales",
  noCounty: (g, d) => `${g} (${d}) no tienen condado en el archivo del IRS, así que no están en el mapa. Sí están en el total.`,
  allPlaces: "Ver todos los condados y ciudades",
  kindTitle: "Qué tipo de grupos",
  kindSub: "Efectivo confirmado según el tipo de grupo, del código del IRS.",
  kinds: { schools: "Escuelas y PTA", food: "Ayuda con comida", health: "Salud", youth: "Jóvenes", faith: "Grupos de fe", other: "Otras organizaciones" },
  kindGroups: groupsEs,
  howTitle: "Cómo lo encuentra Owed",
  steps: [
    { title: "Leer la lista del Estado", body: "El código lee cada registro del archivo de propiedad no reclamada del Contralor y guarda los que están a nombre de un grupo.", shot: "/how/step1-es.png", shotAlt: "El buscador de Owed con “food bank” escrito. Salen dos grupos: Yolo Food Bank, $2,000, y Merced County Food Bank, $5,731." },
    { title: "Compararla con la lista del IRS", body: "Cada nombre se limpia y se compara con los grupos exentos de impuestos de California. Luego la ciudad y el código postal tienen que coincidir.", shot: "/how/step2.png", shotAlt: "La página de comparación, en inglés. La lista del Estado dice “The Moon Moth PTA”, la del IRS dice “Moon Moth Parent Teacher Association”, y el paso 1 limpia los dos nombres." },
    { title: "Mostrar la prueba y reclamar gratis", body: "Cada coincidencia muestra por qué encaja. Su grupo reclama en el sitio del Estado. No cuesta nada.", shot: "/how/step3-es.png", shotAlt: "Una página de prueba: Glendale Youth Alliance Inc, coincidencia confirmada. California está guardando $950.00 para este grupo." },
  ],
  howLink: "Vea cómo decide",
  methodLink: "Lea el método",
  insightsLink: "Vea dónde se pierde el dinero de las organizaciones",
  insightsHref: "/es/insights",
  researchLink: "Para investigadores: los datos y las revisiones de precisión",
  researchHref: "/es/research",
  claimTitle: "¿Es uno de estos su grupo?",
  claimBody: "Usted reclama en el sitio del Estado, y es gratis. Le mostramos los 3 pasos y qué papeles tener listos.",
  claimButton: "Vea los 3 pasos para reclamar",
  howHref: "/how", methodHref: "/es/method", placesHref: "/places", claimHref: "/es/claim",
};

export const HOME_STRINGS: Record<Lang, HomeStrings> = { en: HOME_EN, es: HOME_ES };
