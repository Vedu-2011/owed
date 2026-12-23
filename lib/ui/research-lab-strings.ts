// Words for the lab-style top of /research, the three findings, the chart, the detection note, open questions with the
// data each needs, and the cite box. English + Spanish. Every number arrives already formatted; nothing is typed here.
import type { FindingNumbers } from "@/lib/ui/research-findings";

export interface Fmt {
  /** 0–1 share as a percent with 2 decimals. */
  pct: (x: number) => string;
  int: (n: number) => string;
  /** An odds ratio with its range: "2.98 (1.95 to 4.55)". */
  odds: (r: { value: number; lo: number; hi: number }) => string;
  /** "26 times" style: whole number at 10 and up, one decimal below. */
  times: (x: number) => string;
}

export interface LabStrings {
  author: string;
  affiliation: string;
  /** One sentence: the finding. */
  oneSentence: (n: FindingNumbers, f: Fmt) => string;
  dataLine: (state: string, irs: string) => string;
  statusLine: string;
  headerLinks: { paper: string; report: string; data: string; cite: string };
  findingsTitle: string;
  findingsSub: string;
  findingsHow: string;
  findings: (n: FindingNumbers, f: Fmt) => { title: string; plain: string; body: string; caution: string }[];
  detailsLabel: string;
  tablesLabel: string;
  chartTitle: string;
  chartAlt: (lowest: string, highest: string) => string;
  chartHow: string;
  chartRow: (confirmed: string, orgs: string, rate: string, lo: string, hi: string) => string;
  detectionTitle: string;
  detection: (n: FindingNumbers, f: Fmt) => string[];
  moreTitle: string;
  reportLink: string;
  paperLink: string;
  openData: string;
  open: { title: string; body: string; data: string }[];
  citeLead: string;
  citeApa: (c: { authors: string; year: string; title: string; version: string; url: string }) => string;
  citeFile: string;
  bibtexLabel: string;
}

const EN_OPEN: LabStrings["open"] = [
  { title: "How much does Owed miss?", body: "Have two people with nonprofit-finance experience label a few hundred random pairs, report how often they agree, and estimate recall and precision by size band, with ranges.", data: "A stratified random sample of State rows, plus the IRS list." },
  { title: "Why are new organizations rare on the list?", body: "Time (money must be sent, sit unclaimed, then be reported) and being different are tangled together. Use the year each property was reported and the year it was due to pull them apart.", data: "Report year and due year for each property, from the State file." },
  { title: "Do bigger organizations lose more money, or just lose it more often?", body: "My dollar-per-organization ranges are too wide to say. Add the size of each property and model amount as well as presence.", data: "Property amounts for every property, not only the Confirmed ones, and Form 990 totals." },
  { title: "Does the matcher hide real owners?", body: "Organizations that share a name are about half as likely to be Confirmed. Send a sample of look-alike names to a person for checking, and add organizations that lost their tax-exempt status.", data: "A hand-checked sample of look-alike names, and the IRS revocation list (not used yet)." },
  { title: "Does telling a group help?", body: "Send opt-in notices to a random half of matched groups and compare public claim status later. This needs an ethics review and a partner. I would not run it alone.", data: "Opt-in contact lists, then public claim status from the State." },
];

export const LAB_EN: LabStrings = {
  author: "Vedhanth Mellamputi",
  affiliation: "Irvington High School, Fremont, CA",
  oneSentence: (n, f) =>
    `Of ${f.int(n.all.orgs)} California nonprofits, ${f.int(n.all.confirmed)} (${f.pct(n.all.rate)}) have Confirmed money waiting at the State, and the largest ones are about ${f.times(n.size.timesAll)} as likely as the average (raw rates).`,
  dataLine: (state, irs) => `Data: State Controller file of ${state}, IRS list of ${irs}.`,
  statusLine: "Working paper, v1. Student work, not peer reviewed. It can be wrong, and I say where.",
  headerLinks: { paper: "Read the paper (PDF)", report: "Read the report", data: "Download the data", cite: "Cite this" },
  findingsTitle: "What I found: three patterns",
  findingsSub: "Every range is a 95% range. These are patterns in what Owed can find, not proof of why.",
  findingsHow: "A study of California nonprofits as a group. No organization is named in this section.",
  detailsLabel: "Show the longer version of each finding, with the cautions",
  tablesLabel: "Show the full tables and the odds-ratio model",
  findings: (n, f) => [
    {
      plain: `Bigger groups are much more likely to have money waiting: ${f.pct(n.size.top.value)} of those with $50 million or more in income (range ${f.pct(n.size.top.lo)} to ${f.pct(n.size.top.hi)}), against ${f.pct(n.size.bottomRate)} of those with no income on their latest return. Raw rates: about ${f.times(n.size.timesAll)} the average. With age, field and type held equal, the odds are ${f.odds(n.size.odds)} times those of the no-income group. The file lists payments of about $500 and up, so part of the gap is built in.`,
      title: "Size: bigger organizations are far more likely to have money waiting.",
      body: `${f.pct(n.size.top.value)} of the ${f.int(n.size.topOrgs)} nonprofits with $50 million or more in income have Confirmed money (range ${f.pct(n.size.top.lo)} to ${f.pct(n.size.top.hi)}), against ${f.pct(n.size.bottomRate)} of those in income band 0. Raw rates (not adjusted): about ${f.times(n.size.timesAll)} the rate of all nonprofits and about ${f.times(n.size.timesBottom)} the rate of band 0. Adjusted: with age, field and type held equal, the odds are ${f.odds(n.size.odds)} times those of band 0.`,
      caution: "Band 0 means no income on the latest return: mostly small Form 990-N filers and churches, not only groups that reported $0. Part of the gap is built in, because my file only lists amounts of about $500 and up.",
    },
    {
      plain: `Age matters only at the ends: ${f.pct(n.age.oldRate)} of groups ruled tax-exempt before 1950 have money waiting, and ${f.pct(n.age.newRate)} of those ruled in 2020 to 2026.`,
      title: "Age: only the oldest and the newest organizations stand out.",
      body: `Of nonprofits ruled tax-exempt before 1950, ${f.pct(n.age.oldRate)} have Confirmed money. For those ruled in 2020 to 2026 it is ${f.pct(n.age.newRate)}. Against the 1990s, with size, field and type held equal, the odds are ${f.odds(n.age.oldOdds)} times for before 1950, ${f.odds(n.age.oddsTeens)} times for the 2010s and ${f.odds(n.age.oddsNew)} times for 2020 to 2026. The decades in between are not clearly different.`,
      caution: "This is an association. Time is a likely reason: money has to be sent, go unclaimed and be reported before it can show up here.",
    },
    {
      plain: `Health care stands out: ${f.pct(n.health.rate)} of health care groups (${f.int(n.health.confirmed)} of ${f.int(n.health.orgs)}) have money waiting${n.health.topOrgShare === null ? "" : ", and one group holds much of that money, so read its dollars as uncertain"}.`,
      title: "Field: health care stands out.",
      body: `${f.pct(n.health.rate)} of health care nonprofits (${f.int(n.health.confirmed)} of ${f.int(n.health.orgs)}) have Confirmed money${n.health.isHighest ? `, the highest of my ${n.health.groups} field groups` : ""}. With size, age and type held equal, the odds are ${f.odds(n.health.odds)} times those of youth development and human services.`,
      caution: n.health.topOrgShare === null
        ? "Read the dollar amounts for this group as very uncertain."
        : `One organization holds ${f.pct(n.health.topOrgShare).replace(/\.\d+%/, "%")} of this group's Confirmed dollars, so read its dollar amounts as very uncertain.`,
    },
  ],
  chartTitle: "Share of nonprofits with Confirmed money, by income band",
  chartAlt: (lowest, highest) => `Bar chart of the share of nonprofits with Confirmed money in each income band, from ${lowest} in the lowest band to ${highest} in the highest. Every value is also written in the list under the chart.`,
  chartHow: "The bar is the share. The dark line is its 95% range. The numbers are written next to every bar. Band 0 means no income on the latest return.",
  chartRow: (confirmed, orgs, rate, lo, hi) => `${confirmed} of ${orgs} · ${rate} (${lo} to ${hi})`,
  detectionTitle: "Could the way I find money explain these patterns?",
  detection: (n, f) => [
    "Confirmed needs a name and an address detail to agree, and it will not pick between look-alike names. Either rule could hide real owners, so I tested both.",
    n.detection.movedOdds
      ? `Organizations whose IRS address changed between the November and December files are not under-counted: odds ${f.odds(n.detection.movedOdds)} times, after adjusting. This is a weak test and cannot rule out a moderate effect.`
      : "",
    n.detection.sharedNameOdds
      ? `Organizations that share an exact name with another California organization are about half as likely to be Confirmed (odds ${f.odds(n.detection.sharedNameOdds)} times). That fits the matcher refusing look-alikes, so their true rate is probably higher than I can see.`
      : "",
    n.detection.upperBoundOrgs !== null
      ? `Upper bound: if every exact-name match with a conflicting address were real, ${f.int(n.detection.publishedOrgs)} organizations would become ${f.int(n.detection.upperBoundOrgs)}. I never verified those, and the size pattern stays.`
      : "",
  ].filter(Boolean),
  moreTitle: "Read the full work",
  reportLink: "Full report with every table and the model (REPORT.md)",
  paperLink: "Working paper (PDF)",
  openData: "Data needed:",
  open: EN_OPEN,
  citeLead: "If you use these data or this method, please cite it like this. The same details are in CITATION.cff.",
  citeApa: (c) => `${c.authors} (${c.year}). ${c.title} (Version ${c.version}) [Data set and code]. ${c.url}`,
  citeFile: "Download CITATION.cff",
  bibtexLabel: "BibTeX",
};

export const LAB_ES: LabStrings = {
  author: "Vedhanth Mellamputi",
  affiliation: "Irvington High School, Fremont, CA",
  oneSentence: (n, f) =>
    `De ${f.int(n.all.orgs)} organizaciones sin fines de lucro de California, ${f.int(n.all.confirmed)} (${f.pct(n.all.rate)}) tienen dinero Confirmado esperando en el Estado, y las más grandes tienen una probabilidad de unas ${f.times(n.size.timesAll)} la del promedio (tasas sin ajustar).`,
  dataLine: (state, irs) => `Datos: archivo del Contralor del Estado del ${state}, lista del IRS del ${irs}.`,
  statusLine: "Documento de trabajo, v1. Trabajo de estudiante, sin revisión de pares. Puede tener errores, y digo dónde.",
  headerLinks: { paper: "Leer el documento (PDF, en inglés)", report: "Leer el informe (en inglés)", data: "Descargar los datos", cite: "Cómo citar" },
  findingsTitle: "Lo que encontré: tres patrones",
  findingsSub: "Cada rango es un rango de 95%. Son patrones de lo que Owed puede encontrar, no una prueba de por qué.",
  findingsHow: "Un estudio de las organizaciones de California como grupo. En esta sección no se nombra a ninguna organización.",
  detailsLabel: "Ver la versión más larga de cada hallazgo, con las advertencias",
  tablesLabel: "Ver las tablas completas y el modelo de probabilidades (odds)",
  findings: (n, f) => [
    {
      plain: `Las organizaciones grandes tienen mucha más probabilidad de tener dinero esperando: el ${f.pct(n.size.top.value)} de las que tienen ingresos de $50 millones o más (rango de ${f.pct(n.size.top.lo)} a ${f.pct(n.size.top.hi)}), frente al ${f.pct(n.size.bottomRate)} de las que no tenían ingresos en su declaración más reciente. Tasas sin ajustar: unas ${f.times(n.size.timesAll)} la del promedio. Con antigüedad, área y tipo iguales, las probabilidades (odds) son ${f.odds(n.size.odds)} veces las del grupo sin ingresos. El archivo lista pagos de unos $500 o más, así que parte de la diferencia viene de eso.`,
      title: "Tamaño: las organizaciones grandes tienen mucha más probabilidad de tener dinero esperando.",
      body: `El ${f.pct(n.size.top.value)} de las ${f.int(n.size.topOrgs)} organizaciones con ingresos de $50 millones o más tiene dinero Confirmado (rango de ${f.pct(n.size.top.lo)} a ${f.pct(n.size.top.hi)}), frente al ${f.pct(n.size.bottomRate)} de las del grupo de ingresos 0. Tasas sin ajustar: unas ${f.times(n.size.timesAll)} la tasa de todas y unas ${f.times(n.size.timesBottom)} la tasa del grupo 0. Ajustado: con antigüedad, área y tipo iguales, las probabilidades (odds) son ${f.odds(n.size.odds)} veces las del grupo 0.`,
      caution: "El grupo 0 significa sin ingresos en la declaración más reciente: sobre todo organizaciones pequeñas que presentan el Formulario 990-N e iglesias, no solo las que declararon $0. Parte de la diferencia viene incluida, porque mi archivo solo lista montos de unos $500 o más.",
    },
    {
      plain: `La antigüedad solo importa en los extremos: el ${f.pct(n.age.oldRate)} de las organizaciones exentas desde antes de 1950 tiene dinero esperando, y el ${f.pct(n.age.newRate)} de las reconocidas de 2020 a 2026.`,
      title: "Antigüedad: solo destacan las más antiguas y las más nuevas.",
      body: `De las organizaciones exentas de impuestos desde antes de 1950, el ${f.pct(n.age.oldRate)} tiene dinero Confirmado. De las reconocidas de 2020 a 2026, el ${f.pct(n.age.newRate)}. Frente a la década de 1990, con tamaño, área y tipo iguales, las probabilidades (odds) son ${f.odds(n.age.oldOdds)} veces para antes de 1950, ${f.odds(n.age.oddsTeens)} veces para la década de 2010 y ${f.odds(n.age.oddsNew)} veces para 2020 a 2026. Las décadas de en medio no son claramente distintas.`,
      caution: "Es una asociación. Una razón probable es el tiempo: el dinero tiene que enviarse, quedar sin reclamar y reportarse antes de aparecer aquí.",
    },
    {
      plain: `La salud destaca: el ${f.pct(n.health.rate)} de las organizaciones de salud (${f.int(n.health.confirmed)} de ${f.int(n.health.orgs)}) tiene dinero esperando${n.health.topOrgShare === null ? "" : ", y una sola tiene gran parte de ese dinero, así que sus montos son muy inciertos"}.`,
      title: "Área: la salud destaca.",
      body: `El ${f.pct(n.health.rate)} de las organizaciones de salud (${f.int(n.health.confirmed)} de ${f.int(n.health.orgs)}) tiene dinero Confirmado${n.health.isHighest ? `, el más alto de mis ${n.health.groups} grupos de áreas` : ""}. Con tamaño, antigüedad y tipo iguales, las probabilidades (odds) son ${f.odds(n.health.odds)} veces las de desarrollo juvenil y servicios humanos.`,
      caution: n.health.topOrgShare === null
        ? "Los montos en dólares de este grupo son muy inciertos."
        : `Una sola organización tiene el ${f.pct(n.health.topOrgShare).replace(/[.,]\d+%/, "%")} del dinero Confirmado de este grupo, así que sus montos en dólares son muy inciertos.`,
    },
  ],
  chartTitle: "Porcentaje de organizaciones con dinero Confirmado, por grupo de ingresos",
  chartAlt: (lowest, highest) => `Gráfica de barras del porcentaje de organizaciones con dinero Confirmado en cada grupo de ingresos, de ${lowest} en el grupo más bajo a ${highest} en el más alto. Cada valor también está escrito en la lista debajo de la gráfica.`,
  chartHow: "La barra es el porcentaje. La línea oscura es su rango de 95%. Los números están escritos junto a cada barra. El grupo 0 significa sin ingresos en la declaración más reciente.",
  chartRow: (confirmed, orgs, rate, lo, hi) => `${confirmed} de ${orgs} · ${rate} (${lo} a ${hi})`,
  detectionTitle: "¿Podría mi forma de encontrar dinero explicar estos patrones?",
  detection: (n, f) => [
    "Confirmado necesita que coincidan el nombre y un dato de la dirección, y no elige entre nombres parecidos. Cualquiera de las dos reglas podría esconder a dueños reales, así que probé las dos.",
    n.detection.movedOdds
      ? `Las organizaciones cuya dirección del IRS cambió entre los archivos de noviembre y diciembre no están subcontadas: probabilidades (odds) de ${f.odds(n.detection.movedOdds)} veces, ya ajustadas. Es una prueba débil y no descarta un efecto moderado.`
      : "",
    n.detection.sharedNameOdds
      ? `Las organizaciones que comparten el nombre exacto con otra de California tienen casi la mitad de probabilidad de ser Confirmadas (odds de ${f.odds(n.detection.sharedNameOdds)} veces). Eso encaja con que el método no elige entre nombres parecidos; su tasa real probablemente es más alta de lo que veo.`
      : "",
    n.detection.upperBoundOrgs !== null
      ? `Límite superior: si cada coincidencia de nombre exacto con dirección en conflicto fuera real, ${f.int(n.detection.publishedOrgs)} organizaciones serían ${f.int(n.detection.upperBoundOrgs)}. Nunca las verifiqué, y el patrón de tamaño se mantiene.`
      : "",
  ].filter(Boolean),
  moreTitle: "Leer el trabajo completo",
  reportLink: "Informe completo con cada tabla y el modelo (REPORT.md, en inglés)",
  paperLink: "Documento de trabajo (PDF, en inglés)",
  openData: "Datos necesarios:",
  open: [
    { title: "¿Cuánto no encuentra Owed?", body: "Pedir a dos personas con experiencia en finanzas de organizaciones que etiqueten unos cientos de pares al azar, decir cada cuánto coinciden y estimar cobertura y precisión por grupo de tamaño, con rangos.", data: "Una muestra aleatoria estratificada de filas del Estado, más la lista del IRS." },
    { title: "¿Por qué son raras las organizaciones nuevas en la lista?", body: "El tiempo (el dinero tiene que enviarse, quedar sin reclamar y luego reportarse) y ser distintas están mezclados. Usar el año en que se reportó cada propiedad y el año en que venció para separarlos.", data: "Año de reporte y año de vencimiento de cada propiedad, del archivo del Estado." },
    { title: "¿Las organizaciones grandes pierden más dinero, o solo lo pierden más seguido?", body: "Mis rangos de dólares por organización son muy anchos para decirlo. Agregar el monto de cada propiedad y modelar el monto además de la presencia.", data: "Montos de todas las propiedades, no solo las Confirmadas, y totales del Formulario 990." },
    { title: "¿El método esconde a dueños reales?", body: "Las organizaciones que comparten nombre tienen casi la mitad de probabilidad de ser Confirmadas. Enviar a una persona una muestra de nombres parecidos para revisarlos y agregar las organizaciones que perdieron su exención.", data: "Una muestra revisada a mano de nombres parecidos y la lista de revocaciones del IRS (aún no usada)." },
    { title: "¿Ayuda avisarle a un grupo?", body: "Enviar avisos, con permiso, a una mitad al azar de los grupos encontrados y comparar el estado público de los reclamos después. Esto necesita una revisión ética y un socio. No lo haría solo.", data: "Listas de contacto con permiso y luego el estado público de los reclamos del Estado." },
  ],
  citeLead: "Si usa estos datos o este método, cítelo así. Los mismos datos están en CITATION.cff.",
  citeApa: (c) => `${c.authors} (${c.year}). ${c.title} (Versión ${c.version}) [Conjunto de datos y código]. ${c.url}`,
  citeFile: "Descargar CITATION.cff",
  bibtexLabel: "BibTeX",
};
