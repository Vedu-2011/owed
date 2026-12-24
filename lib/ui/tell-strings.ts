// Words for the "Tell this group" kit (group page box, printable notice, copied message), English and Spanish.
// Spanish was written by AI and is checked by code tests only (same keys, same safety facts).
import type { TellStatus } from "@/lib/ui/tell-group";
import type { Lang } from "@/lib/ui/strings";

export interface MessageArgs {
  status: TellStatus;
  name: string;
  city: string;
  /** Formatted Confirmed dollars (status confirmed) or Likely dollars (status likely). "" when the records have no amount. */
  amount: string;
  /** Formatted Likely dollars shown next to a Confirmed amount, or "". */
  likelyToo: string;
  date: string;
  ids: readonly string[];
  more: number;
  url: string;
}

export interface TellStrings {
  kitTitle: string;
  kitBody: (name: string) => string;
  kitNever: string;
  noticeLink: string;
  copyButton: string;
  copied: string;
  copyFail: string;
  messageLabel: string;
  // The notice
  noticeTitle: string;
  noticeFor: string;
  printButton: string;
  printHint: string;
  backToGroup: string;
  lead: (a: MessageArgs) => string;
  likelyToo: (dollars: string) => string;
  likelyWarn: string;
  maybeWarn: string;
  fileLine: (date: string) => string;
  proofTitle: string;
  proofSub: string;
  idsTitle: string;
  idsNote: string;
  idsMore: (n: number) => string;
  likelyTag: string;
  pendingTag: string;
  noAmount: string;
  stepsTitle: string;
  steps: readonly { title: string; body: string }[];
  whoCanClaim: string;
  qrLabel: string;
  qrLabelDoubted: string;
  /** What a screen reader says for the QR code. */
  qrAria: (url: string) => string;
  madeWith: string;
  message: (a: MessageArgs) => string;
}

const idList = (ids: readonly string[], more: number, and: string, moreWord: string) =>
  ids.length === 0 ? "" : `${ids.join(", ")}${more > 0 ? ` ${and} ${more} ${moreWord}` : ""}`;

export const TELL_EN: TellStrings = {
  kitTitle: "Tell this group",
  kitBody: (name) => `This group may not know about this money. If you know someone at ${name}, give them the printable notice or send them a short message.`,
  kitNever: "Owed never sends anything. You choose whether to tell them.",
  noticeLink: "Open the printable notice",
  copyButton: "Copy a short message",
  copied: "Message copied. Paste it into an email or a text.",
  copyFail: "Could not copy. Select the message above and copy it yourself.",
  messageLabel: "The message",
  noticeTitle: "Notice",
  noticeFor: "For",
  printButton: "Print this notice",
  printHint: "Fits on one page. Hand it to the group's treasurer or bring it to a board meeting.",
  backToGroup: "← Back to the group page",
  lead: (a) => {
    if (a.status === "confirmed") return a.amount
      ? `California's State Controller is holding ${a.amount} for ${a.name}.`
      : `California's State Controller is holding property (not cash) for ${a.name}.`;
    if (a.status === "likely") return a.amount
      ? `California's State Controller may be holding ${a.amount} for ${a.name}.`
      : `California's State Controller may be holding property for ${a.name}.`;
    if (a.status === "maybe") return `The State Controller's file has records that might belong to ${a.name}.`;
    return `The records the State Controller held for ${a.name} have already been paid out.`;
  },
  likelyToo: (d) => `Plus ${d} that is likely theirs (a Likely match, not counted above).`,
  likelyWarn: "This is a Likely match: very close, but not proven. Check the details before you claim.",
  maybeWarn: "I can't tell if these are this group's. Check them yourself on the State's site.",
  fileLine: (d) => `From the State Controller's unclaimed property file dated ${d}.`,
  proofTitle: "The proof",
  proofSub: "The State's record next to this group's IRS record:",
  idsTitle: "The State's property IDs",
  idsNote: "Search for the group's name on ClaimIt and look for these IDs.",
  idsMore: (n) => `and ${n.toLocaleString("en-US")} more on the group page`,
  likelyTag: "Likely",
  pendingTag: "claim started",
  noAmount: "no dollar amount",
  stepsTitle: "How to claim it: free, 3 steps",
  steps: [
    { title: "Find it", body: "Go to claimit.ca.gov, the State's site. Search for the group's name and pick each item that is the group's." },
    { title: "File the claim", body: "Pick the claim type “Business,” add the group's mailing address, sign online and write down the claim number." },
    { title: "Send the papers", body: "The State emails a form that lists the papers it needs. Upload them on ClaimIt or mail them." },
  ],
  whoCanClaim: "Who can claim: a person allowed to sign for the group, like an officer.",
  qrLabel: "Scan for the proof and every record:",
  qrLabelDoubted: "Scan for this group's page:",
  qrAria: (url) => `QR code that opens ${url}`,
  madeWith: "Made with Owed, a free site that matches the State's file to the IRS list of nonprofits.",
  message: (a) => {
    const ids = idList(a.ids, a.more, "and", "more");
    const lead = a.status === "confirmed"
      ? `California's State Controller is holding ${a.amount || "property"} for ${a.name} (${a.city}), says the State's unclaimed property file dated ${a.date}.`
      : a.status === "likely"
        ? `California's State Controller may be holding ${a.amount || "property"} for ${a.name} (${a.city}), says the State's unclaimed property file dated ${a.date}. It is a likely match, not proven, so check the details.`
        : `The State Controller's unclaimed property file (dated ${a.date}) has records that might belong to ${a.name} (${a.city}). It isn't certain.`;
    return [
      lead,
      "Claiming is free on the State's own site, claimit.ca.gov. Search for the group's name.",
      ids ? `Property IDs: ${ids}.` : "",
      `Proof and the 3 steps: ${a.url}`,
      "Never pay anyone to claim.",
    ].filter(Boolean).join(" ");
  },
};

export const TELL_ES: TellStrings = {
  kitTitle: "Avísele a este grupo",
  kitBody: (name) => `Es posible que este grupo no sepa de este dinero. Si conoce a alguien de ${name}, entréguele el aviso para imprimir o mándele un mensaje corto.`,
  kitNever: "Owed nunca envía nada. Usted decide si les avisa.",
  noticeLink: "Abrir el aviso para imprimir",
  copyButton: "Copiar un mensaje corto",
  copied: "Mensaje copiado. Péguelo en un correo o un mensaje de texto.",
  copyFail: "No se pudo copiar. Seleccione el mensaje de arriba y cópielo usted.",
  messageLabel: "El mensaje",
  noticeTitle: "Aviso",
  noticeFor: "Para",
  printButton: "Imprimir este aviso",
  printHint: "Cabe en una página. Entrégueselo al tesorero del grupo o llévelo a una reunión de la junta directiva.",
  backToGroup: "← Volver a la página del grupo",
  lead: (a) => {
    if (a.status === "confirmed") return a.amount
      ? `El Contralor del Estado de California está guardando ${a.amount} para ${a.name}.`
      : `El Contralor del Estado de California está guardando bienes (no dinero en efectivo) para ${a.name}.`;
    if (a.status === "likely") return a.amount
      ? `Es posible que el Contralor del Estado de California esté guardando ${a.amount} para ${a.name}.`
      : `Es posible que el Contralor del Estado de California esté guardando bienes para ${a.name}.`;
    if (a.status === "maybe") return `El archivo del Contralor del Estado tiene registros que podrían ser de ${a.name}.`;
    return `Los registros que el Contralor del Estado guardaba para ${a.name} ya se pagaron.`;
  },
  likelyToo: (d) => `Además, ${d} que probablemente es de ellos (coincidencia probable, no contada arriba).`,
  likelyWarn: "Es una coincidencia probable: muy parecida, pero no comprobada. Revise los datos antes de reclamar.",
  maybeWarn: "No puedo saber si estos registros son de este grupo. Revíselos usted en el sitio del Estado.",
  fileLine: (d) => `Del archivo de propiedad no reclamada del Contralor del Estado con fecha del ${d}.`,
  proofTitle: "La prueba",
  proofSub: "El registro del Estado junto al registro del IRS de este grupo:",
  idsTitle: "Los ID de propiedad del Estado",
  idsNote: "Busque el nombre del grupo en ClaimIt y fíjese en estos ID.",
  idsMore: (n) => `y ${n.toLocaleString("en-US")} más en la página del grupo`,
  likelyTag: "Probable",
  pendingTag: "reclamo iniciado",
  noAmount: "sin cantidad en dólares",
  stepsTitle: "Cómo reclamarlo: gratis, 3 pasos",
  steps: [
    { title: "Encuéntrelo", body: "Entre a claimit.ca.gov, el sitio del Estado. Busque el nombre del grupo y marque cada cosa que sea del grupo." },
    { title: "Presente el reclamo", body: "Elija el tipo de reclamo “Business” (negocio), escriba la dirección postal del grupo, firme en línea y anote el número de reclamo." },
    { title: "Envíe los documentos", body: "El Estado manda por correo electrónico un formulario con los documentos que necesita. Súbalos en ClaimIt o envíelos por correo." },
  ],
  whoCanClaim: "Quién puede reclamar: una persona que puede firmar por el grupo, como un directivo.",
  qrLabel: "Escanee para ver la prueba y todos los registros:",
  qrLabelDoubted: "Escanee para ver la página de este grupo:",
  qrAria: (url) => `Código QR que abre ${url}`,
  madeWith: "Hecho con Owed, un sitio gratis que compara el archivo del Estado con la lista de organizaciones sin fines de lucro del IRS.",
  message: (a) => {
    const ids = idList(a.ids, a.more, "y", "más");
    const lead = a.status === "confirmed"
      ? `El Contralor del Estado de California está guardando ${a.amount || "bienes"} para ${a.name} (${a.city}), según el archivo de propiedad no reclamada del Estado con fecha del ${a.date}.`
      : a.status === "likely"
        ? `Es posible que el Contralor del Estado de California esté guardando ${a.amount || "bienes"} para ${a.name} (${a.city}), según el archivo de propiedad no reclamada del Estado con fecha del ${a.date}. Es una coincidencia probable, no comprobada, así que revise los datos.`
        : `El archivo de propiedad no reclamada del Contralor del Estado (con fecha del ${a.date}) tiene registros que podrían ser de ${a.name} (${a.city}). No hay certeza de que sean suyos.`;
    return [
      lead,
      "Reclamar es gratis en el sitio del propio Estado, claimit.ca.gov. Busque el nombre del grupo.",
      ids ? `ID de propiedad: ${ids}.` : "",
      `La prueba y los 3 pasos: ${a.url}`,
      "Nunca le pague a nadie para reclamar.",
    ].filter(Boolean).join(" ");
  },
};

export const TELL_STRINGS: Record<Lang, TellStrings> = { en: TELL_EN, es: TELL_ES };
