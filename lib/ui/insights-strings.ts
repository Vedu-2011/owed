// Words for /insights and /es/insights. Numbers are never typed here; they come from insights.json.
import type { HolderKind, SizeBucket } from "@/lib/schema/insights";

export interface InsightsStrings {
  title: string;
  description: string;
  h1: string;
  kicker: string;
  switchLink: { href: string; label: string };
  missing: string;
  totalsLine: (cash: string, groups: number, properties: number) => string;
  typeTitle: string;
  typeSub: string;
  holderTitle: string;
  holderSub: string;
  holderKinds: Record<HolderKind, string>;
  topTitle: string;
  topSub: string;
  topCaption: string;
  colHolder: string;
  colGroups: string;
  colCash: string;
  sizeTitle: string;
  sizeSub: string;
  sizeBuckets: Record<SizeBucket, string>;
  tipsTitle: string;
  tipsSub: string;
  finderTitle: string;
  checkLink: { href: string; label: string };
  claimLink: { href: string; label: string };
  datesTitle: string;
  datesLine: (sco: string, irs: string) => string;
  countedOn: (when: string) => string;
  newSince: (prev: string, properties: number, groups: number, cash: string) => string;
  groupsWord: (n: number) => string;
  paymentsWord: (n: number) => string;
  restLabel: (n: number) => string;
  ofTotal: (share: string) => string;
  safetyLine: string;
  learningLine: string;
}

const plural = (n: number, one: string, many: string) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

export const INSIGHTS_EN: InsightsStrings = {
  title: "Where nonprofit money gets lost",
  description: "Which kinds of payments California nonprofits lose, who was holding them, and how a treasurer can stop it.",
  h1: "Where nonprofit money gets lost",
  kicker: "From the money California is holding for charities and PTAs",
  switchLink: { href: "/es/insights", label: "Ver en español" },
  missing: "These numbers aren't ready yet. Check back soon.",
  totalsLine: (cash, groups, properties) =>
    `Owed found ${cash} for ${plural(groups, "group", "groups")}, in ${plural(properties, "payment", "payments")}. Only Confirmed matches count: same name, same town, and the same ZIP code or street.`,
  typeTitle: "What kind of money it was",
  typeSub: "The State's own name for each kind of payment, biggest first.",
  holderTitle: "Who was holding it",
  holderSub: "I sorted each company by words in its name. \"Other\" means the name didn't tell me.",
  holderKinds: {
    bank: "Banks", insurance: "Insurance companies", health_plan: "Health plans and health care",
    payments: "Payment companies", payroll_vendor: "Payroll and vendors",
    government: "Government offices", other: "Other",
  },
  topTitle: "The places holding the most",
  topSub: "Names exactly as they appear in the State's file.",
  topCaption: "Top holders by dollars",
  colHolder: "Holder", colGroups: "Groups", colCash: "Amount",
  sizeTitle: "How big each group's money is",
  sizeSub: "How many groups are owed each amount, counting all of a group's money together.",
  sizeBuckets: {
    "<100": "Under $100", "100-499": "$100 to $499", "500-1999": "$500 to $1,999",
    "2000-9999": "$2,000 to $9,999", "10000-49999": "$10,000 to $49,999", "50000+": "$50,000 or more",
  },
  tipsTitle: "How a treasurer can stop this",
  tipsSub: "Picked from the kinds of money groups lose most.",
  finderTitle: "Don't pay a finder",
  checkLink: { href: "/check", label: "Got an offer from a finder? Check if it's fair" },
  claimLink: { href: "/claim", label: "How to claim for free" },
  datesTitle: "Where these numbers come from",
  datesLine: (sco, irs) => `State Controller's file dated ${sco}. IRS nonprofit list dated ${irs}.`,
  countedOn: (when) => `Counted by code on ${when}.`,
  newSince: (prev, properties, groups, cash) =>
    `New since the ${prev} file: ${plural(properties, "payment", "payments")} for ${plural(groups, "group", "groups")}, ${cash}.`,
  groupsWord: (n) => plural(n, "group", "groups"),
  paymentsWord: (n) => plural(n, "payment", "payments"),
  restLabel: (n) => (n === 1 ? "1 other kind" : `${n} other kinds`),
  ofTotal: (share) => `${share} of the total`,
  safetyLine: "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.",
  learningLine: "For learning and checking only. Not financial or legal advice.",
};

const pluralEs = (n: number, one: string, many: string) => `${n.toLocaleString("es-US")} ${n === 1 ? one : many}`;

export const INSIGHTS_ES: InsightsStrings = {
  title: "Dónde se pierde el dinero de las organizaciones",
  description: "Qué tipos de pagos pierden las organizaciones sin fines de lucro de California, quién los tenía y cómo un tesorero puede evitarlo.",
  h1: "Dónde se pierde el dinero de las organizaciones sin fines de lucro",
  kicker: "Del dinero que California guarda para organizaciones benéficas y PTAs",
  switchLink: { href: "/insights", label: "View in English" },
  missing: "Estos números todavía no están listos. Vuelva pronto.",
  totalsLine: (cash, groups, properties) =>
    `Owed encontró ${cash} para ${pluralEs(groups, "grupo", "grupos")}, en ${pluralEs(properties, "pago", "pagos")}. Solo cuentan las coincidencias Confirmadas: mismo nombre, misma ciudad y mismo código postal o calle.`,
  typeTitle: "Qué tipo de dinero era",
  typeSub: "El nombre que el Estado le da a cada tipo de pago, del más grande al más chico.",
  holderTitle: "Quién lo tenía",
  holderSub: "Clasifiqué cada empresa por las palabras de su nombre. \"Otros\" quiere decir que el nombre no me lo dijo.",
  holderKinds: {
    bank: "Bancos", insurance: "Compañías de seguros", health_plan: "Planes de salud y atención médica",
    payments: "Compañías de pagos", payroll_vendor: "Nómina y proveedores",
    government: "Oficinas de gobierno", other: "Otros",
  },
  topTitle: "Quiénes tenían más",
  topSub: "Los nombres tal como aparecen en el archivo del Estado.",
  topCaption: "Los que tenían más, por dólares",
  colHolder: "Quién lo tenía", colGroups: "Grupos", colCash: "Cantidad",
  sizeTitle: "De qué tamaño es el dinero de cada grupo",
  sizeSub: "Cuántos grupos tienen cada cantidad, sumando todo el dinero de cada grupo.",
  sizeBuckets: {
    "<100": "Menos de $100", "100-499": "$100 a $499", "500-1999": "$500 a $1,999",
    "2000-9999": "$2,000 a $9,999", "10000-49999": "$10,000 a $49,999", "50000+": "$50,000 o más",
  },
  tipsTitle: "Cómo un tesorero puede evitarlo",
  tipsSub: "Elegidos según los tipos de dinero que los grupos más pierden.",
  finderTitle: "No le pague a nadie para que recupere el dinero",
  checkLink: { href: "/es/check", label: "¿Un gestor le ofreció ayuda por una comisión? Revise si es justa" },
  claimLink: { href: "/es/claim", label: "Cómo reclamar gratis" },
  datesTitle: "De dónde vienen estos números",
  datesLine: (sco, irs) => `Archivo del Contralor del Estado con fecha del ${sco}. Lista de organizaciones del IRS con fecha del ${irs}.`,
  countedOn: (when) => `Contado con un programa de computadora el ${when}.`,
  newSince: (prev, properties, groups, cash) =>
    `Nuevo desde el archivo del ${prev}: ${pluralEs(properties, "pago", "pagos")} para ${pluralEs(groups, "grupo", "grupos")}, ${cash}.`,
  groupsWord: (n) => pluralEs(n, "grupo", "grupos"),
  paymentsWord: (n) => pluralEs(n, "pago", "pagos"),
  restLabel: (n) => (n === 1 ? "Otro tipo" : `Otros ${n} tipos`),
  ofTotal: (share) => `${share} del total`,
  safetyLine: "Owed no es el Estado. Reclamar es gratis en el sitio del Contralor del Estado. Nunca le pague a nadie para reclamar.",
  learningLine: "Solo para aprender y revisar. No es consejo financiero ni legal.",
};
