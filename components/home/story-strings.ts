// Words for the scroll story on the home page (the sections under the headline). The numbers inside them are passed
// in by the page, which reads them from the published files.
import type { Lang } from "@/lib/ui/strings";

export interface StoryStrings {
  /** The big statement under the headline. The middle part gets the marker. */
  say: readonly [string, string, string];
  /** The label over the search box: the one way into the app on the first screen. */
  wayIn: string;
  /** Same sentence as the top of /research, with the number read from the validation report. */
  recall: (percent: string, low: string, high: string) => string;
  reelTitle: string;
  reelSub: string;
  reelOpen: (label: string) => string;
  stepOf: (n: number, of: number) => string;
  payTo: string;
  checkIssuer: (date: string) => string;
  /** Top line of the check when it shows the typical find (a small, ordinary amount, not the outlier). */
  typicalFind: string;
}

export const STORY: Record<Lang, StoryStrings> = {
  en: {
    wayIn: "Type your nonprofit's name, and Owed gets your claim ready",
    say: ["Confirmed means the name and town matched, and the ZIP code or street too.", "It is a floor.", "The real amount is probably higher."],
    recall: (p, lo, hi) => `Confirmed holds only about ${p}% of the real matches I can find (range ${lo}% to ${hi}%).`,
    reelTitle: "Look inside",
    reelSub: "Short recordings of the real pages. Pick one to open it.",
    reelOpen: (label) => `Open: ${label}`,
    stepOf: (n, of) => `Step ${n} of ${of}`,
    payTo: "Held for",
    checkIssuer: (date) => `State Controller file of ${date}`,
    typicalFind: "A typical find",
  },
  es: {
    wayIn: "Escriba el nombre de su organización y Owed le prepara el reclamo",
    say: ["Confirmado quiere decir que coinciden el nombre, la ciudad y el código postal o la calle.", "Es un mínimo.", "Lo real probablemente es más."],
    recall: (p, lo, hi) => `Lo confirmado tiene solo alrededor del ${p}% de las coincidencias reales que puedo encontrar (rango de ${lo}% a ${hi}%).`,
    reelTitle: "Mira por dentro",
    reelSub: "Grabaciones cortas de las páginas reales. Elige una para abrirla.",
    reelOpen: (label) => `Abrir: ${label}`,
    stepOf: (n, of) => `Paso ${n} de ${of}`,
    payTo: "Guardado para",
    checkIssuer: (date) => `Archivo del Contralor del ${date}`,
    typicalFind: "Un hallazgo típico",
  },
};

/** Splits the headline's second part into the stamped first word, the middle, and the bright ending that starts at
 *  the group count. Null when the sentence does not have that shape (then it is shown plain). */
export function leadParts(lead: string, count: string): { stamp: string; middle: string; bright: string } | null {
  const at = lead.indexOf(count);
  const stamp = /^[^\s,]+/.exec(lead)?.[0] ?? "";
  if (at <= stamp.length || !stamp) return null;
  return { stamp, middle: lead.slice(stamp.length, at), bright: lead.slice(at) };
}
