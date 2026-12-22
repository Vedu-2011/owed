// Three short sentences at the top of /research and /method: the honest floor first. The number is read from the
// validation report (lib/ui/recall-floor.ts). Server component.
import { readRecallFloor } from "@/lib/ui/recall-floor";

const WORDS = {
  en: {
    title: "The short version",
    lines: (p: string, lo: string, hi: string) => [
      `Confirmed holds only about ${p}% of the real matches I can find (range ${lo}% to ${hi}%).`,
      "So the dollar total is a floor. The real amount is probably higher.",
      "A match can be wrong, and no result does not mean nothing is owed.",
    ],
  },
  es: {
    title: "La versión corta",
    lines: (p: string, lo: string, hi: string) => [
      `Lo confirmado tiene solo alrededor del ${p}% de las coincidencias reales que puedo encontrar (rango de ${lo}% a ${hi}%).`,
      "Por eso el total en dólares es un mínimo. Lo real probablemente es más.",
      "Una coincidencia puede estar mal, y no encontrar nada no significa que no se deba nada.",
    ],
  },
} as const;

export function RecallLead({ lang }: { lang: "en" | "es" }) {
  const floor = readRecallFloor();
  if (!floor) return null;
  const w = WORDS[lang];
  const fmt = (n: number) => n.toLocaleString(lang === "es" ? "es-US" : "en-US", { maximumFractionDigits: 1 });
  return (
    <section aria-labelledby="short-version" className="max-w-3xl space-y-3 rounded-2xl bg-amber-tint p-5 text-amber-ink" data-testid="recall-lead">
      <h2 id="short-version" className="font-heading text-2xl">{w.title}</h2>
      <ol className="space-y-2 text-lg sm:text-xl">
        {w.lines(fmt(floor.percent), fmt(floor.low), fmt(floor.high)).map((l, i) => (
          <li key={i} data-testid={`recall-lead-${i + 1}`}>{l}</li>
        ))}
      </ol>
    </section>
  );
}
