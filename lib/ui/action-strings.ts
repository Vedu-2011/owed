// Words for the action card (home search + top of a group page), English and Spanish with the same keys.
// Spanish was written by AI and is checked by code tests only. Numbers and names are passed in; none are typed here.
import type { Lang } from "@/lib/ui/strings";

export interface ActionStrings {
  loading: string;
  failed: string;
  /** Screen-reader announcement when the card shows. */
  announce: (name: string, money: string) => string;
  /** "Found it: the State is holding $1,314.20 for NAME (3 payments, Confirmed)." The name is passed as a node by the card. */
  foundLead: string;
  foundMid: string;
  foundTail: (count: number) => string;
  doneLabel: string;
  kitReady: string;
  kitButton: string;
  noteReady: string;
  noteButton: string;
  nextLabel: string;
  nextTitle: string;
  nextBody: string;
  idsLead: string;
  idLabel: string;
  copy: string;
  copied: string;
  copyFailed: string;
  copyAll: string;
  copyAllDone: string;
  copyIdFor: (id: string) => string;
  moreIds: (n: number) => string;
  claimButton: string;
  offerLead: string;
  offerLink: string;
  fullPage: string;
  back: string;
  safety: string;
  likelyTitle: string;
  likelyBody: (count: number) => string;
  likelyHow: string;
  likelyHowLink: string;
  claimHref: string;
  noneTitle: string;
  noneBody: string;
  stateSearch: string;
}

export const ACTION_EN: ActionStrings = {
  loading: "Getting the claim kit ready…",
  failed: "I couldn't get this group's kit just now. Open the group page instead.",
  announce: (name, money) => `Found it: the State is holding ${money} for ${name}. The claim kit is ready.`,
  foundLead: "Found it: the State is holding ",
  foundMid: " for ",
  foundTail: (n) => ` (${n} ${n === 1 ? "payment" : "payments"}, Confirmed).`,
  doneLabel: "Done:",
  kitReady: "Your claim kit is ready.",
  kitButton: "Print / save the claim kit",
  noteReady: "Board note drafted.",
  noteButton: "Open the board note",
  nextLabel: "Next step:",
  nextTitle: "File for free on the State's site.",
  nextBody: "Claim each of these on ClaimIt. Copy the IDs:",
  idsLead: "State IDs",
  idLabel: "State ID",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Select it",
  copyAll: "Copy all IDs",
  copyAllDone: "All IDs copied",
  copyIdFor: (id) => `Copy State ID ${id}`,
  moreIds: (n) => `Show ${n} more IDs`,
  claimButton: "Go to ClaimIt, the State's site (free)",
  offerLead: "Got a finder's offer?",
  offerLink: "Check it",
  fullPage: "See the proof on this group's page",
  back: "Back to the results",
  safety: "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.",
  likelyTitle: "I couldn't confirm this group's money.",
  likelyBody: (n) => `The State's list has ${n} ${n === 1 ? "record" : "records"} that may be this group's (Likely). I don't count them, and I can't say they are yours.`,
  likelyHow: "Look at the records, then search the State's list yourself.",
  likelyHowLink: "How to check if this is yours",
  claimHref: "/claim",
  noneTitle: "I couldn't confirm any money for this group.",
  noneBody: "No match is not the same as owed nothing. Search the State's list yourself. It's free.",
  stateSearch: "Search the State's list",
};

export const ACTION_ES: ActionStrings = {
  loading: "Preparando el kit de reclamo…",
  failed: "No pude preparar el kit de este grupo ahora. Abra la página del grupo.",
  announce: (name, money) => `Lo encontré: el Estado tiene ${money} para ${name}. El kit de reclamo está listo.`,
  foundLead: "Lo encontré: el Estado tiene ",
  foundMid: " para ",
  foundTail: (n) => ` (${n} ${n === 1 ? "pago" : "pagos"}, Confirmado).`,
  doneLabel: "Listo:",
  kitReady: "Su kit de reclamo está listo.",
  kitButton: "Imprimir / guardar el kit de reclamo",
  noteReady: "Nota para la junta redactada.",
  noteButton: "Abrir la nota para la junta",
  nextLabel: "Siguiente paso:",
  nextTitle: "Presente el reclamo gratis en el sitio del Estado.",
  nextBody: "Reclame cada uno en ClaimIt. Copie los números:",
  idsLead: "Números del Estado",
  idLabel: "Número del Estado",
  copy: "Copiar",
  copied: "Copiado",
  copyFailed: "Selecciónelo",
  copyAll: "Copiar todos los números",
  copyAllDone: "Todos copiados",
  copyIdFor: (id) => `Copiar el número del Estado ${id}`,
  moreIds: (n) => `Ver ${n} números más`,
  claimButton: "Ir a ClaimIt, el sitio del Estado (gratis)",
  offerLead: "¿Le ofrecieron un buscador?",
  offerLink: "Revise la oferta",
  fullPage: "Ver la prueba en la página del grupo",
  back: "Volver a los resultados",
  safety: "Owed no es el Estado. Reclamar es gratis en el sitio del Contralor del Estado. Nunca pague a nadie por reclamar.",
  likelyTitle: "No pude confirmar el dinero de este grupo.",
  likelyBody: (n) => `La lista del Estado tiene ${n} ${n === 1 ? "registro" : "registros"} que podrían ser de este grupo (Probable). No los cuento, y no puedo decir que sean suyos.`,
  likelyHow: "Mire los registros y luego busque usted mismo en la lista del Estado.",
  likelyHowLink: "Cómo comprobar si es suyo",
  claimHref: "/es/claim",
  noneTitle: "No pude confirmar dinero para este grupo.",
  noneBody: "Sin coincidencia no es lo mismo que no se le debe nada. Busque usted mismo en la lista del Estado. Es gratis.",
  stateSearch: "Buscar en la lista del Estado",
};

export const actionStrings = (lang: Lang): ActionStrings => (lang === "es" ? ACTION_ES : ACTION_EN);
