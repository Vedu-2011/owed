// Three short sentences at the top of /research and /method: the honest floor first. The number is read from the
// validation report (lib/ui/recall-floor.ts). Server component.
import fs from "node:fs";
import path from "node:path";
import { readRecallFloor } from "@/lib/ui/recall-floor";

// The larger second check (analysis/recall-v2/results.json). Null if the file is missing, so the line just hides.
function readSecondCheck(): { pairs: number; percent: number; low: number; high: number } | null {
  try {
    const r = JSON.parse(fs.readFileSync(path.join(process.cwd(), "analysis", "recall-v2", "results.json"), "utf8"));
    const { pointRecallConfirmed: p, recallConfirmed: c } = r.strict.recall;
    return { pairs: r.countedSampled, percent: p * 100, low: c.low * 100, high: c.high * 100 };
  } catch {
    return null;
  }
}

const WORDS = {
  en: {
    title: "The short version",
    lines: (p: string, lo: string, hi: string) => [
      `Confirmed holds only about ${p}% of the real matches I can find (range ${lo}% to ${hi}%).`,
      "So the dollar total is a floor. The real amount is probably higher.",
      "A match can be wrong, and no result does not mean nothing is owed.",
    ],
    second: (n: string, p: string, lo: string, hi: string) =>
      `A larger second check on Dec 23 (${n} pairs, each read by two blind AI reviewers) found ${p}% (95% range ${lo}% to ${hi}%). Both say the total is a floor.`,
  },
  es: {
    title: "La versión corta",
    lines: (p: string, lo: string, hi: string) => [
      `Lo confirmado tiene solo alrededor del ${p}% de las coincidencias reales que puedo encontrar (rango de ${lo}% a ${hi}%).`,
      "Por eso el total en dólares es un mínimo. Lo real probablemente es más.",
      "Una coincidencia puede estar mal, y no encontrar nada no significa que no se deba nada.",
    ],
    second: (n: string, p: string, lo: string, hi: string) =>
      `Una segunda revisión más grande, el 23 de diciembre (${n} pares, cada uno leído a ciegas por dos revisores de IA), encontró ${p}% (rango de 95%: ${lo}% a ${hi}%). Las dos dicen que el total es un mínimo.`,
  },
} as const;

export function RecallLead({ lang }: { lang: "en" | "es" }) {
  const floor = readRecallFloor();
  if (!floor) return null;
  const w = WORDS[lang];
  const fmt = (n: number) => n.toLocaleString(lang === "es" ? "es-US" : "en-US", { maximumFractionDigits: 1 });
  const fmt1 = (n: number) => n.toLocaleString(lang === "es" ? "es-US" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const second = readSecondCheck();
  return (
    <section aria-labelledby="short-version" className="max-w-3xl space-y-3 rounded-2xl bg-amber-tint p-5 text-amber-ink" data-testid="recall-lead">
      <h2 id="short-version" className="font-heading text-2xl">{w.title}</h2>
      <ol className="space-y-2 text-lg sm:text-xl">
        {w.lines(fmt(floor.percent), fmt(floor.low), fmt(floor.high)).map((l, i) => (
          <li key={i} data-testid={`recall-lead-${i + 1}`}>{l}</li>
        ))}
      </ol>
      {second ? (
        <p className="text-base sm:text-lg" data-testid="recall-lead-second">
          {w.second(second.pairs.toLocaleString(lang === "es" ? "es-US" : "en-US"), fmt1(second.percent), fmt1(second.low), fmt1(second.high))}
        </p>
      ) : null}
    </section>
  );
}
