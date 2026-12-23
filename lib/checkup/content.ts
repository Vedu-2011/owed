// Words, questions and tips for the money check-up, English and Spanish. No AI, nothing stored.
// Each tip cites a data line (built by code from the State file numbers) or an official source from lib/check/sources.ts.
import type { SourceId } from "@/lib/check/sources";
import type { Lang } from "@/lib/check/words";
import { formatDate } from "@/lib/ui/money";
import type { CheckupFacts, Slice } from "./facts";

export type Answer = "yes" | "no" | "unsure";
export const ANSWERS: readonly Answer[] = ["yes", "no", "unsure"];

export type QuestionId = "address" | "checks" | "handoff" | "search" | "closed" | "refunds" | "fee";
export const QUESTION_IDS: readonly QuestionId[] = ["address", "checks", "handoff", "search", "closed", "refunds", "fee"];

interface Bi<T> { en: T; es: T }
type DataLine = (f: CheckupFacts) => Bi<(date: string) => string> | null;

interface QuestionDef {
  id: QuestionId;
  ask: Bi<string>;
  todo: Bi<string>;
  why: Bi<string>;
  source: SourceId | null;
  data: DataLine | null;
}

const n = (x: number) => x.toLocaleString("en-US");
const sum = (a: Slice | undefined, b?: Slice | undefined): Slice => ({
  properties: (a?.properties ?? 0) + (b?.properties ?? 0),
  groups: (a?.groups ?? 0) + (b?.groups ?? 0),
});
/** "1 payment" / "2 payments" sentence pieces, English and Spanish. */
const props = (x: number, lang: Lang) =>
  lang === "es" ? `${n(x)} ${x === 1 ? "pago" : "pagos"}` : `${n(x)} ${x === 1 ? "payment" : "payments"}`;
const grp = (x: number, lang: Lang) =>
  lang === "es" ? `${n(x)} ${x === 1 ? "grupo" : "grupos"}` : `${n(x)} ${x === 1 ? "group" : "groups"}`;

function line(en: (p: string, g: string) => string, es: (p: string, g: string) => string, s: Slice): Bi<(date: string) => string> | null {
  if (s.properties <= 0) return null;
  return {
    en: (d) => `State list, ${d}: ${en(props(s.properties, "en"), grp(s.groups, "en"))}`,
    es: (d) => `Lista del Estado, ${d}: ${es(props(s.properties, "es"), grp(s.groups, "es"))}`,
  };
}

const QUESTIONS: readonly QuestionDef[] = [
  {
    id: "address",
    ask: {
      en: "Does every bank, payment app and company that pays your group have its current mailing address?",
      es: "¿Todos los bancos, aplicaciones de pago y empresas que le pagan a su grupo tienen su dirección postal actual?",
    },
    todo: { en: "Send each one the group's new address.", es: "Envíeles a todos la nueva dirección del grupo." },
    why: {
      en: "Money that cannot be delivered can end up on the State's list.",
      es: "El dinero que no se puede entregar puede terminar en la lista del Estado.",
    },
    source: null,
    data: (f) => line(
      (p, g) => `${p} sent to the State by banks and payment apps, for ${g}.`,
      (p, g) => `${p} que enviaron al Estado bancos y aplicaciones de pago, para ${g}.`,
      sum(f.kinds.bank, f.kinds.payments)),
  },
  {
    id: "checks",
    ask: {
      en: "When someone sends the group a check or a refund, is it deposited soon after it arrives?",
      es: "Cuando alguien le manda al grupo un cheque o un reembolso, ¿se deposita poco después de llegar?",
    },
    todo: {
      en: "Deposit checks soon. If one is lost or too old, ask the sender for a new one.",
      es: "Deposite los cheques pronto. Si uno se pierde o ya es muy viejo, pídale uno nuevo a quien lo mandó.",
    },
    why: {
      en: "Checks nobody cashes are one of the most common kinds of lost money.",
      es: "Los cheques que nadie cobra son una de las clases más comunes de dinero perdido.",
    },
    source: null,
    data: (f) => line(
      (p, g) => `${p} that are vendor checks, cashier's checks or refunds due, for ${g}.`,
      (p, g) => `${p} que son cheques a proveedores, cheques de caja o reembolsos pendientes, para ${g}.`,
      sum(sum(f.types.CK13, f.types.CK01), f.types.MS11)),
  },
  {
    id: "handoff",
    ask: {
      en: "When the treasurer or president changes, does the new person get the mail, the email and the account details?",
      es: "Cuando cambia el tesorero o el presidente, ¿la persona nueva recibe la correspondencia, el correo electrónico y los datos de las cuentas?",
    },
    todo: {
      en: "Write a hand-off list: every bank, every company that pays you, and who gets the mail. Pass it on each time.",
      es: "Escriba una lista de traspaso: cada banco, cada empresa que le paga y quién recibe el correo. Entréguela cada vez.",
    },
    why: {
      en: "Money is often owed to the group but sent to a person or an address that is no longer there.",
      es: "A menudo el dinero se le debe al grupo, pero se manda a una persona o a una dirección que ya no está ahí.",
    },
    source: null,
    data: (f) => line(
      (p, g) => `${p} that are unpaid bills owed to the group or other loose money, for ${g}.`,
      (p, g) => `${p} que son pagos que le debían al grupo u otro dinero suelto, para ${g}.`,
      sum(f.types.MS08, f.types.MS17)),
  },
  {
    id: "search",
    ask: {
      en: "In the last 12 months, did someone search the State's list for the group's name?",
      es: "En los últimos 12 meses, ¿alguien buscó el nombre del grupo en la lista del Estado?",
    },
    todo: {
      en: "Search the State's list now, then once a year. Try the group's old names too.",
      es: "Busque ahora en la lista del Estado y luego una vez al año. Pruebe también los nombres anteriores del grupo.",
    },
    why: {
      en: "The search is free, and the State says there is no time limit to claim.",
      es: "La búsqueda es gratis, y el Estado dice que no hay límite de tiempo para reclamar.",
    },
    source: "sco_no_deadline",
    data: (f) => ({
      en: (d) => `State list, ${d}: ${n(f.properties)} payments held for ${n(f.groups)} groups that Owed could match.`,
      es: (d) => `Lista del Estado, ${d}: ${n(f.properties)} pagos guardados para ${n(f.groups)} grupos que Owed pudo identificar.`,
    }),
  },
  {
    id: "closed",
    ask: {
      en: "If the group ever closed a bank account, did you take out every dollar first?",
      es: "Si el grupo cerró alguna vez una cuenta bancaria, ¿sacó hasta el último dólar antes?",
    },
    todo: {
      en: "Look at old statements for any account that was closed. Search the State's list for the bank's name next to yours.",
      es: "Revise los estados de cuenta viejos por si hay una cuenta cerrada. Busque en la lista del Estado el nombre del banco junto al suyo.",
    },
    why: {
      en: "A small balance left in a closed or forgotten account can end up on the State's list.",
      es: "Un saldo pequeño que queda en una cuenta cerrada u olvidada puede terminar en la lista del Estado.",
    },
    source: null,
    data: (f) => line(
      (p, g) => `${p} that are checking accounts, for ${g}.`,
      (p, g) => `${p} que son cuentas de cheques, para ${g}.`,
      sum(f.types.AC01)),
  },
  {
    id: "refunds",
    ask: {
      en: "If the group pays for insurance or a health plan, does someone check that refunds and payments arrive?",
      es: "Si el grupo paga un seguro o un plan de salud, ¿alguien revisa que lleguen los reembolsos y pagos?",
    },
    todo: {
      en: "Once a year, ask each insurer for a list of refunds and payments owed to the group.",
      es: "Una vez al año, pídale a cada aseguradora una lista de reembolsos y pagos que le deben al grupo.",
    },
    why: {
      en: "Insurance and health plans hold some of the biggest amounts for groups.",
      es: "Los seguros y planes de salud guardan algunas de las cantidades más grandes para los grupos.",
    },
    source: null,
    data: (f) => line(
      (p, g) => `${p} sent to the State by insurance companies and health plans, for ${g}.`,
      (p, g) => `${p} que enviaron al Estado aseguradoras y planes de salud, para ${g}.`,
      sum(f.kinds.insurance, f.kinds.health_plan)),
  },
  {
    id: "fee",
    ask: {
      en: "If a finder offered to claim the group's money for a fee, would you know the most they may charge?",
      es: "Si un gestor le ofreciera reclamar el dinero del grupo por una comisión, ¿sabría cuánto es lo máximo que puede cobrar?",
    },
    todo: {
      en: "Learn the limit before anyone calls. Use the offer checker on this site, and never pay up front.",
      es: "Conozca el límite antes de que alguien llame. Use el verificador de ofertas de este sitio y nunca pague por adelantado.",
    },
    why: {
      en: "California law caps a finder's fee. Claiming on your own is free.",
      es: "La ley de California pone un tope a la comisión de un gestor. Reclamar por su cuenta es gratis.",
    },
    source: "ccp1582_cap",
    data: (f) => ({
      en: (d) => `State law, checked ${d}: a finder may take no more than ${f.capPct}% of the money recovered.`,
      es: (d) => `Ley estatal, revisada el ${d}: un gestor no puede quedarse con más del ${f.capPct}% del dinero recuperado.`,
    }),
  },
];

export interface TipData { id: QuestionId; todo: string; why: string; dataLine: string | null; source: SourceId | null }

/** The to-do list: one tip for every question answered "no" or "not sure", in question order. */
export function buildTips(answers: Readonly<Partial<Record<QuestionId, Answer>>>, facts: CheckupFacts | null, lang: Lang): TipData[] {
  return QUESTIONS.filter((q) => answers[q.id] === "no" || answers[q.id] === "unsure").map((q) => {
    const bi = facts && q.data ? q.data(facts) : null;
    return {
      id: q.id,
      todo: q.todo[lang],
      why: q.why[lang],
      dataLine: bi && facts ? bi[lang](formatDate(facts.fileDate, lang)) : null,
      source: q.source,
    };
  });
}

export const questionAsk = (id: QuestionId, lang: Lang): string => QUESTIONS.find((q) => q.id === id)!.ask[lang];

export interface CheckupWords {
  title: string;
  description: string;
  heading: string;
  intro: string;
  privacy: string;
  groupLabel: string;
  answers: Readonly<Record<Answer, string>>;
  progress: (done: number, total: number) => string;
  resultHeading: string;
  waiting: string;
  allGood: string;
  summary: (todo: number, total: number) => string;
  unsureNote: string;
  sourceLabel: string;
  print: string;
  clear: string;
  nextHeading: string;
  searchHere: string;
  searchState: string;
  checkOffer: string;
  safety: string;
  learning: string;
  printTitle: string;
}

export const CHECKUP_EN: CheckupWords = {
  title: "Money check-up for your group",
  description: "Seven short questions about where a group's money gets lost, and a to-do list you can print. Nothing is saved.",
  heading: "Money check-up for your group",
  intro: "Seven short questions for a treasurer. Each one comes from a way nonprofit money really gets lost. Answer, and you get a short to-do list.",
  privacy: "Nothing you pick is saved or sent anywhere. It stays on this page. There is no account.",
  groupLabel: "Question",
  answers: { yes: "Yes", no: "No", unsure: "Not sure" },
  progress: (d, t) => `${d} of ${t} answered`,
  resultHeading: "Your to-do list",
  waiting: "Answer the questions above. Your list shows up here.",
  allGood: "Nice work: every answer was yes. Search the State's list once a year anyway. It is free.",
  summary: (todo, total) => `${todo} of ${total} things to do.`,
  unsureNote: "\"Not sure\" counts as something to look into.",
  sourceLabel: "Source",
  print: "Print my list",
  clear: "Start over",
  nextHeading: "Next steps",
  searchHere: "Find your group on Owed",
  searchState: "Search the State's list (free)",
  checkOffer: "Is a finder's offer fair?",
  safety: "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.",
  learning: "For learning and checking only. Not financial or legal advice.",
  printTitle: "Money check-up: my to-do list",
};

export const CHECKUP_ES: CheckupWords = {
  title: "Chequeo de dinero para su grupo",
  description: "Siete preguntas cortas sobre cómo se pierde el dinero de un grupo, y una lista de tareas que puede imprimir. No se guarda nada.",
  heading: "Chequeo de dinero para su grupo",
  intro: "Siete preguntas cortas para un tesorero. Cada una viene de una forma en que de verdad se pierde el dinero de las organizaciones sin fines de lucro. Responda y recibirá una lista corta de tareas.",
  privacy: "Nada de lo que elija se guarda ni se envía a ningún lado. Se queda en esta página. No hay cuenta.",
  groupLabel: "Pregunta",
  answers: { yes: "Sí", no: "No", unsure: "No sé" },
  progress: (d, t) => `${d} de ${t} respondidas`,
  resultHeading: "Su lista de tareas",
  waiting: "Responda las preguntas de arriba. Su lista aparece aquí.",
  allGood: "Buen trabajo: todas las respuestas fueron sí. Aun así, busque en la lista del Estado una vez al año. Es gratis.",
  summary: (todo, total) => `${todo} de ${total} cosas por hacer.`,
  unsureNote: "\"No sé\" cuenta como algo que hay que revisar.",
  sourceLabel: "Fuente",
  print: "Imprimir mi lista",
  clear: "Empezar de nuevo",
  nextHeading: "Siguientes pasos",
  searchHere: "Encuentre su grupo en Owed",
  searchState: "Buscar en la lista del Estado (gratis)",
  checkOffer: "¿Es justa la oferta de un gestor?",
  safety: "Owed no es el Estado. Reclamar es gratis en el sitio del Contralor del Estado. Nunca le pague a nadie para reclamar.",
  learning: "Solo para aprender y revisar. No es consejo financiero ni legal.",
  printTitle: "Chequeo de dinero: mi lista de tareas",
};

export const checkupWordsFor = (lang: Lang): CheckupWords => (lang === "es" ? CHECKUP_ES : CHECKUP_EN);
