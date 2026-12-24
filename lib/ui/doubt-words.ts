// The one warning a group gets when my own accuracy check did not agree with its match. Safe for browser code.
import type { Lang } from "@/lib/ui/strings";

export type Doubt = "wrong" | "unsure";
export interface DoubtText { title: string; body: string }

export const DOUBT_WORDS: Readonly<Record<Lang, Readonly<Record<Doubt, DoubtText>>>> = {
  en: {
    wrong: {
      title: "My own accuracy check found this match wrong.",
      body: "The money looks like it belongs to a different group. Check with the State before you claim it.",
    },
    unsure: {
      title: "My own accuracy check could not confirm this match.",
      body: "The money may belong to a different group. Check with the State before you claim it.",
    },
  },
  es: {
    wrong: {
      title: "Mi propia revisión encontró que esta coincidencia está equivocada.",
      body: "El dinero parece ser de otro grupo. Pregunte al Estado antes de reclamarlo.",
    },
    unsure: {
      title: "Mi propia revisión no pudo comprobar esta coincidencia.",
      body: "El dinero podría ser de otro grupo. Pregunte al Estado antes de reclamarlo.",
    },
  },
};

/** Short tag for a search row, in place of "confirmed". */
export const DOUBT_TAG: Readonly<Record<Lang, string>> = { en: "check with the State", es: "pregunte al Estado" };
