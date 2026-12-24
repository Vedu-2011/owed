// Does the letter DENY a warning phrase ("we will never ask for your bank password") or really say it?
// Three answers. "denied" needs a plain denial and nothing in the letter that undoes it. Anything half-way is "unsure",
// and the page asks the reader. Everything else is "said". Pure rules, no AI.
import type { FlagKey } from "./rules";

export type Reading = "said" | "denied" | "unsure";

const L = "A-Za-zÀ-ÿ";
const NB = `(?<![${L}])`;
const NA = `(?![${L}])`;
const rx = (body: string, flags = "i"): RegExp => new RegExp(body, flags);
const word = (body: string, flags = "i"): RegExp => rx(`${NB}(?:${body})${NA}`, flags);

// Only these words may stand between the denial and the phrase, or after the phrase. A list of allowed words is safer than
// a list of bad ones: a word I did not think of makes the answer "said" or "unsure", never "denied".
const PLAIN = new Set((
  "a an any anything the your our you us we of for or nor and ever at all in by over on with to as from is are be " +
  "personal private financial sensitive full bank banking account accounts routing checking credit debit card cards number numbers no info information details " +
  "login log-in password passwords passcode pin pins username credentials data id ssn itin tax social security driver's license copy photo online " +
  "phone email e-mail mail text letter message " +
  "money cash fee fees payment payments deposit deposits charge charges cost costs charged due required needed payable owed hidden upfront up-front up front advance processing service filing handling admin " +
  "gift anyone anybody someone else's nobody time point circumstances under first before claim receive get paid " +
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
const GIVE = "send|(?<!\\b(?:by|via|through|or|an?|this|the|your|our|in)\\s+)(?:text|e-?mail)|give|provide|share|confirm|verify|enter|type|submit|supply|tell|forward|upload|read|fill\\s+in|hand\\s+over|(?:reply|respond|answer|call|write)(?:\\s+(?:back|us))?\\s+with|(?:we|i)(?:['’]ll)?\\s+(?:still\\s+|do\\s+|will\\s+|now\\s+|just\\s+)*(?:need|require|want)|you\\s+(?:must|have\\s+to|need\\s+to)";
const GIVE_ES = "env[ií]e(?:nos|me)?|mande(?:nos|me)?|d[eé](?:nos|me)|d[ií]ga(?:nos|me)|comparta|escriba|confirme|verifique|proporcione|responda\\s+con|conteste\\s+con|llame\\s+con|ingrese|necesitamos|requerimos|debe|tiene\\s+que";
const CLITIC_ES = `(?:env[ií]|m[aá]nd|comp[aá]rt|escr[ií]b|conf[ií]rm|d[eé]|d[ií]g|ingr[eé]s|pag|p[aá]gu)[${L}]{0,5}(?:nos|me)?l[oa]s?`;
/** "please send it now", "envíela hoy": points back to the thing just denied. */
const ASKS_BACK = word(`(?:${GIVE})\\s+(?:us\\s+|me\\s+)?(?:${IT})|${CLITIC_ES}|(?:lo|la|los|las)\\s+(?:necesitamos|requerimos)`, "gi");
/** "Reply with your details", "envíenos sus datos": asks for something; I can't tell what. */
const ASKS_INFO = rx(`${NB}(?:${GIVE}|${GIVE_ES})${NA}(?!\\s+(?:back\\s+)?(?:(?:us|me|nos)\\s+)?(?:(?:with|your|any|a|sus?|con|una?)\\s+)*(?:questions?|preguntas?)${NA})|${NB}${CLITIC_ES}${NA}`, "gi");
const ASKS_MONEY = rx(
  `${NB}(?:pay|send|wire|transfer|buy|purchase|remit|mail|bring|pague(?:nos)?|pagar|env[ií]e(?:nos)?|mande(?:nos)?|transfiera|compre|deposite)${NA}(?!\\s+(?:you|nothing|nada|back)${NA})` +
  `|${NB}(?:zelle|venmo|cash\\s*app|bitcoin|crypto(?:currency)?|money\\s+orders?|western\\s+union|moneygram|must\\s+be\\s+(?:received|paid|sent)|before\\s+(?:release|we\\s+(?:release|start|begin|file))|debe\\s+(?:recibirse|pagarse)|antes\\s+de\\s+(?:liberar|empezar)|refundable|reembolsable|registration|activation|registro|activaci[oó]n|retainer|deposit|dep[oó]sito)${NA}` +
  `|\\$\\s?\\d[\\d.,]*[^.!?\\n]{0,30}${NB}(?:today|now|first|to\\s+(?:start|begin)|hoy|ahora|primero|para\\s+empezar)${NA}|${CLITIC_ES}${NA}`, "gi");
/** The next sentence comes back to the thing: "Have it ready when we call", "We do.", "Téngala lista". "Claim it yourself" is fine. */
const COMES_BACK = rx(
  `^\\s*(?:we|i|nosotros|pero|but)\\s+(?:do|s[ií])${NA}|(?<!${NB}(?:claim|file|keep|do|get|recover|search|find)\\s+)${NB}(?:it|them|that\\s+(?:number|password|information))${NA}` +
  `|${NB}(?:t[eé]nga|tr[aá]iga|ll[eé]ve|prep[aá]re|an[oó]te|gu[aá]rde)[${L}]{0,2}l[oa]s?${NA}|${NB}(?!reclam|hac|cobr|busc|present)[${L}]+[aei]rl[oa]s?${NA}` +
  `|${NB}(?:lo|la|los|las)\\s+(?:recog|pedi|tom|anot|vamos|tenga)[${L}]*`, "gi");
/** "Other companies never ask": someone else's promise, not the letter's. */
const OTHERS = word("others?|companies|firms|they|banks?|the\\s+state|scammers|otr[oa]s|empresas|compañ[ií]as|ellos|bancos|el\\s+estado|estafadores");
const SAYS_STATE = word("(?:this\\s+is|we\\s+are|we['’]re|i\\s+am|i['’]m|somos|soy|habla|le\\s+habla)\\s+(?:with\\s+|from\\s+)?(?:the\\s+|el\\s+|la\\s+|del\\s+)?(?:state|government|controller|estado|gobierno|contralor)", "gi");

const POINTS_BEFORE = word("(?:visit|contact|ask|check(?:\\s+with)?|held\\s+by|(?:claim|file|search|look|check)(?![^.!?;\\n]*\\bwe\\b)[^.!?;\\n]{0,60}\\s(?:on|at|with|from|through|via)|visite|consulte|(?:reclam|busc|present)[a-zà-ÿ]*[^.!?;\\n]{0,60}\\s(?:en|con|ante|a\\s+trav[eé]s\\s+de))(?:\\s+(?:the|el|la))?(?:\\s+(?:sitio(?:\\s+web)?|p[aá]gina(?:\\s+web)?|portal)\\s+(?:de\\s+la|del|de))?\\s+$").source.replace(NA, "");
const POINTS = rx(POINTS_BEFORE);
const SITE_BEFORE = rx(`${NB}(?:sitio(?:\\s+web)?|p[aá]gina(?:\\s+web)?|portal)\\s+(?:de\\s+la|del|de)\\s+$`);
const SITE_AFTER = rx(`^(?:['’]s)?\\s*(?:official\\s+)?(?:web\\s?site|site|web\\s?page|page|portal)${NA}`);
const HOLDS = rx(`^(?:['’]s)?\\s*(?:office\\s+)?(?:holds?|is\\s+holding|tiene|guarda)${NA}`);
/** "We are the State Controller's website", "this message is from the ...": speaking AS the State. */
const AS_STATE = word("we\\s+are|we['’]re|i\\s+am|i['’]m|this\\s+is|welcome|work|working|calling|writing|sent|comes?|notice|message|behalf|somos|soy|bienvenid[oa]s?|trabaj[oa]|trabajamos|llamamos|escribimos|mensaje|aviso|nombre");
/** A link that is not the State's own, or "click": the pointer may lead to a fake site. */
const ODD_LINK = /\bclick\b|haga\s+clic|https?:\/\/(?!(?:[a-z0-9-]+\.)*ca\.gov(?![a-z0-9.-]*[a-z0-9]))\S+|(?<![\w@.-])(?!(?:[a-z0-9-]+\.)*ca\.gov(?![a-z0-9-]|\.[a-z]))[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?![a-z])/i;
const PHONE_NEAR = /\d{3}[)\s.-]+\d{3,4}/;

// A denial counts only when the REST of the letter is clean. These are wide on purpose: a match only makes the page ask.
const RISK_INFO = word(
  "forms?|attach\\w*|log\\s?-?in|sign\\s?-?in|upload|link|connect|represent\\w+|agents?|partners?|officer|courier|(?:call|contact|phone|text|visit)\\s+you|(?:get|take|collect|need|have|want|use)\\s+(?:all\\s+)?your|" +
  "your\\s+(?:social|ssn|details|identity|id|bank|account|card|pin|login|password|information|info|data)|photo|picture|verif\\w+|identity|" +
  "formulario|adjunt\\w+|entre\\s+a|inici\\w+\\s+sesi[oó]n|enlace|representante|agente|socio|mensajero|(?:le|lo|la)\\s+(?:llamar|contactar|visitar)\\w*|sus?\\s+(?:datos|seguro|cuenta|tarjeta|banco|usuario|contraseña|clave|identificaci[oó]n|informaci[oó]n)|foto|verific\\w+", "gi");
const RISK_MONEY = word(
  "cash(?!\\s+(?:held|owed))|courier|installments?|paypal|gift\\s+cards?|wire|checks?\\s+(?:to|for)\\s+us|(?:you|your\\s+card|card)\\s+(?:will|must|have\\s+to|need\\s+to|should)\\s+(?:be\\s+charged|pay|send)|(?:we|i)\\s+(?:get|receive|have)\\s+(?:your|the|a)\\s+(?:payment|money|check|deposit)|" +
  "efectivo|mensajero|cuota\\s+inicial|tarjetas?\\s+de\\s+regalo|(?:recibamos|recibimos)\\s+(?:su|el|un)\\s+(?:pago|dinero|dep[oó]sito)", "gi");
const RISK_RUSH = word(
  "today|tonight|tomorrow|now|soon|hurry|quick\\w*|fast|immediate\\w*|urgent\\w*|expir\\w+|last|final|lose|lost|gone|go\\s+away|before|by|within|days?|hours?|(?:mon|tues|wednes|thurs|fri|satur|sun)day|" +
  "hoy|mañana|ahora|pronto|r[aá]pido|urgente|venc\\w+|expir\\w+|[uú]ltim[oa]s?|pierd\\w+|perder\\w*|antes|d[ií]as?|horas?|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo", "gi");
const RISK_STATE = word(
  "we\\s+(?:run|manage|operate|handle|own|work|speak)|(?:on\\s+behalf\\s+of|for)\\s+the\\s+state|link|repl(?:y|ies)|text\\s+\\S+\\s+to|officer|agent|our\\s+(?:site|website|portal|office)|" +
  "(?:administramos|manejamos|operamos|trabajamos)|en\\s+nombre\\s+del\\s+estado|para\\s+el\\s+estado|enlace|responda|conteste|agente|nuestr[oa]\\s+(?:sitio|p[aá]gina|portal|oficina)", "gi");
/** Money that is plainly the found property, or a percent of it, not a price to pay. */
const FOUND_MONEY = word("property|properties|unclaimed|holds?|holding|held|found|owed|worth|percent|propiedad|propiedades|reclamad[oa]s?|tiene|guarda|encontramos|hallamos|vale|por\\s+ciento");
const PRICE = word("costs?|charged?|fees?|due|opens?|deposit|installment|pay|get|receive|costo|cuesta|cargo|cuota|pago|pague|abrir|recibamos|entregue");

/** Any dollar amount that is not the found money. */
function otherMoney(text: string): boolean {
  for (const m of text.matchAll(/(?:\$\s?\d[\d.,]*|\b\d[\d.,]*\s*(?:dollars|d[oó]lares|usd)\b)/gi)) {
    const { before, after } = sentence(text, m.index, m.index + m[0].length);
    if (/%\s*(?:of|de|del)\s+(?:the\s+|los\s+|el\s+)?$/i.test(before)) continue;
    if (new RegExp(PAID_AFTER.source, "i").test(after)) continue;
    if (!FOUND_MONEY.test(before + " " + after) || PRICE.test(before + " " + after)) return true;
  }
  return false;
}

function clean(others: string, kind: FlagKey): boolean {
  if (kind === "rush") return !asks(others, RISK_RUSH);
  if (kind === "upfront") return !otherMoney(others) && !asks(others, RISK_MONEY);
  return !ODD_LINK.test(others) && !asks(others, RISK_INFO);
}

// The strongest check: every OTHER sentence must be built only from these everyday words (found money, a fee after the State
// pays, claim it free, private company, greeting). One word I do not know, or a loose number, and the page asks.
const SAFE = new Set((
  "a an the and or of for to from in on at by with as so if that this these which who it its is are was be been has have had will would can could may do does not no never also only once after when while until than more most any all each some there here " +
  "please we'll we're you'll it's i'm we us our i my you your yours yourself he she they their someone people hello hi dear friend friends sir madam team treasurer director board thank thanks sincerely regards best kind welcome good " +
  "state state's controller controller's california california's office website site web page official list public records record show shows says law legal limit maximum cap allows allowed code section " +
  "unclaimed property properties money funds amount total holds hold holding held found find owed owes worth value belongs group group's organization organization's nonprofit charity church school club " +
  "private company business firm finder finders finder's finding service agency government affiliated connected part work help helps free freely claim claims claiming claimed file directly own keep yourselves search look visit check " +
  "fee percent percentage our charge earn paid pays pay payment recovered recovery receive received sum get gets just want like choose decide need take time read carefully ask questions question " +
  "un una unos unas el la los las lo y e o u de del al a en con por para que se su sus le les es son está están fue ha han hay ser no nunca también solo sólo después cuando si más todo toda todos este esta esto aquí usted ustedes nosotros nuestro nuestra mi yo " +
  "hola estimado estimada estimados amigo amigos gracias atentamente saludos equipo tesorero tesorera bienvenido " +
  "estado contralor contraloría california oficina sitio web página oficial lista pública público registros registro muestra muestran dice ley legal límite máximo permite " +
  "reclamado reclamada reclamados reclamadas propiedad propiedades dinero fondos cantidad monto total tiene tienen guarda encontramos encontró debe deben vale valor pertenece grupo organización iglesia escuela club " +
  "privada privado empresa compañía negocio buscador gestor servicio agencia gobierno somos soy ayuda ayudamos ayudar gratis gratuito gratuitamente reclame reclamar reclamarlo reclama directamente mismo misma busque visite consulte " +
  "comisión tarifa ciento porcentaje cobramos cobra pague paga pago recuperado recuperada recibe reciba recibir quiere decida leer lea pregunte preguntas pregunta"
).split(" "));

const NEGS = word("no|not|never|cannot|without|nothing|[a-z]+n['’]t|nunca|jam[aá]s|sin|nada", "gi");
const CANT_PAY = word("(?:can\\s*not|can['’]t|won['’]t|will\\s+not|no\\s+(?:podemos|puede))\\s+(?:pay|claim|help|file|get|pagar\\w*|ayudar\\w*|reclamar\\w*)");
const PRICE_TALK = /%|\b(?:fee|pay|pays|payment|paid|earn|charge|percent|percentage|comisi[oó]n|tarifa|pago|paga|pague|cobramos|porcentaje)(?![A-Za-zÀ-ÿ])/i;
const TIED = word("when|once|before|after|until|if|not|no|first|want|need|like|receive[ds]?|get|cuando|antes|despu[eé]s|si|hasta|primero|necesit\\w+|quer\\w+|recib\\w+");
const WE_ARE_STATE = word("(?:we\\s+are|we['’]re|i\\s+am|i['’]m|this\\s+is|our|somos|soy|est[ae]\\s+es|nuestr[oa])(?!\\s+(?:not|no)\\b)[^.!?]*(?:official|california(?:['’]s)?|state(?:['’]s)?|government|controller(?:['’]s)?|agency|office|oficial|estado|gobierno|contralor(?:[ií]a)?|agencia|oficina)");
/** Safe words can still make a demand: "No deposit, no money", "Our 8% is paid when you file", "We are the official office". */
function demands(part: string): boolean {
  if (CANT_PAY.test(part)) return true;
  if (NOT_STATE_ANY.test(part)) return false;
  if ((part.match(NEGS) ?? []).length > 1) return true;
  const rest = part.replace(PAID_AFTER, " ");
  if (WE_ARE_STATE.test(rest) && !NEGS_ONCE.test(rest)) return true;
  // A denial of its own ("You pay nothing up front") is judged by safeSentence.
  if (reachesAny(rest)) return false;
  return PRICE_TALK.test(part) && TIED.test(rest);
}
const NEGS_ONCE = rx(NEGS.source);
const reachesAny = (part: string): boolean => [DENY_VERB, DENY_NONE].some((shape) => {
  const m = [...part.matchAll(shape)][0];
  return m !== undefined && onlyPlain(part.slice(m.index + m[0].length));
});

/** Safe words only. "$2,000", "8%" and ca.gov addresses are fine; any other digit is not. */
function onlySafe(part: string): boolean {
  const rest = part.toLowerCase().replace(/’/g, "'")
    .replace(/(?:https?:\/\/)?(?<![\w.-])(?:[a-z0-9-]+\.)*ca\.gov(?![a-z0-9-]|\.[a-z])\/?/g, " ")
    .replace(/\$\s?\d[\d.,]*|\d[\d.,]*\s?%/g, " ");
  if (/\d/.test(rest)) return false;
  return (rest.match(rx(`[${L}'-]*[${L}][${L}'-]*`, "g")) ?? []).every((w) => SAFE.has(w));
}

/** A sentence is safe when it is all safe words, or a plain denial of its own ("We never ask for your PIN"). */
function safeSentence(part: string): boolean {
  if (demands(part)) return false;
  if (onlySafe(part)) return true;
  if (NOT_STATE_ANY.test(part) && !/[$\d]/.test(part)) return true;
  for (const shape of [DENY_VERB, DENY_NONE]) {
    const m = [...part.matchAll(shape)][0];
    if (m && onlySafe(part.slice(0, m.index)) && onlyPlain(part.slice(m.index + m[0].length).replace(PAID_AFTER, " "))) return true;
  }
  return false;
}
const NOT_STATE_ANY = rx("^[\\s,]*(?:we|i|this\\s+company)\\s+(?:are|am|is|do|have|has)(?:\\s+not|n['’]t|\\s+no\\s+ties)[\\s,]+(?:(?:to|the|a|an|any|work|for|with|from|by|of|or|in|way|part|affiliated|connected|related|endorsed|associated|california|state|state['’]s|government|agency|controller|controller['’]s|office)[\\s,.]*)+$");

/** The last letter's unsafe sentences, so a long letter is worked out once. Only in this page's memory. */
let read: { text: string; unsafe: readonly { from: number; to: number }[] } | null = null;

/** Every sentence but the one from `start` to `end`, and the words that lead into that one. */
function restIsSafe(text: string, start: number, end: number): boolean {
  if (read?.text !== text) {
    let from = 0;
    const known = new Map<string, boolean>();
    const unsafe: { from: number; to: number }[] = [];
    for (const part of text.split(/((?<=[.!?])\s+|;|\n\s*\n)/)) {
      const safe = known.get(part) ?? safeSentence(part);
      known.set(part, safe);
      if (!safe) unsafe.push({ from, to: from + part.length });
      from += part.length;
    }
    read = { text, unsafe };
  }
  // The sentence the phrase sits in is judged on its own, so one overlapping entry is fine.
  return read.unsafe.every((p) => p.to > start && p.from < end);
}

/** "If you do not pay the processing fee": a threat, not a denial. */
const IF = word("if|unless|until|when|failure|si|cuando|hasta");

const REACH = 220;
/** End of a sentence. One line break is only a wrapped line; a blank line ends it. */
const STOP = /[.!?](?=\s|$)|;|\n\s*\n/;

function sentence(text: string, start: number, end: number): { before: string; after: string; next: string; asked: boolean } {
  const before = text.slice(Math.max(0, start - REACH), start).split(STOP).pop() ?? "";
  const rest = text.slice(end, end + 2 * REACH);
  const cut = rest.search(STOP);
  return {
    before,
    after: cut < 0 ? rest : rest.slice(0, cut),
    next: cut < 0 ? "" : rest.slice(cut + 1).split(STOP)[0],
    asked: cut >= 0 && rest[cut] === "?",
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
  const { before, after, next } = sentence(text, start, end);
  const own = /^(?:somos|soy)/i.test(text.slice(start, end)) && /(?<![A-Za-zÀ-ÿ])no\s+$/i.test(before);
  const others = text.slice(0, start) + " ".repeat(end - start) + text.slice(end);
  const shady = ODD_LINK.test(text) || asks(others, RISK_STATE);
  if (own || NOT_STATE.test(before) || NOT_STATE_ES.test(before)) {
    return TAKES_BACK.test(after) || asks(text, SAYS_STATE) || shady || !restIsSafe(text, start, end) ? "unsure" : "denied";
  }
  const points = SITE_AFTER.test(text.slice(end, end + 30)) || SITE_BEFORE.test(before) || POINTS.test(before);
  // "The State Controller's Office holds $1,200 for your group" is true of honest letters and scams alike.
  if (!points && !AS_STATE.test(before) && HOLDS.test(text.slice(end, end + 40))) return "unsure";
  if (!points || AS_STATE.test(before)) return "said";
  return shady || !restIsSafe(text, start, end) || PHONE_NEAR.test(after + next) || asks(text, SAYS_STATE) ? "unsure" : "denied";
}

/** Reads one warning phrase in its letter. */
export function readPhrase(text: string, kind: FlagKey, start: number, end: number): Reading {
  if (kind === "saysState") return readState(text, start, end);
  const { before, after, next, asked } = sentence(text, start, end);
  const hedged = reaches(before, DENY_HEDGED);
  const notNeeded = rx(`${NB}no\\s+$`).test(before) && rx(`^\\s+(?:is\\s+)?(?:needed|required|necessary)${NA}`).test(after);
  const denied = notNeeded || reaches(before, DENY_VERB) || (kind === "upfront" && reaches(before, DENY_NONE)) ||
    (kind === "rush" && /^(?:deadline|fecha l[ií]mite)$/i.test(text.slice(start, end)) && rx(`${NO_DEADLINE.source}\\s+$`).test(before));
  // "Your bank password is private." is advice, but a scam can say it too.
  if (!denied && !hedged && /^\s+(?:is|are|es|son)\s+(?:private|confidential|privad[oa]s?|confidencial(?:es)?)\s*$/i.test(after)) return "unsure";
  if ((!denied && !hedged) || IF.test(before)) return "said";

  const again = kind === "upfront" ? ASKS_MONEY : ASKS_INFO;
  const tail = after.replace(PAID_AFTER, " ");
  // Taken back in the same breath: "but please send it now", "with anyone but us", "just a $50 deposit".
  const same = asks(after, ASKS_BACK) || asks(after, again);
  if (TO_US.test(tail) || same) return "said";
  if (TAKES_BACK.test(next.slice(0, 25)) && (asks(next, ASKS_BACK) || asks(next, again))) return "said";
  if (hedged || asked || !onlyPlain(tail) || asks(next, COMES_BACK)) return "unsure";
  const lead = before.slice(0, [...before.matchAll(rx(`${NB}(?:${NEG}|without|sin|nothing)${NA}`, "gi"))].pop()?.index ?? 0);
  if (OTHERS.test(lead)) return "unsure";
  const others = text.slice(0, start) + " ".repeat(end - start) + text.slice(end);
  return asks(others, again) || asks(others, ASKS_BACK) || !clean(others, kind) || !restIsSafe(text, start, end) || !onlySafe(lead) ? "unsure" : "denied";
}
