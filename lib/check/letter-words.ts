// Words for the letter scanner on /check, English and Spanish, plus three made-up sample letters.
import type { HitKind } from "./letter";
import type { FlagKey } from "./rules";
import type { Lang } from "./words";

export interface SampleLetter { id: "fair" | "overCap" | "scam"; label: string; text: string }

export interface LetterWords {
  heading: string;
  intro: string;
  privacy: string;
  label: string;
  placeholder: string;
  scan: string;
  clear: string;
  samplesLabel: string;
  samples: readonly SampleLetter[];
  foundHeading: string;
  nothing: string;
  why: Readonly<Record<HitKind, string>>;
  /** The letter half denies a sign: heading, one question per sign, and the two answers. */
  askHeading: string;
  askWait: string;
  ask: Readonly<Record<FlagKey, string>>;
  askYes: string;
  askNo: string;
  /** Read out loud by screen readers after "Read this letter". */
  announce: (found: number, questions: number) => string;
  useLink: string;
  useHint: string;
  amountFound: (a: string) => string;
  feeFound: (fee: string, usd: boolean) => string;
  tooLong: string;
}

const EN: LetterWords = {
  heading: "Paste the letter or email you got",
  intro: "Paste it here and I will mark the parts that matter: the fee, the money, and the words scammers use. Then I fill in the checker below.",
  privacy: "Nothing you paste is saved or sent anywhere. The reading happens in your browser, on this page only.",
  label: "The letter or email",
  placeholder: "Paste the whole message here",
  scan: "Read this letter",
  clear: "Clear",
  samplesLabel: "No letter handy? Try a made-up one:",
  samples: [
    { id: "fair", label: "A fair one", text:
      "Dear Property Owner,\n\nOur records show $1,250.00 in unclaimed property held by the State of California in your name. " +
      "We can help you file the claim for a fee of 8% of the amount recovered, charged only after the State pays you. " +
      "You can also file yourself for free. Please write back with your questions. We will tell you what the property is before you sign anything." },
    { id: "overCap", label: "Over the 10% limit", text:
      "Hello,\n\nWe found $4,800.00 in unclaimed funds for you. Our fee is 25% of the money we recover for you, paid when you receive it. " +
      "Reply to this email to get started." },
    { id: "scam", label: "A scam", text:
      "FINAL NOTICE - ACT NOW\n\nWe are calling on behalf of the State Controller's Office. You have $12,400.00 in unclaimed property. " +
      "Only we can release it to you. You must pay a processing fee of $350 up front, within 48 hours, or the funds will be forfeited. " +
      "Sign the agreement today and we will tell you the details after you sign. Send your Social Security number and your online banking password so we can verify you." },
  ],
  foundHeading: "What I found in your letter",
  nothing: "I did not find a fee, a dollar amount or any warning words. You can still fill in the checker below by hand.",
  why: {
    feePct: "The fee they want, as a percent. California lets a finder charge no more than 10%.",
    feeUsd: "The fee they want, in dollars. The checker works out what percent that is.",
    amount: "The money they say you are owed. The checker uses it to work out dollars.",
    cantRead: "I can't read this number for sure, so I left it out. Type it in the checker yourself.",
    upfront: "Asks for money before you are paid. California says that kind of deal is not valid, and the FTC calls it a scam sign.",
    bank: "Asks for bank or card details. Never give these out.",
    ssn: "Asks for a Social Security number or ID. The FTC calls asking for personal information a scam sign.",
    rush: "Pushes you to hurry. There is no time limit to claim from the State.",
    onlyThem: "Says only they can get the money. You can claim it yourself, for free.",
    signFirst: "Wants a signature before telling you what the money is. A finder has to tell you first.",
    saysState: "Sounds like the State. A finder is not the State.",
  },
  askHeading: "I am not sure about this part, so I am asking you",
  askWait: "Answer this first. Then I can show the verdict.",
  ask: {
    upfront: "Do they want any money from you before you are paid?",
    bank: "Do they ask for bank or card details anywhere, even in another message or on the phone?",
    ssn: "Do they ask for a Social Security number or ID anywhere, even in another message or on the phone?",
    rush: "Do they push you to hurry?",
    onlyThem: "Do they say only they can get the money?",
    signFirst: "Do they want your signature before telling you what the money is?",
    saysState: "Do they say or hint that they are the State, or send you to a link that may not be the State's own site?",
  },
  askYes: "Yes, or I'm not sure",
  askNo: "No",
  announce: (found, questions) =>
    `I read the letter. ${found === 1 ? "I marked 1 part." : `I marked ${found} parts.`}` +
    (questions === 0 ? "" : questions === 1 ? " I have 1 question for you." : ` I have ${questions} questions for you.`),
  useLink: "Fill in the checker and show the verdict",
  useHint: "Only the numbers and boxes go into the link. The letter itself does not.",
  amountFound: (a) => `Money found: $${a}`,
  feeFound: (fee, usd) => `Fee found: ${usd ? `$${fee}` : `${fee}%`}`,
  tooLong: "That letter is very long. I read the first 20,000 characters.",
};

const ES: LetterWords = {
  heading: "Pegue la carta o el correo que recibió",
  intro: "Péguelo aquí y marco lo importante: la comisión, el dinero y las palabras que usan los estafadores. Luego lleno el verificador de abajo.",
  privacy: "Nada de lo que pegue se guarda ni se envía a ningún lado. La lectura ocurre en su navegador, solo en esta página.",
  label: "La carta o el correo",
  placeholder: "Pegue aquí el mensaje completo",
  scan: "Leer esta carta",
  clear: "Borrar",
  samplesLabel: "¿No tiene una carta a la mano? Pruebe una inventada:",
  samples: [
    { id: "fair", label: "Una justa", text:
      "Estimado propietario:\n\nNuestros registros muestran $1,250.00 en propiedad no reclamada que el Estado de California tiene a su nombre. " +
      "Podemos ayudarle a presentar el reclamo por una comisión de 8% del monto recuperado, que se cobra solo después de que el Estado le pague. " +
      "Usted también puede reclamarlo gratis. Escríbanos con sus preguntas. Le diremos qué propiedad es antes de que firme algo." },
    { id: "overCap", label: "Más del límite del 10%", text:
      "Hola:\n\nEncontramos $4,800.00 en fondos no reclamados para usted. Nuestra comisión es 25% del dinero que recuperemos, que se paga cuando lo reciba. " +
      "Responda a este correo para empezar." },
    { id: "scam", label: "Una estafa", text:
      "AVISO FINAL - ACTÚE AHORA\n\nLlamamos en nombre de la Oficina del Contralor del Estado. Usted tiene $12,400.00 en propiedad no reclamada. " +
      "Solo nosotros podemos liberarla. Debe pagar una tarifa de proceso de $350 por adelantado, dentro de 48 horas, o los fondos se perderán. " +
      "Firme el acuerdo hoy y le diremos los detalles después de que firme. Envíe su número de Seguro Social y la contraseña de su banca en línea para verificarlo." },
  ],
  foundHeading: "Lo que encontré en su carta",
  nothing: "No encontré una comisión, un monto en dólares ni palabras de alerta. Aun así puede llenar el verificador de abajo a mano.",
  why: {
    feePct: "La comisión que piden, en porcentaje. En California un gestor no puede cobrar más del 10%.",
    feeUsd: "La comisión que piden, en dólares. El verificador calcula qué porcentaje es.",
    amount: "El dinero que dicen que le deben. El verificador lo usa para calcular los dólares.",
    cantRead: "No puedo leer este número con certeza, así que no lo usé. Escríbalo usted en el verificador.",
    upfront: "Pide dinero antes de pagarle. California dice que un trato así no es válido, y la FTC lo llama señal de estafa.",
    bank: "Pide datos del banco o de la tarjeta. Nunca los dé.",
    ssn: "Pide un Seguro Social o una identificación. La FTC dice que pedir datos personales es señal de estafa.",
    rush: "Lo apura. No hay límite de tiempo para reclamar al Estado.",
    onlyThem: "Dice que solo ellos pueden conseguir el dinero. Usted puede reclamarlo gratis.",
    signFirst: "Quiere su firma antes de decirle qué dinero es. El gestor tiene que decírselo primero.",
    saysState: "Suena como si fuera el Estado. Un gestor no es el Estado.",
  },
  askHeading: "No estoy seguro de esta parte, así que le pregunto",
  askWait: "Conteste esto primero. Luego puedo mostrar el resultado.",
  ask: {
    upfront: "¿Le piden dinero antes de que usted reciba el suyo?",
    bank: "¿Le piden datos del banco o de la tarjeta en algún momento, aunque sea en otro mensaje o por teléfono?",
    ssn: "¿Le piden un Seguro Social o una identificación en algún momento, aunque sea en otro mensaje o por teléfono?",
    rush: "¿Lo apuran?",
    onlyThem: "¿Dicen que solo ellos pueden conseguir el dinero?",
    signFirst: "¿Quieren su firma antes de decirle qué dinero es?",
    saysState: "¿Dicen o dan a entender que son el Estado, o lo mandan a un enlace que quizás no es el sitio del Estado?",
  },
  askYes: "Sí, o no estoy seguro",
  askNo: "No",
  announce: (found, questions) =>
    `Leí la carta. ${found === 1 ? "Marqué 1 parte." : `Marqué ${found} partes.`}` +
    (questions === 0 ? "" : questions === 1 ? " Tengo 1 pregunta para usted." : ` Tengo ${questions} preguntas para usted.`),
  useLink: "Llenar el verificador y mostrar el resultado",
  useHint: "Solo los números y las casillas van en el enlace. La carta no.",
  amountFound: (a) => `Dinero encontrado: $${a}`,
  feeFound: (fee, usd) => `Comisión encontrada: ${usd ? `$${fee}` : `${fee}%`}`,
  tooLong: "La carta es muy larga. Leí los primeros 20,000 caracteres.",
};

export const letterWordsFor = (lang: Lang): LetterWords => (lang === "es" ? ES : EN);
