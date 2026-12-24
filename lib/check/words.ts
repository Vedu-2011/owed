// Every word the /check page and SavingsLine show, in English and Spanish. Plain, 6th-grade words.
import { DOUBT_WORDS } from "@/lib/ui/doubt-words";
import type { Finding, FindingId, FlagKey, InputError, Verdict } from "./rules";

export type Lang = "en" | "es";

/** Cents → "$1,234.50" (always with cents so nothing hides in rounding). */
export function money(cents: number): string {
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const pct = (n: number | undefined, lang: Lang) =>
  n === undefined ? "?" : `${n.toLocaleString(lang === "es" ? "es-US" : "en-US", { maximumFractionDigits: 2 })}%`;
/** An over-cap fee that rounds to 10% still reads as "over". */
const overPct = (n: number | undefined, lang: Lang) =>
  n !== undefined && n <= 10 ? (lang === "es" ? "un poco más del 10%" : "a bit more than 10%") : pct(n, lang);

type Sentence = (v: Finding["values"]) => string;

const EN: Readonly<Record<FindingId, Sentence>> = {
  fee_over_cap: (v) =>
    `They want ${overPct(v.feePct, "en")}. In California a finder may charge no more than 10%.` + (v.overCents ? " " : "") +
    (v.overCents ? `That is ${money(v.overCents)} more than the law allows.` : ""),
  fee_over_amount: () => "The fee is bigger than the money itself. You would end up with nothing.",
  fee_at_cap: (v) =>
    `They want 10%, the most the law allows.` +
    (v.feeCents !== undefined ? ` That is ${money(v.feeCents)} you would keep if you claim it yourself for free.` : " Claiming it yourself is free."),
  fee_under_cap: (v) =>
    `They want ${pct(v.feePct, "en")}, which is under California's 10% limit.` +
    (v.feeCents !== undefined ? ` You would still give up ${money(v.feeCents)} that is free to claim yourself.` : " Claiming it yourself is still free."),
  fee_zero: () => "No fee. That's fine, and claiming it yourself is free too.",
  match_wrong: () => `${DOUBT_WORDS.en.wrong.title} ${DOUBT_WORDS.en.wrong.body}`,
  match_unsure: () => `${DOUBT_WORDS.en.unsure.title} ${DOUBT_WORDS.en.unsure.body}`,
  amount_over_listed: (v) =>
    `${money(v.amountCents ?? 0)} is more than the ${money(v.listedCents ?? 0)} I found on the State's list for this group. Search the State's site for free and ask the finder for the State's property ID before you sign.`,
  fee_unknown: () => "Ask them for their fee in writing, as a percent of the money. In California it can't be more than 10%.",
  upfront: () =>
    "They want money before the State pays you. California law says a deal that makes you pay before your claim is approved is not valid. The FTC calls an upfront fee a scam.",
  bank: () =>
    "They asked for your bank login or password. Never give it to them. The FTC says a caller asking for personal information is a scam sign.",
  ssn: () =>
    "They asked for a Social Security number. The FTC says a caller asking for personal information is a scam sign.",
  rush: () =>
    "They said you have to hurry. You don't: the State Controller says there is no time limit to claim. The FTC says \"time is running out\" is a scam sign.",
  onlyThem: () =>
    "They said only they can get the money. Not true: you can claim it yourself from the State Controller, for free.",
  signFirst: () =>
    "They want you to sign before saying what the money is and who holds it. In California they must tell you first, and you sign only after.",
  saysState: () =>
    "They said they are from the State. A finder is not the State. The State Controller says even the investigators it hires may not pose as its staff, and scammers often use a real-sounding agency name.",
};

const ES: Readonly<Record<FindingId, Sentence>> = {
  fee_over_cap: (v) =>
    `Piden ${overPct(v.feePct, "es")}. En California un gestor no puede cobrar más del 10%.` + (v.overCents ? " " : "") +
    (v.overCents ? `Eso es ${money(v.overCents)} más de lo que permite la ley.` : ""),
  fee_over_amount: () => "La comisión es más grande que el dinero mismo. Usted se quedaría sin nada.",
  fee_at_cap: (v) =>
    "Piden 10%, lo máximo que permite la ley." +
    (v.feeCents !== undefined ? ` Son ${money(v.feeCents)} con los que usted se quedaría si lo reclama usted mismo, gratis.` : " Reclamarlo usted mismo es gratis."),
  fee_under_cap: (v) =>
    `Piden ${pct(v.feePct, "es")}, menos del límite del 10% de California.` +
    (v.feeCents !== undefined ? ` Aun así perdería ${money(v.feeCents)} que puede reclamar gratis usted mismo.` : " Reclamarlo usted mismo sigue siendo gratis."),
  fee_zero: () => "Sin comisión. Está bien, y reclamarlo usted mismo también es gratis.",
  match_wrong: () => `${DOUBT_WORDS.es.wrong.title} ${DOUBT_WORDS.es.wrong.body}`,
  match_unsure: () => `${DOUBT_WORDS.es.unsure.title} ${DOUBT_WORDS.es.unsure.body}`,
  amount_over_listed: (v) =>
    `${money(v.amountCents ?? 0)} es más que los ${money(v.listedCents ?? 0)} que encontré para este grupo en la lista del Estado. Busque gratis en el sitio del Estado y pida al gestor el ID de propiedad del Estado antes de firmar.`,
  fee_unknown: () => "Pida la comisión por escrito, como porcentaje del dinero. En California no puede pasar del 10%.",
  upfront: () =>
    "Quieren dinero antes de que el Estado le pague. La ley de California dice que un acuerdo que le obliga a pagar antes de que se apruebe su reclamo no es válido. La FTC dice que cobrar por adelantado es una estafa.",
  bank: () =>
    "Le pidieron su usuario o contraseña del banco. Nunca se los dé. La FTC dice que pedir información personal es señal de estafa.",
  ssn: () =>
    "Le pidieron un número de Seguro Social. La FTC dice que pedir información personal es señal de estafa.",
  rush: () =>
    "Le dijeron que tiene que apurarse. No es así: el Contralor del Estado dice que no hay fecha límite para reclamar. La FTC dice que \"se acaba el tiempo\" es señal de estafa.",
  onlyThem: () =>
    "Le dijeron que solo ellos pueden sacar el dinero. No es cierto: usted puede reclamarlo gratis al Contralor del Estado.",
  signFirst: () =>
    "Quieren que firme antes de decirle qué dinero es y quién lo tiene. En California primero deben decírselo, y usted firma después.",
  saysState: () =>
    "Dijeron que son del Estado. Un gestor no es el Estado. El Contralor dice que ni los investigadores que contrata pueden hacerse pasar por su personal, y los estafadores suelen usar un nombre de agencia que suena real.",
};

export function findingText(f: Finding, lang: Lang): string {
  return (lang === "es" ? ES : EN)[f.id](f.values);
}

export interface CheckWords {
  title: string;
  description: string;
  h1: string;
  intro: string;
  amountLabel: string;
  amountHint: string;
  feeLabel: string;
  feeHint: string;
  unitLabel: string;
  unitPct: string;
  unitUsd: string;
  flagsLegend: string;
  flagsHint: string;
  flags: Readonly<Record<FlagKey, string>>;
  submit: string;
  resultHeading: string;
  verdict: Readonly<Record<Verdict, string>>;
  verdictLead: Readonly<Record<Verdict, string>>;
  severity: Readonly<Record<"stop" | "warn" | "info", string>>;
  sourceWord: string;
  keepHeading: string;
  keepYourself: string;
  keepWithFinder: string;
  keepAtCap: string;
  keepNoAmount: string;
  keepOverListed: string;
  keepDoubted: string;
  freeHeading: string;
  freeBody: string;
  freeButton: string;
  claimHref: string;
  errors: Readonly<Record<InputError, string>>;
  errorsHeading: string;
  safety: string;
  /** What the law allows, in one line, next to the safety line. */
  finderNote: string;
  /** Shown next to the verdict: the 10% cap does not cover every kind of money. */
  caveat: string;
  /** One short line inside the verdict box: estate money follows other rules. */
  estateLine: string;
  /** Collapsed one-line label for the probate exception, and the Example label on a pre-filled verdict. */
  exceptionLabel: string;
  exampleBadge: string;
  exampleNotYours: string;
  /** Green verdict: what the checker does not test. */
  okScope: string;
  /** Rule table on the page. */
  rulesHeading: string;
  rulesIntro: string;
  rulesCols: { rule: string; says: string; level: string; source: string };
  rulesRounding: string;
  rulesNoLawyer: string;
  /** The worked example shown on the first screen. */
  exampleHeading: string;
  exampleLine: (amount: string, fee: string, cap: string, keep: string) => string;
  exampleLink: string;
  /** Stop verdict when the fee is over the 10% cap. */
  verdictCap: string;
  notAdvice: string;
  howHeading: string;
  howBody: string;
  savings: (capMoney: string) => string;
  savingsLink: string;
  checkHref: string;
}

export const WORDS_EN: CheckWords = {
  title: "Is this offer fair?",
  description: "Someone offered to get your group's unclaimed money for a fee? Check the offer against California's rules, for free.",
  h1: "Is this offer fair?",
  intro: "Someone called or wrote to say they can get your group's money back for a fee? Tell me about the offer. I'll check it against California's rules.",
  amountLabel: "How much money is it?",
  amountHint: "In dollars, like 2500. Leave it empty if you don't know.",
  feeLabel: "What fee do they want?",
  feeHint: "A number, like 20%, or $500.",
  unitLabel: "The fee is a",
  unitPct: "percent (%)",
  unitUsd: "dollar amount ($)",
  flagsLegend: "Did they do any of these?",
  flagsHint: "Tick every one that happened.",
  flags: {
    upfront: "Asked for money up front, before you get paid",
    bank: "Asked for your bank login or password",
    ssn: "Asked for a Social Security number",
    rush: "Said you must hurry or there is a deadline",
    onlyThem: "Said only they can claim the money",
    signFirst: "Wanted you to sign before saying what the money is or who holds it",
    saysState: "Said they are from the State",
  },
  submit: "Check this offer",
  resultHeading: "What I found",
  verdict: {
    stop: "Stop. What you told me breaks California's rules.",
    careful: "Be careful with this offer.",
    ok: "Nothing I checked breaks the rules.",
    unknown: "Tell me a little more.",
  },
  verdictLead: {
    stop: "Don't sign or pay anything. Here's why:",
    careful: "It may not be a scam, but these are warning signs:",
    ok: "I only know what you told me here, and a quick check is not a promise. You still don't need a finder at all:",
    unknown: "Add the amount and the fee, or tick what they did, then check again.",
  },
  severity: { stop: "Stop", warn: "Warning", info: "Good to know" },
  sourceWord: "Source",
  keepHeading: "What you keep",
  keepYourself: "Claim it yourself (free)",
  keepWithFinder: "With this finder",
  keepAtCap: "With a finder at the 10% limit",
  keepNoAmount: "Add the amount to see what you keep.",
  keepOverListed: "I left this out, because the amount is more than I found on the State's list for this group.",
  keepDoubted: "I left this out, because I can't say this money belongs to this group.",
  freeHeading: "Claim it yourself for free",
  freeBody: "The State Controller pays claims for free. My guide shows each step.",
  freeButton: "How to claim it yourself",
  claimHref: "/claim",
  errors: {
    amount_bad: "The amount should be a number, like 2500.",
    amount_negative: "The amount can't be below zero.",
    amount_too_big: "That amount looks too big. Check for an extra zero.",
    fee_bad: "The fee should be a number, like 20.",
    fee_negative: "The fee can't be below zero.",
    fee_too_big: "That fee looks too big. Check for an extra zero.",
  },
  errorsHeading: "Please fix this:",
  safety: "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.",
  finderNote: "The law lets a finder charge up to 10% of the money, but you never have to hire one. Claiming it yourself is free.",
  caveat: "This 10% rule is for regular unclaimed property. Money held by a county for an estate (probate) can follow other rules, so ask the State Controller if that might be your case.",
  estateLine: "If this money came from an estate (probate), other rules can apply. Ask the State Controller first.",
  exceptionLabel: "One exception: money from an estate (probate)",
  exampleBadge: "Example",
  exampleNotYours: "This is a made-up offer, not your result.",
  okScope: "I only test the fee, the 10% limit and the warning signs you tick. The law has other conditions I do not test.",
  rulesHeading: "The rules this check uses",
  rulesIntro: "These are all the rules, in plain words. Each one links to the law or page it comes from. The code applies them the same way every time.",
  rulesCols: { rule: "What I look for", says: "What I say", level: "How serious", source: "Where it comes from" },
  rulesRounding: "The 10% limit is worked out in whole cents and rounded down, so it is never over 10%. A fee of exactly 10% is allowed, but it is still money you do not have to give up.",
  rulesNoLawyer: "No lawyer reviewed these rules. I read them from the State's and the FTC's own pages. For learning and checking only.",
  exampleHeading: "Example: a 25% offer on $2,500",
  exampleLine: (amount, fee, cap, keep) => `On ${amount}, a ${fee} fee is more than the most a finder may take (${cap}). Claim it yourself and you keep ${keep}, free.`,
  exampleLink: "See this result",
  verdictCap: "Stop. This fee is over California's 10% limit.",
  notAdvice: "For learning and checking only. Not financial or legal advice.",
  howHeading: "How this check works",
  howBody: "Simple rules written in code, no AI. Each finding links to the law or official page it comes from. The 10% limit doesn't cover every case (for example, county estates), so ask the State Controller if you're unsure.",
  savings: (capMoney) => `A finder could charge up to ${capMoney} (10%). Claiming yourself is free.`,
  savingsLink: "Check an offer",
  checkHref: "/check",
};

export const WORDS_ES: CheckWords = {
  title: "¿Es justa esta oferta?",
  description: "¿Alguien ofreció recuperar el dinero no reclamado de su grupo a cambio de una comisión? Revise la oferta con las reglas de California, gratis.",
  h1: "¿Es justa esta oferta?",
  intro: "¿Una persona o empresa (un gestor) le llamó o escribió para decir que puede recuperar el dinero de su grupo a cambio de una comisión? Cuénteme de la oferta. La reviso con las reglas de California.",
  amountLabel: "¿Cuánto dinero es?",
  amountHint: "En dólares, por ejemplo 2500. Déjelo vacío si no sabe.",
  feeLabel: "¿Qué comisión piden?",
  feeHint: "Un número, por ejemplo 20%, o $500.",
  unitLabel: "La comisión es un",
  unitPct: "porcentaje (%)",
  unitUsd: "monto en dólares ($)",
  flagsLegend: "¿Hicieron alguna de estas cosas?",
  flagsHint: "Marque todas las que pasaron.",
  flags: {
    upfront: "Pidieron dinero por adelantado, antes de que a usted le paguen",
    bank: "Pidieron su usuario o contraseña del banco",
    ssn: "Pidieron un número de Seguro Social",
    rush: "Dijeron que debe apurarse o que hay fecha límite",
    onlyThem: "Dijeron que solo ellos pueden reclamar el dinero",
    signFirst: "Querían que firmara antes de decir qué dinero es o quién lo tiene",
    saysState: "Dijeron que son del Estado",
  },
  submit: "Revisar esta oferta",
  resultHeading: "Lo que encontré",
  verdict: {
    stop: "Alto. Lo que me contó va contra las reglas de California.",
    careful: "Tenga cuidado con esta oferta.",
    ok: "Nada de lo que revisé va contra las reglas.",
    unknown: "Cuénteme un poco más.",
  },
  verdictLead: {
    stop: "No firme ni pague nada. Este es el porqué:",
    careful: "Puede que no sea una estafa, pero hay señales de alerta:",
    ok: "Solo sé lo que me contó aquí, y una revisión rápida no es una promesa. Igual no necesita un gestor:",
    unknown: "Agregue la cantidad y la comisión, o marque lo que hicieron, y revise otra vez.",
  },
  severity: { stop: "Alto", warn: "Cuidado", info: "Es bueno saberlo" },
  sourceWord: "Fuente",
  keepHeading: "Lo que le queda a usted",
  keepYourself: "Reclamarlo usted mismo (gratis)",
  keepWithFinder: "Con este gestor",
  keepAtCap: "Con un gestor al límite del 10%",
  keepNoAmount: "Agregue la cantidad para ver cuánto le queda.",
  keepOverListed: "No lo calculo, porque la cantidad es mayor que lo que encontré para este grupo en la lista del Estado.",
  keepDoubted: "No lo calculo, porque no puedo decir que este dinero sea de este grupo.",
  freeHeading: "Reclámelo usted mismo, gratis",
  freeBody: "El Contralor del Estado paga los reclamos gratis. Mi guía le muestra cada paso.",
  freeButton: "Cómo reclamarlo usted mismo",
  claimHref: "/es/claim",
  errors: {
    amount_bad: "La cantidad debe ser un número, por ejemplo 2500.",
    amount_negative: "La cantidad no puede ser menor que cero.",
    amount_too_big: "Esa cantidad parece muy grande. Revise si tiene un cero de más.",
    fee_bad: "La comisión debe ser un número, por ejemplo 20.",
    fee_negative: "La comisión no puede ser menor que cero.",
    fee_too_big: "Esa comisión parece muy grande. Revise si tiene un cero de más.",
  },
  errorsHeading: "Por favor corrija esto:",
  safety: "Owed no es el Estado. Reclamar es gratis en el sitio del Contralor del Estado. Nunca le pague a nadie para reclamar.",
  finderNote: "La ley permite que un gestor cobre hasta el 10% del dinero, pero usted nunca tiene que contratar uno. Reclamarlo usted mismo es gratis.",
  caveat: "Esta regla del 10% es para propiedad no reclamada común. El dinero que un condado tiene por una herencia (sucesión) puede seguir otras reglas, así que pregunte al Contralor del Estado si podría ser su caso.",
  estateLine: "Si este dinero viene de una herencia (sucesión), pueden aplicar otras reglas. Pregunte primero al Contralor del Estado.",
  exceptionLabel: "Una excepción: dinero de una herencia (sucesión)",
  exampleBadge: "Ejemplo",
  exampleNotYours: "Es una oferta inventada, no su resultado.",
  okScope: "Solo reviso la comisión, el límite del 10% y las señales de alerta que usted marca. La ley tiene otras condiciones que no reviso.",
  rulesHeading: "Las reglas que usa esta revisión",
  rulesIntro: "Estas son todas las reglas, en palabras sencillas. Cada una enlaza a la ley o página de donde viene. El código las aplica igual cada vez.",
  rulesCols: { rule: "Qué busco", says: "Qué digo", level: "Qué tan grave", source: "De dónde viene" },
  rulesRounding: "El límite del 10% se calcula en centavos enteros y se redondea hacia abajo, así nunca pasa del 10%. Una comisión de exactamente el 10% está permitida, pero igual es dinero que no tiene que ceder.",
  rulesNoLawyer: "Ningún abogado revisó estas reglas. Las leí de las páginas del Estado y de la FTC. Solo para aprender y revisar.",
  exampleHeading: "Ejemplo: una oferta de 25% sobre $2,500",
  exampleLine: (amount, fee, cap, keep) => `Sobre ${amount}, una comisión de ${fee} es más de lo máximo que puede cobrar un gestor (${cap}). Si lo reclama usted mismo, se queda con ${keep}, gratis.`,
  exampleLink: "Ver este resultado",
  verdictCap: "Alto. Esta comisión pasa del límite del 10% de California.",
  notAdvice: "Solo para aprender y revisar. No es consejo financiero ni legal.",
  howHeading: "Cómo funciona esta revisión",
  howBody: "Reglas simples escritas en código, sin IA. Cada resultado enlaza a la ley o página oficial de donde viene. El límite del 10% no cubre todos los casos (por ejemplo, herencias que maneja el condado), así que pregunte al Contralor del Estado si tiene dudas.",
  savings: (capMoney) => `Un gestor que lo reclame por usted podría cobrar hasta ${capMoney} (10%). Reclamarlo usted mismo es gratis.`,
  savingsLink: "Revisar una oferta",
  checkHref: "/es/check",
};

export const wordsFor = (lang: Lang): CheckWords => (lang === "es" ? WORDS_ES : WORDS_EN);
