// Words for the first screen and the sections right under it on the home page. The numbers inside them are passed
// in by the page, which reads them from the published files.
import type { Lang } from "@/lib/ui/strings";

export interface StoryStrings {
  /** The big statement under the headline. The middle part gets the marker. */
  say: readonly [string, string, string];
  /** The one sentence under the headline: what Owed does and for whom. */
  what: string;
  /** The one button on the first screen. It opens a real group's result. */
  tryIt: string;
  /** The same button when the site runs on the made-up practice data. */
  tryPractice: string;
  /** The label over the search box. */
  wayIn: string;
  /** Same sentence as the top of /research, with the number read from the validation report. */
  recall: (percent: string, low: string, high: string) => string;
  stepOf: (n: number, of: number) => string;
  payTo: string;
  /** Top line of the picture: a small, ordinary amount, not the outlier. */
  typicalFind: string;
}

export const STORY: Record<Lang, StoryStrings> = {
  en: {
    what: "Owed checks the State's list for your nonprofit and, if money is there, gets the free claim ready to file.",
    tryIt: "Try it with a real group",
    tryPractice: "Try it with a practice group",
    wayIn: "Type your nonprofit's name",
    say: ["Confirmed means the name and town matched, and the ZIP code or street too.", "It is a floor.", "The real amount is probably higher."],
    recall: (p, lo, hi) => `Confirmed holds only about ${p}% of the real matches I can find (range ${lo}% to ${hi}%).`,
    stepOf: (n, of) => `Step ${n} of ${of}`,
    payTo: "Held for",
    typicalFind: "A typical find",
  },
  es: {
    what: "Owed busca su organización en la lista del Estado y, si hay dinero, le deja listo el reclamo gratis para presentar.",
    tryIt: "Pruébelo con un grupo real",
    tryPractice: "Pruébelo con un grupo de práctica",
    wayIn: "Escriba el nombre de su organización",
    say: ["Confirmado quiere decir que coinciden el nombre, la ciudad y el código postal o la calle.", "Es un mínimo.", "Lo real probablemente es más."],
    recall: (p, lo, hi) => `Lo confirmado tiene solo alrededor del ${p}% de las coincidencias reales que puedo encontrar (rango de ${lo}% a ${hi}%).`,
    stepOf: (n, of) => `Paso ${n} de ${of}`,
    payTo: "Guardado para",
    typicalFind: "Un hallazgo típico",
  },
};

/** Splits the headline's second part into the gold first word, the middle, and the bright ending that starts at
 *  the group count. Null when the sentence does not have that shape (then it is shown plain). */
export function leadParts(lead: string, count: string): { stamp: string; middle: string; bright: string } | null {
  const at = lead.indexOf(count);
  const stamp = /^[^\s,]+/.exec(lead)?.[0] ?? "";
  if (at <= stamp.length || !stamp) return null;
  return { stamp, middle: lead.slice(stamp.length, at), bright: lead.slice(at) };
}
