// Words for the "How the pipeline works" section of /method (EN + ES). Every number comes from pipeline.json
// (scripts/pipeline-stats/build.mjs copies them by code from the run files) or from facts.ts (checked against the notes).
// With no pipeline.json (made-up sample data) the steps show without numbers.
import { confirmedAddsUp, pairsOneIn, sameBothWays, type PipelineStats } from "@/lib/ui/pipeline";
import { BUG_FACTS } from "./facts";

export type StageKey =
  | "state" | "groups" | "irs" | "blocking" | "pairs" | "rules"
  | "confirmed" | "likely" | "cantTell" | "privacy" | "published";

export interface Stage {
  /** One or two short lines (the diagram does not wrap text). */
  label: readonly string[];
  /** The big number, already formatted, or null. */
  value: string | null;
  detail: readonly string[];
}

export interface Fact {
  title: string;
  body: string;
}

export interface PipelineStrings {
  heading: string;
  intro: string;
  title: string;
  subtitle: string | null;
  stages: Record<StageKey, Stage>;
  /** Short lines for the bottom strip of the video picture. */
  strip: readonly string[];
  factsHeading: string;
  facts: readonly Fact[];
  /** One sentence that connects the Confirmed count, the held-back records, the published files and the home page. */
  reconcile: string | null;
  /** The same steps as plain sentences, for screen readers. */
  steps: readonly string[];
}

const n = (x: number) => x.toLocaleString("en-US");
const billions = (x: number) => Math.round(x / 1e9).toLocaleString("en-US");
const minutes = (s: number) => Math.round(s / 60);
const seconds = (s: number) => Math.round(s);
const underGb = (mib: number) => Math.ceil(mib / 1024);

const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
};
function shortDate(iso: string, lang: "en" | "es"): string {
  const [y, m, d] = iso.split("-").map(Number);
  const month = MONTHS[lang][m - 1];
  return lang === "en" ? `${month} ${d}, ${y}` : `${d} ${month} ${y}`;
}

function steps(s: Record<StageKey, Stage>): string[] {
  const line = (k: StageKey) => [s[k].label.join(" "), s[k].value, s[k].detail.join(" ")].filter(Boolean).join(": ");
  return (Object.keys(s) as StageKey[]).map(line);
}

function english(p: PipelineStats | null): PipelineStrings {
  const stages: Record<StageKey, Stage> = {
    state: { label: ["State file"], value: p && n(p.stateRows), detail: ["rows: money the State holds", "for an owner"] },
    groups: { label: ["Keep rows that", "look like a group"], value: p && n(p.ownerRowsMatched), detail: ["words like PTA, church,", "school, foundation, inc."] },
    irs: { label: ["IRS list of", "California groups"], value: p && n(p.irsGroups), detail: ["tax-exempt groups"] },
    blocking: { label: ["Blocking:", "make short lists"], value: null, detail: ["only compare names that share", "a ZIP, or a city and a word"] },
    pairs: {
      label: ["Pairs scored"],
      value: p && n(p.pairsScored),
      detail: p ? [`not all ${billions(p.pairsIfAll)} billion pairs:`, `about 1 in ${n(pairsOneIn(p))}`] : ["not every row against", "every group"],
    },
    rules: { label: ["Rules decide"], value: null, detail: ["name, city, ZIP and street;", "plain code, written first"] },
    confirmed: { label: ["Confirmed"], value: p && n(p.tiers.confirmed), detail: ["counted"] },
    likely: { label: ["Likely"], value: p && n(p.tiers.likely), detail: ["shown, never counted"] },
    cantTell: { label: ["Can't tell"], value: p && n(p.tiers.cantTell), detail: ["never counted"] },
    privacy: {
      label: ["Privacy check"],
      value: p && n(p.heldBack.groups),
      detail: ["groups held back, so no", "private person is named"],
    },
    published: {
      label: ["Published files"],
      value: p && n(p.published.confirmedProperties),
      detail: p
        ? [`Confirmed, in ${n(p.published.confirmedGroups)} groups`, `${p.published.megabytes} MB in all`, `${p.published.people} private people`]
        : ["small files, one per group", "no private people", "nothing to log in to"],
    },
  };
  const twiceOk = p ? sameBothWays(p) : false;
  return {
    heading: "How the pipeline works",
    intro:
      "This is every step from the State's file to the numbers on this site. Code does each step, the same way every time. No AI decides a match.",
    title: "How Owed turns two public files into a short, safe list",
    subtitle: p ? `State file of ${shortDate(p.fileDate, "en")} · IRS list of ${shortDate(p.irsDate, "en")}` : null,
    stages,
    strip: p
      ? [
          twiceOk ? `Same answer twice: ${n(p.twice.rows)} rows` : "Run twice and compared",
          `${minutes(p.run.seconds)} minutes on a laptop`,
          `${n(p.tests.passed)} tests pass`,
          `${p.published.people} private people found`,
        ]
      : [],
    reconcile: p && confirmedAddsUp(p)
      ? `How the numbers connect: ${n(p.tiers.confirmed)} Confirmed records, minus ${n(p.heldBack.confirmed)} held back for privacy, leaves ${n(p.published.confirmedProperties)} published, for ${n(p.published.confirmedGroups)} groups. ${n(p.published.groupsWithCash)} of those groups are owed cash. That is the number on the home page.`
      : null,
    factsHeading: "For engineers",
    facts: p
      ? [
          {
            title: "Same answer twice",
            body: twiceOk
              ? `I ran the whole match again from scratch with the same code and files. All ${n(p.twice.rows)} output rows came out the same, checked both ways with DuckDB (0 differences). Both runs had the same fingerprint (${p.runKey}), a SHA-256 of the code and both input files.`
              : `I ran the whole match again from scratch. The two runs had ${n(p.twice.onlyInFirst + p.twice.onlyInSecond)} different rows.`,
          },
          {
            title: "Runs on a laptop",
            body: `The full match takes about ${minutes(p.run.seconds)} minutes (${seconds(p.run.seconds)} seconds) on my laptop and uses less than ${underGb(p.run.peakMiB)} GB of memory. Each step saves its work, so a stopped run picks up where it left off.`,
          },
          {
            title: "Tests",
            body: `${n(p.tests.passed)} automated tests pass. Some read the real published files and check that the money adds up and that no private person, email or phone number is in them.`,
          },
          {
            title: "A bug I found and fixed",
            body: `A university was matched to a student honor society, because the honor society's IRS record lists the campus name. I added a rule and a test for it ("${p.tests.regressionTest}"). ${BUG_FACTS.wrongConfirmed.value} wrong Confirmed matches became Can't tell.`,
          },
        ]
      : [],
    steps: steps(stages),
  };
}

function spanish(p: PipelineStats | null): PipelineStrings {
  const stages: Record<StageKey, Stage> = {
    state: { label: ["Archivo del Estado"], value: p && n(p.stateRows), detail: ["filas: dinero que el Estado", "guarda para un dueño"] },
    groups: { label: ["Quedan las filas que", "parecen un grupo"], value: p && n(p.ownerRowsMatched), detail: ["palabras como PTA, iglesia,", "escuela, fundación, inc."] },
    irs: { label: ["Lista del IRS de", "grupos de California"], value: p && n(p.irsGroups), detail: ["grupos exentos de impuestos"] },
    blocking: { label: ["Bloques:", "listas cortas"], value: null, detail: ["solo compara nombres con el", "mismo ZIP, o ciudad y palabra"] },
    pairs: {
      label: ["Pares comparados"],
      value: p && n(p.pairsScored),
      detail: p ? [`no los ${billions(p.pairsIfAll)} mil millones:`, `más o menos 1 de cada ${n(pairsOneIn(p))}`] : ["no cada fila contra", "cada grupo"],
    },
    rules: { label: ["Las reglas deciden"], value: null, detail: ["nombre, ciudad, ZIP y calle;", "código simple, escrito antes"] },
    confirmed: { label: ["Confirmado"], value: p && n(p.tiers.confirmed), detail: ["se cuenta"] },
    likely: { label: ["Probable"], value: p && n(p.tiers.likely), detail: ["se muestra, nunca se cuenta"] },
    cantTell: { label: ["No se sabe"], value: p && n(p.tiers.cantTell), detail: ["nunca se cuenta"] },
    privacy: {
      label: ["Revisión de privacidad"],
      value: p && n(p.heldBack.groups),
      detail: ["grupos retenidos, para no", "nombrar a ninguna persona"],
    },
    published: {
      label: ["Archivos publicados"],
      value: p && n(p.published.confirmedProperties),
      detail: p
        ? [`confirmados, en ${n(p.published.confirmedGroups)} grupos`, `${p.published.megabytes} MB en total`, `${p.published.people} personas particulares`]
        : ["archivos chicos, uno por grupo", "ninguna persona particular", "sin cuenta ni contraseña"],
    },
  };
  const twiceOk = p ? sameBothWays(p) : false;
  return {
    heading: "Cómo funciona el proceso",
    intro:
      "Aquí está cada paso, desde el archivo del Estado hasta los números de este sitio. El código hace cada paso, siempre igual. Ninguna IA decide una coincidencia.",
    title: "Cómo Owed convierte dos archivos públicos en una lista corta y segura",
    subtitle: p ? `Archivo del Estado del ${shortDate(p.fileDate, "es")} · lista del IRS del ${shortDate(p.irsDate, "es")}` : null,
    stages,
    strip: p
      ? [
          twiceOk ? `Igual dos veces: ${n(p.twice.rows)} filas` : "Ejecutado dos veces y comparado",
          `${minutes(p.run.seconds)} minutos en una laptop`,
          `${n(p.tests.passed)} pruebas pasan`,
          `${p.published.people} personas particulares halladas`,
        ]
      : [],
    reconcile: p && confirmedAddsUp(p)
      ? `Cómo se conectan los números: ${n(p.tiers.confirmed)} registros Confirmados, menos ${n(p.heldBack.confirmed)} retenidos por privacidad, dejan ${n(p.published.confirmedProperties)} publicados, para ${n(p.published.confirmedGroups)} grupos. ${n(p.published.groupsWithCash)} de esos grupos tienen dinero en efectivo a su nombre. Ese es el número de la página principal.`
      : null,
    factsHeading: "Para ingenieros",
    facts: p
      ? [
          {
            title: "El mismo resultado dos veces",
            body: twiceOk
              ? `Ejecuté toda la comparación otra vez desde cero, con el mismo código y los mismos archivos. Las ${n(p.twice.rows)} filas salieron iguales, revisadas en las dos direcciones con DuckDB (0 diferencias). Las dos ejecuciones tuvieron la misma huella (${p.runKey}), un SHA-256 del código y de los dos archivos de entrada.`
              : `Ejecuté toda la comparación otra vez desde cero. Las dos ejecuciones tuvieron ${n(p.twice.onlyInFirst + p.twice.onlyInSecond)} filas distintas.`,
          },
          {
            title: "Funciona en una laptop",
            body: `Toda la comparación tarda unos ${minutes(p.run.seconds)} minutos (${seconds(p.run.seconds)} segundos) en mi laptop y usa menos de ${underGb(p.run.peakMiB)} GB de memoria. Cada paso guarda su trabajo, así que si se detiene, sigue donde quedó.`,
          },
          {
            title: "Pruebas",
            body: `${n(p.tests.passed)} pruebas automáticas pasan. Algunas leen los archivos publicados reales y revisan que el dinero cuadre y que no haya ninguna persona particular, correo ni teléfono.`,
          },
          {
            title: "Un error que encontré y arreglé",
            body: `Una universidad coincidía con una sociedad de honor de estudiantes, porque el registro del IRS de esa sociedad lleva el nombre del campus. Agregué una regla y una prueba ("${p.tests.regressionTest}"). ${BUG_FACTS.wrongConfirmed.value} coincidencias Confirmadas equivocadas pasaron a No se sabe.`,
          },
        ]
      : [],
    steps: steps(stages),
  };
}

export function pipelineStrings(lang: "en" | "es", p: PipelineStats | null): PipelineStrings {
  return lang === "es" ? spanish(p) : english(p);
}
