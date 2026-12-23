// Three short sentences at the top of /research: the honest floor first. The lead number comes from the larger Dec 23
// check (lib/ui/recall-floor.ts, analysis/recall-v2/results.json, imported so it is in the server bundle); the line
// under it names the first, smaller check from the validation report. Server component.
import recallV2 from "@/analysis/recall-v2/results.json";
import { readFirstRecall, readRecallFloor } from "@/lib/ui/recall-floor";

const WORDS = {
  en: {
    title: "The short version",
    lines: (p: string, lo: string, hi: string) => [
      `Confirmed holds only about ${p}% of the real matches I can find (range ${lo}% to ${hi}%).`,
      "So the dollar total is a floor. The real amount is probably higher.",
      "A match can be wrong, and no result does not mean nothing is owed.",
    ],
    second: (lead: string, n: string, p: string, lo: string, hi: string) =>
      `The ${lead}% comes from my larger check on Dec 23 (${n} pairs, each read by two blind AI reviewers). A first, smaller check found ${p}% (range ${lo}% to ${hi}%).`,
  },
  es: {
    title: "La versión corta",
    lines: (p: string, lo: string, hi: string) => [
      `Lo confirmado tiene solo alrededor del ${p}% de las coincidencias reales que puedo encontrar (rango de ${lo}% a ${hi}%).`,
      "Por eso el total en dólares es un mínimo. Lo real probablemente es más.",
      "Una coincidencia puede estar mal, y no encontrar nada no significa que no se deba nada.",
    ],
    second: (lead: string, n: string, p: string, lo: string, hi: string) =>
      `El ${lead}% viene de mi revisión más grande, el 23 de diciembre (${n} pares, cada uno leído a ciegas por dos revisores de IA). Una primera revisión, más pequeña, encontró ${p}% (rango de ${lo}% a ${hi}%).`,
  },
} as const;

export function RecallLead({ lang }: { lang: "en" | "es" }) {
  const floor = readRecallFloor();
  if (!floor) return null;
  const w = WORDS[lang];
  const fmt = (n: number) => n.toLocaleString(lang === "es" ? "es-US" : "en-US", { maximumFractionDigits: 1 });
  const pairs = recallV2.countedSampled.toLocaleString(lang === "es" ? "es-US" : "en-US");
  const first = readFirstRecall();
  return (
    <section aria-labelledby="short-version" className="max-w-3xl space-y-3 rounded-2xl bg-amber-tint p-5 text-amber-ink" data-testid="recall-lead">
      <h2 id="short-version" className="font-heading text-2xl">{w.title}</h2>
      <ol className="space-y-2 text-lg sm:text-xl">
        {w.lines(fmt(floor.percent), fmt(floor.low), fmt(floor.high)).map((l, i) => (
          <li key={i} data-testid={`recall-lead-${i + 1}`}>{l}</li>
        ))}
      </ol>
      {first ? (
        <p className="text-base sm:text-lg" data-testid="recall-lead-second">
          {w.second(fmt(floor.percent), pairs, fmt(first.percent), fmt(first.low), fmt(first.high))}
        </p>
      ) : null}
    </section>
  );
}
