// /method: one table that says which check backs which claim, so no number is used for a claim it cannot support.
// Server component. All counts come from lib/ui/evidence-map.ts.
import { buildEvidenceMap } from "@/lib/ui/evidence-map";

const MONTHS_ES: Record<string, string> = {
  January: "enero", February: "febrero", March: "marzo", April: "abril", May: "mayo", June: "junio",
  July: "julio", August: "agosto", September: "septiembre", October: "octubre", November: "noviembre", December: "diciembre",
};

/** "December 17, 2026" -> "17 de diciembre de 2026"; anything else is returned unchanged. */
function esDate(date: string): string {
  const m = /^([A-Za-z]+) (\d{1,2}), (\d{4})$/.exec(date);
  return m && MONTHS_ES[m[1]] ? `${m[2]} de ${MONTHS_ES[m[1]]} de ${m[3]}` : date;
}


const WORDS = {
  en: {
    title: "Which check backs which claim",
    intro: "Each claim below is backed by one set of pairs, and I do not use a number for a claim it cannot support. Two blind Claude reviewers (not a person) labeled every pair.",
    head: ["Claim", "Backed by", "Result"],
    rows: (m: NonNullable<ReturnType<typeof buildEvidenceMap>>) => {
      const out: string[][] = [];
      if (m.draws.length > 0) {
        out.push([
          "A Confirmed match is almost always right.",
          "The random draws of Confirmed pairs made after the fix. Each draw is new pairs, and each is its own line.",
          m.draws.map((c) => `${c.date}: ${c.same} of ${c.shown} same, ${c.different} wrong, ${c.cantTell} could not be called.`).join(" "),
        ]);
      }
      if (m.street) {
        out.push([
          "The street rule moved properties up to Confirmed safely.",
          `${m.street.date}: ${m.street.shown} properties drawn only from the ones the street rule moved. It is a different group of pairs from the draws above.`,
          `${m.street.same} same, ${m.street.different} different, ${m.street.cantTell} could not be called.`,
        ]);
      }
      if (m.first) {
        out.push([
          "I found and fixed a real mistake.",
          `${m.first.date}, before the fix: ${m.first.shown} Confirmed pairs in the first test. This is history, not proof for today's rules.`,
          `${m.first.same} right, ${m.first.different} wrong.`,
        ]);
      }
      if (m.recall) {
        out.push([
          "The dollar total is a floor, not the whole amount.",
          "A separate recall study (how many real matches Owed misses), not a precision check.",
          `Confirmed holds about ${m.recall.percent}% of the real matches I can find (95% range ${m.recall.low}% to ${m.recall.high}%).`,
        ]);
      }
      return out;
    },
    note: "A pair that both reviewers labeled the same counts as same; a split counts as can't tell. Oklahoma has its own check on its own page.",
  },
  es: {
    title: "Qué revisión respalda cada afirmación",
    intro: "Cada afirmación de abajo se apoya en un solo conjunto de pares, y no uso un número para una afirmación que no puede respaldar. Dos revisores de Claude a ciegas (no una persona) etiquetaron cada par.",
    head: ["Afirmación", "Respaldada por", "Resultado"],
    rows: (m: NonNullable<ReturnType<typeof buildEvidenceMap>>) => {
      const out: string[][] = [];
      if (m.draws.length > 0) {
        out.push([
          "Una coincidencia Confirmada casi siempre es correcta.",
          "Los sorteos al azar de pares Confirmados después del arreglo. Cada sorteo son pares nuevos, y cada uno es su propia línea.",
          m.draws.map((c) => `${esDate(c.date)}: ${c.same} de ${c.shown} iguales, ${c.different} mal, ${c.cantTell} no se pudieron decidir.`).join(" "),
        ]);
      }
      if (m.street) {
        out.push([
          "La regla de la calle pasó propiedades a Confirmado de forma confiable.",
          `${esDate(m.street.date)}: ${m.street.shown} propiedades sacadas solo de las que subió la regla de la calle. Es otro grupo de pares distinto de los sorteos de arriba.`,
          `${m.street.same} iguales, ${m.street.different} distintos, ${m.street.cantTell} no se pudieron decidir.`,
        ]);
      }
      if (m.first) {
        out.push([
          "Encontré y arreglé un error real.",
          `${esDate(m.first.date)}, antes del arreglo: ${m.first.shown} pares Confirmados en la primera prueba. Es historia, no prueba de las reglas de hoy.`,
          `${m.first.same} bien, ${m.first.different} mal.`,
        ]);
      }
      if (m.recall) {
        out.push([
          "El total en dólares es un mínimo, no todo el monto.",
          "Un estudio aparte de cobertura (cuántas coincidencias reales se le escapan a Owed), no una revisión de precisión.",
          `Lo confirmado tiene alrededor del ${m.recall.percent}% de las coincidencias reales que puedo encontrar (rango de 95%: ${m.recall.low}% a ${m.recall.high}%).`,
        ]);
      }
      return out;
    },
    note: "Un par que los dos revisores etiquetaron igual cuenta como igual; si no coinciden, cuenta como no se sabe. Oklahoma tiene su propia revisión en su propia página.",
  },
} as const;

export function EvidenceTable({ lang }: { lang: "en" | "es" }) {
  const w = WORDS[lang];
  const rows = w.rows(buildEvidenceMap());
  if (rows.length === 0) return null;
  return (
    <section aria-labelledby="evidence-h" className="flex flex-col gap-4" data-testid="evidence-map">
      <h2 id="evidence-h" className="text-2xl font-semibold sm:text-3xl">{w.title}</h2>
      <p>{w.intro}</p>
      <ul role="list" className="flex flex-col gap-3">
        {rows.map(([claim, backed, result]) => (
          <li key={claim} className="flex flex-col gap-1 rounded-xl bg-[#ECEAE4] p-4 text-[#1C2420]" data-testid="evidence-row">
            <p className="font-semibold">{claim}</p>
            <p><span className="font-semibold">{w.head[1]}: </span>{backed}</p>
            <p><span className="font-semibold">{w.head[2]}: </span>{result}</p>
          </li>
        ))}
      </ul>
      <p className="text-[#55605A]">{w.note}</p>
    </section>
  );
}
