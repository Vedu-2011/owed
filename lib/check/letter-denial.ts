// Does the letter DENY a warning phrase ("we will never ask for your bank password") or really say it?
// Two answers. "said" is a warning. "unsure" is a denial, and the page asks the reader about it: a scam can write the same
// denial as an honest letter, so a denial is never taken as proof that the sign is not there. Pure rules, no AI.
import type { FlagKey } from "./rules";

export type Reading = "said" | "unsure";

const L = "A-Za-zÀ-ÿ";
const NB = `(?<![${L}])`;
const NA = `(?![${L}])`;
const rx = (body: string, flags = "i"): RegExp => new RegExp(body, flags);
const word = (body: string, flags = "i"): RegExp => rx(`${NB}(?:${body})${NA}`, flags);

// Only these words may stand between the denial and the phrase. A list of allowed words is safer than a list of bad ones:
// a word I did not think of makes the answer "said".
const PLAIN = new Set((
  "a an any anything the your our you us we of for or nor and ever at all in by over on with to as from is are be " +
  "personal private financial sensitive full bank banking account accounts routing checking credit debit card cards number numbers no info information details " +
  "login log-in password passwords passcode pin pins username credentials data id ssn itin tax social security driver's license copy photo online " +
  "phone email e-mail mail text letter message " +
  "money cash fee fees payment payments deposit deposits charge charges cost costs charged due required needed payable owed hidden upfront up-front up front advance processing service filing handling admin " +
  "gift wire transfer transfers anyone anybody someone else's nobody time point circumstances under first before claim receive get paid " +
  "un una unos unas el la los las lo su sus de del al por para con en ni o y e u que se le les ningún ninguna ningun nada nadie alguna algún nunca a través correo teléfono telefono mensaje carta " +
  "número numero números seguro contraseña contrasena contraseñas clave claves usuario banco bancaria bancarios cuenta cuentas ruta tarjeta tarjetas crédito débito datos personales información línea linea licencia copia identificación " +
  "dinero pago pagos cuota cuotas tarifa tarifas costo costos comisión cargo cargos previo anticipado adelantado inicial proceso procesamiento trámite tramitación servicio depósito regalo antes recibir cobrar reciba cobre"
).split(" "));
// A verb is fine only straight after "to" ("ask you to send your ...").
const TO_VERB = /^(?:send|give|share|provide|pay|tell|enter|confirm|verify|type|reveal|buy|mail|email|sign|make)$/;
const QUE_VERB = /^(?:env[ií]e|mande|d[eé]|comparta|pague|diga|entregue|revele|escriba|confirme|compre|firme)$/;

function onlyPlain(s: string): boolean {
  if (/[$%\d?:—–]|\s-\s/.test(s)) return false;
  const words = s.toLowerCase().replace(/’/g, "'").match(rx(`[${L}'-]+`, "g")) ?? [];
  return words.every((w, i) => PLAIN.has(w) || (words[i - 1] === "to" && TO_VERB.test(w)) || (words[i - 1] === "que" && QUE_VERB.test(w)));
}

const NEG = "never|not|cannot|(?:do|does|did|wo|would|should|ca|are|is)n['’]t|nunca|jam[aá]s|no";
const ADV = "(?:(?:ever|also|under any circumstances)\\s+)?";
const HEDGE = "(?:normally|usually|typically|generally|often|normalmente|generalmente|usualmente)";
const CLITIC = "(?:(?:se\\s+)?(?:le|les|lo|la|te)\\s+)?";
const ASK =
  "ask(?:ing|ed)?|request(?:ing)?|requir(?:e|ing)|need|want|collect(?:ing)?|charg(?:e|ing)|accept|take|pay|owe|(?:be|been)\\s+(?:asked|charged|required)|(?:have|need)\\s+to(?:\\s+pay)?|pague|" +
  "pedimos|pediremos|pedir[aá]n?|pedir[ií]amos|vamos\\s+a\\s+(?:pedir|cobrar)|solicitamos|solicitaremos|solicitar[aá]n?|cobramos|cobraremos|cobrar[aá]n?|exigimos|exigiremos|necesitamos|requerimos|aceptamos|(?:tiene|tendr[aá])\\s+que\\s+pagar|paga(?:r[aá])?";
const ADVICE = "e-?mail|mail|text|share|give|send|provide|tell|reveal|disclose|comparta|d[eé]|env[ií]e|mande|revele|entregue|diga";
const NOBODY = "(?:nobody|no\\s+one|none\\s+of\\s+us|nadie)(?:\\s+(?:at|in|from|here|our|the|company|team|office|will|would|should|can|ever|de|en|nuestr[oa]|empresa|equipo|le|va|a))*";
const DENY_VERB = rx(`${NB}(?:(?:${NEG})\\s+${ADV}${CLITIC}(?:${ASK}|${ADVICE})|${NOBODY}\\s+(?:${ASK}))${NA}`, "gi");
const DENY_HEDGED = rx(`${NB}(?:${NEG})\\s+${HEDGE}\\s+${CLITIC}(?:${ASK})${NA}|${NB}${HEDGE}\\s+(?:(?:do|does|will|would)\\s+)?(?:${NEG})\\s+${CLITIC}(?:${ASK})${NA}`, "gi");
const NO_THING = "fees?|payments?|charges?|costs?|money|deposits?|cuotas?|pagos?|costos?|cargos?|tarifas?|dinero|dep[oó]sitos?";
const DENY_NONE = rx(`${NB}(?:no|without(?:\\s+any)?|sin(?:\\s+ning[uú]na?)?|zero|(?:pay|owe)s?\\s+(?:us\\s+)?nothing|(?:no\\s+hay|sin)\\s+(?:que\\s+pagar\\s+)?nada)${NA}(?:\\s+(?:${NO_THING})${NA})?`, "gi");
const NOT_STATE = rx(`${NB}(?:not|nor|(?:are|is|do|does)n['’]t|no\\s+(?:ties|connection|relationship|affiliation))[\\s,]+(?:(?:the|a|an|any|work|working|for|represent|with|from|by|of|to|or|in|way|part|affiliated|connected|related|endorsed|associated|sponsored|run|operated|employed|california|state|government)[\\s,]+)*$`);
const NOT_STATE_ES = rx(`${NB}no\\s+(?:(?:somos|soy|estamos|estoy|es|representamos|trabajamos|tenemos|relaci[oó]n|afiliad[oa]s?|asociad[oa]s?|conectad[oa]s?|parte|una?|la|el|a|al|de|del|con|para|ni|en|nombre)\\s+)*$`);
const NO_DEADLINE = word("(?:there\\s+is|there['’]s|has|have|with|no\\s+hay|no\\s+tiene|sin)(?:\\s+(?:no|any|una?|ninguna))?");

/** Words that take back a denial: "but", "except", "just". "Only after the State pays you" is fine and is cut out first. */
const TAKES_BACK = word("but|except|unless|until|however|though|although|yet|just|only|instead|besides|other\\s+than|else|this\\s+time|we\\s+do|pero|sino|excepto|salvo|menos|aunque|solo|s[oó]lo|solamente|m[aá]s\\s+que|sin\\s+embargo|esta\\s+vez|hasta");
const TO_US = word("(?:but|except|than|only|just|que|excepto|salvo|menos|solo|s[oó]lo)\\s+(?:for\\s+|to\\s+|with\\s+|a\\s+|con\\s+)?(?:us|me|our|nosotros|nuestr[oa]s?|m[ií])");
const PAID_AFTER = rx(`(?:${NB}(?:and|you|we|our|is|are|paid|pay|us|it|the|fee|due|get|charge|charged|only)\\s+|,\\s*)*${NB}(?:only\\s+)?(?:after|when|once|until)\\s+(?:the\\s+state\\s+(?:has\\s+)?pa(?:ys|id)(?:\\s+you)?|you\\s+(?:are|get|have\\s+been)\\s+paid|you\\s+(?:receive|get)\\s+(?:your|the)\\s+(?:money|funds|check))${NA}|${NB}(?:solo\\s+|s[oó]lo\\s+)?(?:despu[eé]s\\s+de\\s+que|cuando|hasta\\s+que)\\s+(?:el\\s+estado\\s+le\\s+pague|usted\\s+(?:reciba|cobre)(?:\\s+(?:su|el)\\s+dinero)?)${NA}`, "gi");

const IT = "it|them|both|yours|those|that\\s+(?:now|today|to\\s+us)";
// "by email", "an email", "this text" are things, not requests.
const GIVE = "send|(?<!\\b(?:by|via|through|or|an?|this|the|your|our|in|phone|mail|calls?|letter|online),?\\s+)(?:text|e-?mail)|give|provide|share|confirm|verify|enter|type|submit|supply|tell|forward|upload|read|fill\\s+in|hand\\s+over|(?:reply|respond|answer|call|write)(?:\\s+(?:back|us))?\\s+with|(?:we|i)(?:['’]ll)?\\s+(?:still\\s+|do\\s+|will\\s+|now\\s+|just\\s+)*(?:need|require|want)|you\\s+(?:must|have\\s+to|need\\s+to)";
const GIVE_ES = "env[ií]e(?:nos|me)?|mande(?:nos|me)?|d[eé](?:nos|me)|d[ií]ga(?:nos|me)|comparta|escriba|confirme|verifique|proporcione|responda\\s+con|conteste\\s+con|llame\\s+con|ingrese|necesitamos|requerimos|debe|tiene\\s+que";
const CLITIC_ES = `(?:env[ií]|m[aá]nd|comp[aá]rt|escr[ií]b|conf[ií]rm|d[eé]|d[ií]g|ingr[eé]s|pag|p[aá]gu)[${L}]{0,5}(?:nos|me)?l[oa]s?`;
/** "please send it now", "envíela hoy": points back to the thing just denied. */
const ASKS_BACK = word(`(?:${GIVE})\\s+(?:us\\s+|me\\s+)?(?:${IT})|${CLITIC_ES}|(?:lo|la|los|las)\\s+(?:necesitamos|requerimos)`, "gi");
/** "Reply with your details", "envíenos sus datos": asks for something; I can't tell what. */
const ASKS_INFO = rx(`${NB}(?:${GIVE}|${GIVE_ES})${NA}(?!\\s+(?:back\\s+)?(?:(?:us|me|nos)\\s+)?(?:(?:with|your|any|a|sus?|con|una?)\\s+)*(?:questions?|preguntas?)${NA})|${NB}${CLITIC_ES}${NA}`, "gi");
const ASKS_MONEY = rx(
  `${NB}(?:pay|send|wire(?!\\s+transfers?)|transfer|buy|purchase|remit|mail|bring|pague(?:nos)?|pagar|env[ií]e(?:nos)?|mande(?:nos)?|transfiera|compre|deposite)${NA}(?!\\s+(?:you|nothing|nada|back)${NA})` +
  `|${NB}(?:zelle|venmo|cash\\s*app|bitcoin|crypto(?:currency)?|money\\s+orders?|western\\s+union|moneygram|must\\s+be\\s+(?:received|paid|sent)|before\\s+(?:release|we\\s+(?:release|start|begin|file))|debe\\s+(?:recibirse|pagarse)|antes\\s+de\\s+(?:liberar|empezar)|refundable|reembolsable|registration|activation|registro|activaci[oó]n|retainer|(?<!\\b(?:or|nor|ni|o)\\s+(?:an?\\s+|any\\s+|una?\\s+)?)(?:deposit|dep[oó]sito))${NA}` +
  `|\\$\\s?\\d[\\d.,]*[^.!?\\n]{0,30}${NB}(?:today|now|first|to\\s+(?:start|begin)|hoy|ahora|primero|para\\s+empezar)${NA}|${CLITIC_ES}${NA}`, "gi");
const POINTS_BEFORE = word("(?:visit|contact|ask|check(?:\\s+with)?|held\\s+by|(?:claim|file|search|look|check)(?![^.!?;\\n]*\\bwe\\b)[^.!?;\\n]{0,60}\\s(?:on|at|with|from|through|via)|visite|consulte|(?:reclam|busc|present)[a-zà-ÿ]*[^.!?;\\n]{0,60}\\s(?:en|con|ante|a\\s+trav[eé]s\\s+de))(?:\\s+(?:the|el|la))?(?:\\s+(?:sitio(?:\\s+web)?|p[aá]gina(?:\\s+web)?|portal)\\s+(?:de\\s+la|del|de))?\\s+$").source.replace(NA, "");
const POINTS = rx(POINTS_BEFORE);
const SITE_BEFORE = rx(`${NB}(?:sitio(?:\\s+web)?|p[aá]gina(?:\\s+web)?|portal)\\s+(?:de\\s+la|del|de)\\s+$`);
const SITE_AFTER = rx(`^(?:['’]s)?\\s*(?:official\\s+)?(?:web\\s?site|site|web\\s?page|page|portal)${NA}`);
const HOLDS = rx(`^(?:['’]s)?\\s*(?:office\\s+)?(?:holds?|is\\s+holding|tiene|guarda)${NA}`);
/** "We are the State Controller's website", "this message is from the ...": speaking AS the State. */
const AS_STATE = word("we\\s+are|we['’]re|i\\s+am|i['’]m|this\\s+is|welcome|work|working|calling|writing|sent|comes?|notice|message|behalf|somos|soy|bienvenid[oa]s?|trabaj[oa]|trabajamos|llamamos|escribimos|mensaje|aviso|nombre");
/** "If you do not pay the processing fee": a threat, not a denial. */
const IF = word("if|unless|until|when|failure|si|cuando|hasta");

const REACH = 220;
/** End of a sentence. One line break is only a wrapped line; a blank line ends it. */
const STOP = /[.!?](?=\s|$)|;|\n\s*\n/;

function sentence(text: string, start: number, end: number): { before: string; after: string; next: string } {
  const before = text.slice(Math.max(0, start - REACH), start).split(STOP).pop() ?? "";
  const rest = text.slice(end, end + 2 * REACH);
  const cut = rest.search(STOP);
  return {
    before,
    after: cut < 0 ? rest : rest.slice(0, cut),
    next: cut < 0 ? "" : rest.slice(cut + 1).split(STOP)[0],
  };
}

/** The part after the last such denial, when only plain words follow it. Null = this shape does not reach the phrase. */
function reaches(before: string, shape: RegExp): boolean {
  const last = [...before.matchAll(shape)].pop();
  return last !== undefined && onlyPlain(before.slice(last.index + last[0].length));
}

const deniedBefore = (before: string): boolean => reaches(before, DENY_VERB) || rx(`${NB}(?:${NEG})\\s+$`).test(before);

/** Finds a request that is not itself denied ("never send it") or put off until the State pays. */
function asks(text: string, re: RegExp): boolean {
  for (const m of text.matchAll(re)) {
    const { before, after } = sentence(text, m.index, m.index + m[0].length);
    if (deniedBefore(before)) continue;
    if (new RegExp(PAID_AFTER.source, "i").test(after)) continue;
    return true;
  }
  return false;
}

function readState(text: string, start: number, end: number): Reading {
  const { before } = sentence(text, start, end);
  const own = /^(?:somos|soy)/i.test(text.slice(start, end)) && /(?<![A-Za-zÀ-ÿ])no\s+$/i.test(before);
  if (own || NOT_STATE.test(before) || NOT_STATE_ES.test(before)) return "unsure";
  if (AS_STATE.test(before)) return "said";
  // "Claim it on the State Controller's website", "The State Controller's Office holds $1,200 for your group": honest letters
  // and scams both say this.
  return SITE_AFTER.test(text.slice(end, end + 30)) || SITE_BEFORE.test(before) || POINTS.test(before) ||
    HOLDS.test(text.slice(end, end + 40)) ? "unsure" : "said";
}

/** Reads one warning phrase in its letter. */
export function readPhrase(text: string, kind: FlagKey, start: number, end: number): Reading {
  if (kind === "saysState") return readState(text, start, end);
  const { before, after, next } = sentence(text, start, end);
  // "You never pay us before the State pays you": the denied verb is the start of the phrase itself.
  const denied = rx(`${NB}(?:${NEG})\\s+$`).test(before) || reaches(before, DENY_HEDGED) || reaches(before, DENY_VERB) || (kind === "upfront" && reaches(before, DENY_NONE)) ||
    (rx(`${NB}no\\s+$`).test(before) && rx(`^\\s+(?:is\\s+)?(?:needed|required|necessary)${NA}`).test(after)) ||
    (kind === "rush" && /^(?:deadline|fecha l[ií]mite)$/i.test(text.slice(start, end)) && rx(`${NO_DEADLINE.source}\\s+$`).test(before));
  // "Your bank password is private." is advice, but a scam can say it too.
  if (!denied) return /^\s+(?:is|are|es|son)\s+(?:private|confidential|privad[oa]s?|confidencial(?:es)?)\s*$/i.test(after) ? "unsure" : "said";
  if (IF.test(before)) return "said";

  // Taken back in the same breath: "but please send it now", "with anyone but us", "just a $50 deposit".
  const again = kind === "upfront" ? ASKS_MONEY : ASKS_INFO;
  if (TO_US.test(after.replace(PAID_AFTER, " ")) || asks(after, ASKS_BACK) || asks(after, again)) return "said";
  return TAKES_BACK.test(next.slice(0, 25)) && (asks(next, ASKS_BACK) || asks(next, again)) ? "said" : "unsure";
}
