// Words for the home page's money-safety band and the "Treasurer: start here" path (Global FinTech round 2).
// Numbers are never typed here; they are added up by code and passed in.
import type { Lang } from "@/lib/ui/strings";

export interface FrontDoorStrings {
  heroLine: string;
  heroCheckButton: string;
  heroSearchButton: string;
  heroLink: string;
  kicker: string;
  title: string;
  body: (total: string, groups: string, fee: string) => string;
  lawNote: string;
  cards: { href: string; title: string; body: string; testid: string }[];
  startTitle: string;
  startSub: string;
  steps: { title: string; body: string; href: string; link: string }[];
  realSite: string;
  neverAsk: string;
  learningLine: string;
}

export const FRONT_DOOR_EN: FrontDoorStrings = {
  heroCheckButton: "Check a finder's offer",
  heroSearchButton: "Search for your group",
  heroLine: "Claiming is free. A paid finder can take up to 10%.",
  heroLink: "Got an offer? Check it",
  kicker: "Before you sign anything",
  title: "Claiming is free. A paid finder can take up to 10%.",
  body: (total, groups, fee) =>
    `Some companies offer to get a group's money back for a cut. On the ${total} held for ${groups}, that cut could be up to ${fee} in fees (a ceiling, not savings: it only happens if every group used a finder at the 10% cap). Claiming it yourself on the State's site costs $0.`,
  lawNote: "California caps a finder's fee at 10% (Code of Civil Procedure §1582).",
  cards: [
    { href: "/check", title: "Is this offer fair?", body: "Type in the fee they want. See what you keep and any warning signs.", testid: "door-check" },
    { href: "/insights", title: "Where money gets lost", body: "What kind of money groups lose, and who is holding it.", testid: "door-insights" },
    { href: "#start-here", title: "Treasurer? Start here", body: "Three steps to get your group's money back for free.", testid: "door-start" },
  ],
  startTitle: "Treasurer: start here",
  startSub: "Three steps. Free, no sign-up.",
  steps: [
    { title: "Search your group's name", body: "Use the search box at the top of this page.", href: "#find", link: "Go to search" },
    { title: "Got a call or letter about it?", body: "Check the offer before you sign. A finder can't take more than 10%.", href: "/check", link: "Check an offer" },
    { title: "Claim it yourself, free", body: "On the State's own site. My guide shows each step.", href: "/claim", link: "How to claim" },
  ],
  realSite: "The real State site is claimit.ca.gov. Type it yourself. Don't click links in texts or emails that ask you to pay.",
  neverAsk: "Owed never asks for your login, bank details or Social Security number.",
  learningLine: "For learning and checking only. Not financial or legal advice.",
};

export const FRONT_DOOR_ES: FrontDoorStrings = {
  heroCheckButton: "Revise la oferta de un gestor",
  heroSearchButton: "Busque su grupo",
  heroLine: "Reclamar es gratis. Un gestor que recupera el dinero por usted puede cobrar hasta el 10%.",
  heroLink: "¿Le hicieron una oferta? Revísela",
  kicker: "Antes de firmar algo",
  title: "Reclamar es gratis. Un gestor que recupera el dinero por usted puede cobrar hasta el 10%.",
  body: (total, groups, fee) =>
    `Algunas compañías (gestores) ofrecen recuperar el dinero de un grupo a cambio de una parte. De los ${total} guardados para ${groups}, esa parte podría llegar a ${fee} en comisiones (un tope, no un ahorro: solo pasaría si cada grupo usara un gestor al límite del 10%). Reclamarlo usted mismo en el sitio del Estado cuesta $0.`,
  lawNote: "California pone un límite del 10% a lo que cobra un gestor (Código de Procedimiento Civil §1582).",
  cards: [
    { href: "/es/check", title: "¿Es justa esta oferta?", body: "Escriba lo que le quieren cobrar. Vea cuánto le queda y las señales de alerta.", testid: "door-check" },
    { href: "/es/insights", title: "Dónde se pierde el dinero", body: "Qué tipo de dinero pierden los grupos y quién lo tenía.", testid: "door-insights" },
    { href: "#start-here", title: "¿Es tesorero? Empiece aquí", body: "Tres pasos para recuperar el dinero de su grupo gratis.", testid: "door-start" },
  ],
  startTitle: "Tesorero: empiece aquí",
  startSub: "Tres pasos. Gratis, sin registrarse.",
  steps: [
    { title: "Busque el nombre de su grupo", body: "Use el cuadro de búsqueda al principio de esta página.", href: "#find", link: "Ir a la búsqueda" },
    { title: "¿Le llamaron o le escribieron?", body: "Revise la oferta antes de firmar. Un gestor no puede cobrar más del 10%.", href: "/es/check", link: "Revisar una oferta" },
    { title: "Reclámelo usted, gratis", body: "En el propio sitio del Estado. Mi guía muestra cada paso.", href: "/es/claim", link: "Cómo reclamar" },
  ],
  realSite: "El sitio real del Estado es claimit.ca.gov. Escríbalo usted. No haga clic en enlaces de mensajes o correos que le pidan pagar.",
  neverAsk: "Owed nunca le pide su contraseña, datos del banco ni número de Seguro Social.",
  learningLine: "Solo para aprender y revisar. No es consejo financiero ni legal.",
};

export const FRONT_DOOR: Record<Lang, FrontDoorStrings> = { en: FRONT_DOOR_EN, es: FRONT_DOOR_ES };
