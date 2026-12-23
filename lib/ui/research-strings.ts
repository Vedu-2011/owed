// Words for /research and /es/research. No number is typed here: every number is passed in from a data file.
import { UI_EN, UI_ES } from "@/lib/ui/strings";
import type { DownloadId } from "@/lib/ui/research";

export const REPO_URL = "https://github.com/Vedu-2011/owed";

type CheckId = "first" | "fresh" | "street" | "gf";

export interface ResearchStrings {
  title: string;
  description: string;
  switchLink: { href: string; label: string };
  kicker: string;
  h1: string;
  intro: string;
  status: string;
  factsCaption: string;
  facts: (cash: string, properties: string, groups: string, fileDate: string, irsDate: string) => string;
  questionTitle: string;
  question: string;
  questionWhy: string;
  dataTitle: string;
  dataSub: string;
  dataCaption: string;
  colSource: string;
  colDate: string;
  colSize: string;
  stateName: string;
  irsName: string;
  stateSize: (rows: string, properties: string) => string;
  irsSize: (groups: string) => string;
  noPeople: string;
  methodTitle: string;
  methodSub: string;
  steps: (p: { pairs: string | null; ifAll: string | null; confirmed: string | null; likely: string | null; cantTell: string | null; rerunSame: boolean | null }) => string[];
  methodLink: { href: string; label: string };
  checksTitle: string;
  checksSub: string;
  checksCaption: string;
  colCheck: string;
  colPairs: string;
  colResult: string;
  colPrecision: string;
  colWho: string;
  checkNames: Record<CheckId, string>;
  beforeFix: string;
  result: (same: number, different: number, cantTell: number) => string;
  precisionCell: (pct: string, lo: string, hi: string) => string;
  whoCell: (agree: number | null, of: number | null) => string;
  checksNote: string;
  recallTitle: string;
  recallReady: string;
  recallSoon: string;
  leftTitle: string;
  leftSub: string;
  leftSoon: string;
  leftHeadline: (rate: string, lo: string, hi: string, confirmed: string, orgs: string) => string;
  leftDates: (fileDate: string, irsDate: string) => string;
  colGroup: string;
  colOrgs: string;
  colWithMoney: string;
  colRate: string;
  hidden: string;
  rangeCell: (pct: string, lo: string, hi: string) => string;
  modelTitle: (n: string, events: string) => string;
  colTerm: string;
  colOdds: string;
  oddsCell: (or: string, lo: string, hi: string) => string;
  comparedTo: (ref: string) => string;
  labelsInEnglish: string | null;
  /** The data file's own note, in the page's language. Null = print the file's English note. */
  leftNote: string | null;
  leftReproduce: (command: string, seed: string) => string;
  downloadsTitle: string;
  downloadsSub: string;
  downloadNames: Record<DownloadId, { name: string; what: string }>;
  downloadSoon: string;
  fileFacts: (size: string) => string;
  shaLabel: string;
  downloadsNote: string;
  limitsTitle: string;
  limits: string[];
  openTitle: string;
  openSub: string;
  open: { title: string; body: string }[];
  workTitle: string;
  work: string;
  workLink: string;
  citeTitle: string;
  cite: (fileDate: string) => string;
  safetyLine: string;
  learningLine: string;
  disclosure: string;
}

const CHECK_NAMES_EN: Record<CheckId, string> = {
  first: "First check",
  fresh: "Fresh random check",
  street: "Street-name check",
  gf: "Newest file, new pairs",
};

export const RESEARCH_EN: ResearchStrings = {
  title: "Research",
  description: "Owed as a research dataset: the question, the data, the method, the accuracy checks with ranges, the files to download, and open questions.",
  switchLink: { href: "/es/research", label: "Leer en español" },
  kicker: "For researchers and teachers",
  h1: "Owed as a research dataset",
  intro: "Owed matches California's list of unclaimed money to the IRS list of nonprofits, using rules a person can read. This page is the short version for a researcher: what I asked, what data I used, how the matching works, how often it is right (with ranges), what you can download, and what I could not answer yet.",
  status: "Student work. Not peer reviewed. It can be wrong, and I say where.",
  factsCaption: "The dataset in one line",
  facts: (cash, properties, groups, fileDate, irsDate) =>
    `Confirmed matches: ${cash} in ${properties} properties held for ${groups} nonprofit groups. State file of ${fileDate}, IRS list of ${irsDate}.`,
  questionTitle: "The question",
  question: "How much of California's unclaimed money belongs to nonprofits that could be found and told, and which kinds of nonprofits are being left behind?",
  questionWhy: "Small groups run on thin cash. A few hundred dollars sitting at the State can matter to a PTA or a food pantry, and paid finders may take up to 10% of it.",
  dataTitle: "The data",
  dataSub: "Two public files. Nothing private, nothing bought.",
  dataCaption: "The two public files Owed uses, with their dates and sizes",
  colSource: "File",
  colDate: "Date",
  colSize: "Size used",
  stateName: "State Controller, unclaimed property records (California)",
  irsName: "IRS Exempt Organizations Business Master File (California)",
  stateSize: (rows, properties) => `${rows} rows, ${properties} distinct properties`,
  irsSize: (groups) => `${groups} organizations`,
  noPeople: "Only organizations. Rows with a person's name are dropped when the file is read, and a second check holds back any group that looks like a person.",
  methodTitle: "The method in 5 steps",
  methodSub: "No AI in the matcher or the money math. The rules are in code.",
  steps: ({ pairs, ifAll, confirmed, likely, cantTell, rerunSame }) => [
    "Clean both names the same way: case, accents, punctuation, \"and\", legal endings like INC, and a short list of safe short forms like PTA. No word is dropped from the middle of a name.",
    pairs && ifAll
      ? `Score candidate pairs on name and place. ${pairs} pairs were scored instead of about ${ifAll} if every property were compared with every group. The score only finds candidates; it never decides.`
      : "Score candidate pairs on name and place. The score only finds candidates; it never decides.",
    confirmed && likely && cantTell
      ? `Gates in code decide the tier. Confirmed needs the exact cleaned name, the same city, the same ZIP or street, no clash in place or chapter, and one clear best candidate. Result: ${confirmed} Confirmed pairs, ${likely} Likely, ${cantTell} Can't tell.`
      : "Gates in code decide the tier. Confirmed needs the exact cleaned name, the same city, the same ZIP or street, no clash in place or chapter, and one clear best candidate.",
    "Add up money with code only: Confirmed only, each property once, paid claims at $0. Likely is never added in.",
    rerunSame
      ? "Check it: run everything twice from scratch (same rows both times), then have blind reviewers judge random Confirmed pairs (next section)."
      : "Check it: blind reviewers judge random Confirmed pairs (next section).",
  ],
  methodLink: { href: "/method", label: "Read the full method" },
  checksTitle: "How often is Confirmed right?",
  checksSub: "Precision = same ÷ (same + different), with a 95% Wilson range. Can't-tell pairs are left out of that math and shown on their own.",
  checksCaption: "Every accuracy check of Confirmed matches so far, oldest first",
  colCheck: "Check",
  colPairs: "Pairs read",
  colResult: "Same · different · can't tell",
  colPrecision: "Precision (95% range)",
  colWho: "Who labelled",
  checkNames: CHECK_NAMES_EN,
  beforeFix: "before a rule fix",
  result: (s, d, c) => `${s} · ${d} · ${c}`,
  precisionCell: (pct, lo, hi) => `${pct} (${lo} to ${hi})`,
  whoCell: (agree, of) => (agree !== null && of !== null
    ? `Two blind AI reviewers, not a person. They agreed on ${agree} of ${of} pairs.`
    : "Two blind AI reviewers, not a person."),
  checksNote: "The reviewers saw only names, city and ZIP, never the score or the tier. When they disagreed, the pair counts as can't tell. Both are AI and may share blind spots. \"Same\" means the names and place point to the same group, not that the group is legally owed the money.",
  recallTitle: "What Owed misses (recall)",
  recallReady: "The validation report has my first, smaller recall check (how many real matches Owed missed), with its range, and how the headline moves under stricter or looser rules.",
  recallSoon: "Coming soon: a recall estimate with its range is being added. Until then, treat Owed as an undercount: in the first check, about two in three \"same\" pairs had been left as Can't tell.",
  leftTitle: "Who is left behind?",
  leftSub: "Which kinds of California nonprofits have money waiting at the State, compared with all California nonprofits?",
  leftSoon: "Coming soon: this analysis compares groups with Confirmed money against every California nonprofit in the IRS list (by size, age and field), with 95% ranges. It is being checked now and will show here when it is ready. No number is claimed until then.",
  leftHeadline: (rate, lo, hi, confirmed, orgs) =>
    `${rate} of California nonprofits in the IRS list have Confirmed money at the State (95% range ${lo} to ${hi}): ${confirmed} of ${orgs}.`,
  leftDates: (f, i) => `State file of ${f}, IRS list of ${i}. Counts of 1 to 4 are hidden so no small group can be picked out.`,
  colGroup: "Group",
  colOrgs: "Nonprofits",
  colWithMoney: "With Confirmed money",
  colRate: "Share (95% range)",
  hidden: "hidden (fewer than 5)",
  rangeCell: (pct, lo, hi) => `${pct} (${lo} to ${hi})`,
  modelTitle: (n, events) => `Model: odds of having Confirmed money, all at once (${n} nonprofits, ${events} with money)`,
  colTerm: "Compared with",
  colOdds: "Odds ratio (95% range)",
  oddsCell: (or, lo, hi) => `${or} (${lo} to ${hi})`,
  comparedTo: (ref) => `vs ${ref}`,
  labelsInEnglish: null,
  leftNote: null,
  leftReproduce: (command, seed) => `Rebuild it: ${command} (fixed seed ${seed}).`,
  downloadsTitle: "Download the data",
  downloadsSub: "Plain CSV and text files. Organizations only. Free to use; please cite.",
  downloadNames: {
    paper: { name: "Working paper (PDF)", what: "The short paper: question, data, rules, accuracy with ranges, limits and open studies." },
    report: { name: "Who is left behind? report", what: "Every table and model behind the three findings, and how to rebuild them." },
    confirmed: { name: "Confirmed properties (CSV)", what: "One row per Confirmed property: State property ID, the name as the State lists it, EIN, city, county, property type, holder, cash, claim status." },
    groups: { name: "Groups (CSV)", what: "One row per nonprofit group, with its Confirmed total." },
    likely: { name: "Likely matches (CSV)", what: "Weaker matches, clearly labelled. Never added into any total." },
    codebook: { name: "Codebook", what: "Every column, its source file and date, and the rules." },
    validation: { name: "Validation report", what: "Every accuracy check, with ranges, who labelled, recall and sensitivity." },
    reproduce: { name: "How to reproduce", what: "Commands, input file dates, sizes and hashes, and the run-twice check." },
    citation: { name: "Citation file", what: "CITATION.cff, for citing this dataset." },
    sums: { name: "SHA-256 list", what: "Hashes so you can check your copy is the same as mine." },
  },
  downloadSoon: "Coming soon",
  fileFacts: (size) => size,
  shaLabel: "SHA-256",
  downloadsNote: "No person's name, email, phone or street address is in any file.",
  limitsTitle: "Limits",
  limits: [
    "Only California. The State file has no EIN for owners, so Confirmed rests on name, city, and ZIP or street.",
    "Confirmed is careful on purpose. It misses real matches, so totals are an undercount.",
    "Every accuracy label is from AI reviewers. No person has checked them yet.",
    "Amounts are what the State listed on the file date. The State decides every claim; a match is not proof the group is owed the money.",
    "One large payment is a big share of the dollars, so counts and medians tell the story better than the total.",
    "I am a student and this has not been reviewed by a researcher. I would like it to be.",
  ],
  openTitle: "Open questions a study could test",
  openSub: "Things I can't answer alone. Each one names the data and a method.",
  open: [
    { title: "How much does Owed miss?", body: "Have two people with nonprofit-finance experience label a few hundred random pairs, report how often they agree, and estimate recall and precision by group size with ranges." },
    { title: "Who is left behind, and why?", body: "Compare groups with money at the State against all nonprofits by revenue, age, county and type, and test whether groups that moved are under-counted by the matcher." },
    { title: "What do finders really take?", body: "Compare the legal 10% ceiling with what paid finders actually collected, using State claim records by claimant type if the State will share them." },
    { title: "Where does the money come from?", body: "Track several State file releases over time: how long properties wait, and whether a handful of holders drive most of the dollars." },
    { title: "Does telling a group help?", body: "Send opt-in notices to a random half of matched groups and compare claims later. This needs an ethics review and a partner; I would not run it alone." },
  ],
  workTitle: "Work on this with me",
  work: "If you study nonprofits, public finance or record linkage and want to run one of these, I would like to help with the data and the code. Reach me through the project's GitHub repository.",
  workLink: "Owed on GitHub",
  citeTitle: "How to cite",
  cite: (fileDate) => `Mellamputi, V. (2026). Owed: California unclaimed property matched to nonprofits (State file of ${fileDate}) [Data set and code]. ${REPO_URL}`,
  safetyLine: UI_EN.safetyLine,
  learningLine: "For learning and checking only. Not financial or legal advice.",
  disclosure: "Built by a high-school student. Claude Code and Codex (AI tools) wrote the code from my plans; I chose the questions, the rules and the limits.",
};

export const RESEARCH_ES: ResearchStrings = {
  ...RESEARCH_EN,
  title: "Investigación",
  description: "Owed como conjunto de datos para investigar: la pregunta, los datos, el método, las revisiones de precisión con rangos, los archivos para descargar y preguntas abiertas.",
  switchLink: { href: "/research", label: "Read in English" },
  kicker: "Para investigadores y maestros",
  h1: "Owed como conjunto de datos para investigar",
  intro: "Owed compara la lista de dinero no reclamado de California con la lista de organizaciones sin fines de lucro del IRS, con reglas que una persona puede leer. Esta página es la versión corta para un investigador: qué pregunté, qué datos usé, cómo funciona la comparación, cada cuánto acierta (con rangos), qué puede descargar y qué no he podido responder todavía.",
  status: "Trabajo de estudiante. Sin revisión de pares. Puede tener errores, y digo dónde.",
  factsCaption: "Los datos en una línea",
  facts: (cash, properties, groups, fileDate, irsDate) =>
    `Coincidencias confirmadas: ${cash} en ${properties} propiedades a nombre de ${groups} organizaciones. Archivo del Estado del ${fileDate}, lista del IRS del ${irsDate}.`,
  questionTitle: "La pregunta",
  question: "¿Cuánto del dinero no reclamado de California es de organizaciones sin fines de lucro que se podrían encontrar y avisar, y qué tipos de organizaciones se están quedando atrás?",
  questionWhy: "Los grupos pequeños tienen poco dinero en caja. Unos cientos de dólares guardados por el Estado pueden importar a una PTA o a un banco de alimentos, y un buscador pagado puede quedarse con hasta el 10%.",
  dataTitle: "Los datos",
  dataSub: "Dos archivos públicos. Nada privado, nada comprado.",
  dataCaption: "Los dos archivos públicos que usa Owed, con sus fechas y tamaños",
  colSource: "Archivo",
  colDate: "Fecha",
  colSize: "Tamaño usado",
  stateName: "Contralor del Estado, registros de propiedad no reclamada (California)",
  irsName: "Archivo maestro de organizaciones exentas del IRS (California)",
  stateSize: (rows, properties) => `${rows} filas, ${properties} propiedades distintas`,
  irsSize: (groups) => `${groups} organizaciones`,
  noPeople: "Solo organizaciones. Las filas con nombre de persona se quitan al leer el archivo, y una segunda revisión aparta cualquier grupo que parezca una persona.",
  methodTitle: "El método en 5 pasos",
  methodSub: "No hay IA en la comparación ni en las sumas de dinero. Las reglas están en el código.",
  steps: ({ pairs, ifAll, confirmed, likely, cantTell, rerunSame }) => [
    "Limpiar los dos nombres igual: mayúsculas, acentos, puntuación, \"and\", finales legales como INC y una lista corta de abreviaturas seguras como PTA. No se quita ninguna palabra del medio del nombre.",
    pairs && ifAll
      ? `Dar puntaje a pares posibles por nombre y lugar. Se calificaron ${pairs} pares en vez de unos ${ifAll} si se comparara cada propiedad con cada grupo. El puntaje solo encuentra candidatos; nunca decide.`
      : "Dar puntaje a pares posibles por nombre y lugar. El puntaje solo encuentra candidatos; nunca decide.",
    confirmed && likely && cantTell
      ? `Reglas en el código deciden el nivel. Confirmado necesita el mismo nombre limpio, la misma ciudad, el mismo código postal o la misma calle, ningún choque de lugar o capítulo y un solo mejor candidato claro. Resultado: ${confirmed} pares Confirmados, ${likely} Probables, ${cantTell} No se sabe.`
      : "Reglas en el código deciden el nivel. Confirmado necesita el mismo nombre limpio, la misma ciudad, el mismo código postal o la misma calle, ningún choque de lugar o capítulo y un solo mejor candidato claro.",
    "Sumar el dinero solo con código: solo Confirmado, cada propiedad una vez, reclamos pagados en $0. Probable nunca se suma.",
    rerunSame
      ? "Revisarlo: correr todo dos veces desde cero (mismas filas las dos veces) y pedir a revisores a ciegas que juzguen pares Confirmados al azar (siguiente parte)."
      : "Revisarlo: revisores a ciegas juzgan pares Confirmados al azar (siguiente parte).",
  ],
  methodLink: { href: "/es/method", label: "Leer el método completo" },
  checksTitle: "¿Cada cuánto acierta Confirmado?",
  checksSub: "Precisión = iguales ÷ (iguales + distintos), con un rango Wilson de 95%. Los pares \"no se sabe\" no entran en esa cuenta y se muestran aparte.",
  checksCaption: "Cada revisión de precisión de las coincidencias Confirmadas hasta hoy, de la más vieja a la más nueva",
  colCheck: "Revisión",
  colPairs: "Pares leídos",
  colResult: "Iguales · distintos · no se sabe",
  colPrecision: "Precisión (rango 95%)",
  colWho: "Quién etiquetó",
  checkNames: { first: "Primera revisión", fresh: "Revisión nueva al azar", street: "Revisión de nombres de calle", gf: "Archivo más nuevo, pares nuevos" },
  beforeFix: "antes de arreglar una regla",
  precisionCell: (pct, lo, hi) => `${pct} (${lo} a ${hi})`,
  whoCell: (agree, of) => (agree !== null && of !== null
    ? `Dos revisores de IA a ciegas, no una persona. Coincidieron en ${agree} de ${of} pares.`
    : "Dos revisores de IA a ciegas, no una persona."),
  checksNote: "Los revisores solo vieron nombres, ciudad y código postal, nunca el puntaje ni el nivel. Cuando no coincidieron, el par cuenta como \"no se sabe\". Los dos son IA y pueden tener los mismos puntos ciegos. \"Igual\" quiere decir que el nombre y el lugar apuntan al mismo grupo, no que el grupo tenga derecho legal al dinero.",
  recallTitle: "Lo que Owed no encuentra (cobertura)",
  recallReady: "El informe de validación tiene mi primera revisión de cobertura, más pequeña (cuántas coincidencias reales no encontró Owed), con su rango, y cómo cambia el total con reglas más o menos estrictas.",
  recallSoon: "Próximamente: se está agregando una estimación de cobertura con su rango. Mientras tanto, tome Owed como un conteo incompleto: en la primera revisión, unos dos de cada tres pares \"iguales\" habían quedado como No se sabe.",
  leftTitle: "¿Quién se queda atrás?",
  leftSub: "¿Qué tipos de organizaciones sin fines de lucro de California tienen dinero esperando en el Estado, comparadas con todas las de California?",
  leftSoon: "Próximamente: este análisis compara los grupos con dinero Confirmado con todas las organizaciones de California en la lista del IRS (por tamaño, antigüedad y área), con rangos de 95%. Se está revisando ahora y aparecerá aquí cuando esté listo. Hasta entonces no se afirma ningún número.",
  leftHeadline: (rate, lo, hi, confirmed, orgs) =>
    `${rate} de las organizaciones de California en la lista del IRS tienen dinero Confirmado en el Estado (rango 95% ${lo} a ${hi}): ${confirmed} de ${orgs}.`,
  leftDates: (f, i) => `Archivo del Estado del ${f}, lista del IRS del ${i}. Los conteos de 1 a 4 están ocultos para que no se pueda señalar a ningún grupo pequeño.`,
  colGroup: "Grupo",
  colOrgs: "Organizaciones",
  colWithMoney: "Con dinero Confirmado",
  colRate: "Porcentaje (rango 95%)",
  hidden: "oculto (menos de 5)",
  rangeCell: (pct, lo, hi) => `${pct} (${lo} a ${hi})`,
  modelTitle: (n, events) => `Modelo: probabilidades (odds) de tener dinero Confirmado, todo a la vez (${n} organizaciones, ${events} con dinero)`,
  colTerm: "Comparado con",
  colOdds: "Razón de probabilidades (odds ratio, rango 95%)",
  oddsCell: (or, lo, hi) => `${or} (${lo} a ${hi})`,
  comparedTo: (ref) => `frente a ${ref}`,
  labelsInEnglish: "Algunos nombres de las tablas están en inglés, como en los códigos del IRS.",
  leftNote: "Solo totales. Aquí no aparece ninguna organización, dirección ni persona. Los conteos Confirmados de 1 a 4 están ocultos, y cuando solo una celda de una tabla está oculta, también se oculta la siguiente más pequeña. Los conteos de 0 sí se muestran. Solo para aprender y revisar. No es consejo financiero ni legal.",
  leftReproduce: (command, seed) => `Para rehacerlo: ${command} (semilla fija ${seed}).`,
  downloadsTitle: "Descargar los datos",
  downloadsSub: "Archivos CSV y de texto simples. Solo organizaciones. Libres de usar; por favor cite.",
  downloadNames: {
    paper: { name: "Documento de trabajo (PDF, en inglés)", what: "El documento corto: pregunta, datos, reglas, precisión con rangos, límites y estudios abiertos." },
    report: { name: "Informe ¿Quién se queda atrás? (en inglés)", what: "Cada tabla y modelo detrás de los tres hallazgos, y cómo rehacerlos." },
    confirmed: { name: "Propiedades confirmadas (CSV)", what: "Una fila por propiedad Confirmada: ID de propiedad del Estado, el nombre como lo lista el Estado, EIN, ciudad, condado, tipo de propiedad, entidad que lo entregó, dinero y estado del reclamo." },
    groups: { name: "Grupos (CSV)", what: "Una fila por organización, con su total Confirmado." },
    likely: { name: "Coincidencias probables (CSV)", what: "Coincidencias más débiles, bien marcadas. Nunca se suman a ningún total." },
    codebook: { name: "Libro de códigos", what: "Cada columna, su archivo de origen y fecha, y las reglas (en inglés)." },
    validation: { name: "Informe de validación", what: "Cada revisión de precisión, con rangos, quién etiquetó, cobertura y sensibilidad (en inglés)." },
    reproduce: { name: "Cómo reproducirlo", what: "Comandos, fechas, tamaños y hashes de los archivos de entrada, y la prueba de correr dos veces (en inglés)." },
    citation: { name: "Archivo de cita", what: "CITATION.cff, para citar estos datos." },
    sums: { name: "Lista SHA-256", what: "Hashes para comprobar que su copia es igual a la mía." },
  },
  downloadSoon: "Próximamente",
  downloadsNote: "Ningún archivo tiene nombre, correo, teléfono ni dirección de una persona.",
  limitsTitle: "Límites",
  limits: [
    "Solo California. El archivo del Estado no tiene el EIN de los dueños, así que Confirmado depende del nombre, la ciudad y el código postal o la calle.",
    "Confirmado es cuidadoso a propósito. No encuentra algunas coincidencias reales, así que los totales se quedan cortos.",
    "Cada etiqueta de precisión es de revisores de IA. Ninguna persona las ha revisado todavía.",
    "Las cantidades son las que el Estado listó en la fecha del archivo. El Estado decide cada reclamo; una coincidencia no prueba que el dinero sea del grupo.",
    "Un pago grande es una parte grande del dinero, así que los conteos y las medianas explican mejor que el total.",
    "Soy estudiante y esto no lo ha revisado un investigador. Me gustaría que lo hiciera.",
  ],
  openTitle: "Preguntas abiertas que un estudio podría probar",
  openSub: "Cosas que no puedo responder solo. Cada una dice qué datos y qué método.",
  open: [
    { title: "¿Cuánto no encuentra Owed?", body: "Pedir a dos personas con experiencia en finanzas de organizaciones que etiqueten unos cientos de pares al azar, decir cada cuánto coinciden y estimar cobertura y precisión por tamaño del grupo, con rangos." },
    { title: "¿Quién se queda atrás, y por qué?", body: "Comparar los grupos con dinero en el Estado con todas las organizaciones por ingresos, antigüedad, condado y tipo, y probar si los grupos que se mudaron quedan sin contar." },
    { title: "¿Cuánto cobran de verdad los buscadores?", body: "Comparar el tope legal del 10% con lo que los buscadores pagados cobraron de verdad, con registros de reclamos del Estado por tipo de reclamante si el Estado los comparte." },
    { title: "¿De dónde viene el dinero?", body: "Seguir varias versiones del archivo del Estado en el tiempo: cuánto esperan las propiedades y si unas pocas entidades explican la mayor parte del dinero." },
    { title: "¿Ayuda avisarle a un grupo?", body: "Enviar avisos, con permiso, a una mitad al azar de los grupos encontrados y comparar los reclamos después. Esto necesita una revisión ética y un socio; no lo haría solo." },
  ],
  workTitle: "Trabaje en esto conmigo",
  work: "Si usted estudia organizaciones sin fines de lucro, finanzas públicas o enlace de registros y quiere hacer uno de estos estudios, me gustaría ayudar con los datos y el código. Escríbame a través del repositorio del proyecto en GitHub.",
  workLink: "Owed en GitHub",
  citeTitle: "Cómo citar",
  safetyLine: UI_ES.safetyLine,
  learningLine: "Solo para aprender y revisar. No es consejo financiero ni legal.",
  disclosure: "Hecho por un estudiante de preparatoria (high school). Claude Code y Codex (herramientas de IA) escribieron el código según mis planes; yo elegí las preguntas, las reglas y los límites.",
};
