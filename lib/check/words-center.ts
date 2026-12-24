// Words for the round-2 /check parts (verdict money line, law line, worked examples, sample offers, ?org= line)
// and for the claim packet (/check/packet). English + Spanish with the same keys. Law quotes stay word for word in English.
import type { SampleId } from "./samples";

export interface CenterWords {
  keepLine: (yourself: string, withFinder: string | null, lost: string | null) => string;
  lawHeading: string;
  lawCapLead: string;
  lawUpfrontLead: string;
  lawLink: string;
  examplesHeading: string;
  examplesNote: string;
  exampleCols: { amount: string; cap: string; keep: string };
  samplesHeading: string;
  samplesHint: (amount: string) => string;
  samples: Readonly<Record<SampleId, { title: string; body: string }>>;
  orgHeading: (name: string) => string;
  orgLine: (cash: string, cap: string) => string;
  orgFrom: (date: string) => string;
  /** The one-sentence rule for the amount. */
  orgRule: (total: string) => string;
  orgNone: string;
  orgNoCash: string;
  packetLink: string;
}

export const CENTER_EN: CenterWords = {
  keepLine: (yourself, withFinder, lost) =>
    `Claim it yourself and you keep ${yourself}, free.` +
    (withFinder && lost ? ` With this offer you keep ${withFinder}. That's ${lost} less.` : withFinder ? ` With this offer you keep ${withFinder}.` : ""),
  lawHeading: "What the law says",
  lawCapLead: "California Code of Civil Procedure §1582 says a finder's fee must be",
  lawUpfrontLead: "It also says a deal is not valid if it",
  lawLink: "Read the law (State Controller's law book, Feb 2026)",
  examplesHeading: "The 10% limit in dollars",
  examplesNote: "Made-up amounts. The limit is rounded down to the cent, so it is never over 10%.",
  exampleCols: { amount: "Money the State holds", cap: "Most a finder may take", keep: "You keep at that fee" },
  samplesHeading: "Try a sample offer",
  samplesHint: (amount) => `One click fills the form for ${amount} and checks it.`,
  samples: {
    fair: { title: "A fair-looking offer", body: "8% fee, paid only after the State pays you." },
    overCap: { title: "Over the limit", body: "25% fee. That's more than the law allows." },
    upfrontBank: { title: "Pay first + bank login", body: "10% fee, but they want money up front and your bank login." },
  },
  orgHeading: (name) => `For ${name}`,
  orgLine: (cash, cap) => `On this group's ${cash}, the most a finder may take is ${cap}.`,
  orgFrom: (date) => `Confirmed cash from the State's file of ${date}. Claiming it yourself is free.`,
  orgRule: (total) => `If someone says this group is owed more than ${total}, I warn you.`,
  orgNone: "I couldn't find that group, so this check uses only what you type.",
  orgNoCash: "I have no Confirmed cash for this group, so this check uses only what you type.",
  packetLink: "Print your claim kit for this group",
};

export const CENTER_ES: CenterWords = {
  keepLine: (yourself, withFinder, lost) =>
    `Si lo reclama usted mismo, se queda con ${yourself}, gratis.` +
    (withFinder && lost ? ` Con esta oferta se queda con ${withFinder}. Son ${lost} menos.` : withFinder ? ` Con esta oferta se queda con ${withFinder}.` : ""),
  lawHeading: "Lo que dice la ley",
  lawCapLead: "El Código de Procedimiento Civil de California §1582 dice que la comisión de un gestor debe ser (en inglés)",
  lawUpfrontLead: "También dice que un acuerdo no es válido si (en inglés)",
  lawLink: "Leer la ley (libro de leyes del Contralor, feb. 2026, en inglés)",
  examplesHeading: "El límite del 10% en dólares",
  examplesNote: "Cantidades de ejemplo. El límite se redondea hacia abajo al centavo, así nunca pasa del 10%.",
  exampleCols: { amount: "Dinero que tiene el Estado", cap: "Lo máximo que puede cobrar un gestor", keep: "Lo que le queda a usted con esa comisión" },
  samplesHeading: "Pruebe una oferta de ejemplo",
  samplesHint: (amount) => `Un clic llena el formulario con ${amount} y la revisa.`,
  samples: {
    fair: { title: "Una oferta que parece justa", body: "Comisión de 8%, pagada solo después de que el Estado le pague." },
    overCap: { title: "Pasa del límite", body: "Comisión de 25%. Es más de lo que permite la ley." },
    upfrontBank: { title: "Pagar primero + usuario del banco", body: "Comisión de 10%, pero piden dinero por adelantado y su usuario del banco." },
  },
  orgHeading: (name) => `Para ${name}`,
  orgLine: (cash, cap) => `De los ${cash} de este grupo, lo máximo que puede cobrar un gestor es ${cap}.`,
  orgFrom: (date) => `Dinero confirmado del archivo del Estado del ${date}. Reclamarlo usted mismo es gratis.`,
  orgRule: (total) => `Si alguien dice que a este grupo le deben más de ${total}, le aviso.`,
  orgNone: "No encontré ese grupo, así que esta revisión usa solo lo que usted escriba.",
  orgNoCash: "No tengo dinero confirmado para este grupo, así que esta revisión usa solo lo que usted escriba.",
  packetLink: "Imprimir su kit de reclamo para este grupo",
};

export interface PacketWords {
  title: string;
  description: string;
  h1: string;
  intro: (city: string) => string;
  ein: string;
  fileDate: (date: string) => string;
  moneyHeading: string;
  cols: { id: string; amount: string; type: string; holder: string };
  noCash: string;
  noHolder: string;
  total: string;
  capLine: (cap: string) => string;
  stepsHeading: string;
  stepWord: string;
  claimitLink: string;
  papersHeading: string;
  papersLead: string;
  papersCheck: string;
  papersLink: string;
  missingHeading: string;
  missingBody: string;
  missingLink: string;
  noMoneyBody: string;
  printLabel: string;
  printHint: string;
  backToCheck: string;
}

export const PACKET_EN: PacketWords = {
  title: "Claim packet",
  description: "A one-page list of the money the State holds for a group, and how to claim it for free.",
  h1: "Claim packet",
  intro: (city) => (city ? `Money the State of California is holding for this group in ${city}.` : "Money the State of California is holding for this group."),
  ein: "Tax ID (EIN)",
  fileDate: (date) => `From the State's file of ${date}. Only Confirmed matches are listed.`,
  moneyHeading: "The money",
  cols: { id: "State ID", amount: "Amount", type: "What it is", holder: "Who sent it to the State" },
  noCash: "No cash amount",
  noHolder: "Not listed",
  total: "Total",
  capLine: (cap) => `A finder could take up to ${cap} of this (10%). Claiming it yourself is free.`,
  stepsHeading: "Claim it for free on ClaimIt, the State's site",
  stepWord: "Step",
  claimitLink: "claimit.ca.gov",
  papersHeading: "Papers your group will need",
  papersLead: "The State's claim site says:",
  papersCheck: "So check the State's claim page and the email the State sends you for the exact list.",
  papersLink: "The State's page about sending papers",
  missingHeading: "No packet for this group",
  missingBody: "I couldn't find a group with that ID. Search for your group first, then open its packet from the check page.",
  missingLink: "Search for a group",
  noMoneyBody: "I have no Confirmed money for this group right now, so there is nothing to list.",
  printLabel: "Print this packet",
  printHint: "One page. Bring it to your board meeting.",
  backToCheck: "Back to the offer check",
};

export const PACKET_ES: PacketWords = {
  title: "Kit de reclamo",
  description: "Una página con el dinero que el Estado tiene para un grupo, y cómo reclamarlo gratis.",
  h1: "Kit de reclamo",
  intro: (city) => (city ? `Dinero que el Estado de California tiene para este grupo de ${city}.` : "Dinero que el Estado de California tiene para este grupo."),
  ein: "Número de identificación fiscal (EIN)",
  fileDate: (date) => `Del archivo del Estado del ${date}. Solo se muestran las coincidencias confirmadas.`,
  moneyHeading: "El dinero",
  cols: { id: "ID de propiedad", amount: "Cantidad", type: "Qué es", holder: "Quién lo envió al Estado" },
  noCash: "Sin cantidad en efectivo",
  noHolder: "No aparece",
  total: "Total",
  capLine: (cap) => `Un gestor que lo reclame por usted podría quedarse con hasta ${cap} de esto (10%). Reclamarlo usted mismo es gratis.`,
  stepsHeading: "Reclámelo gratis en ClaimIt, el sitio del Estado",
  stepWord: "Paso",
  claimitLink: "claimit.ca.gov",
  papersHeading: "Documentos que su grupo necesitará",
  papersLead: "El sitio de reclamos del Estado dice (en inglés):",
  papersCheck: "Así que revise la página de reclamos del Estado y el correo que el Estado le envía para ver la lista exacta.",
  papersLink: "La página del Estado sobre enviar documentos",
  missingHeading: "No hay kit para este grupo",
  missingBody: "No encontré un grupo con ese ID. Busque su grupo primero y luego abra su kit desde la página de revisión.",
  missingLink: "Buscar un grupo",
  noMoneyBody: "Ahora no tengo dinero confirmado para este grupo, así que no hay nada que mostrar.",
  printLabel: "Imprimir este kit",
  printHint: "Una página. Llévela a la reunión de su junta directiva.",
  backToCheck: "Volver a la revisión de ofertas",
};
