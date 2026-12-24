// Words a scam uses and an honest letter may use too. They never make a warning: the page only asks about them.
// Matched on text without accents (see bare() in letter-fold.ts), so no accents here.
import type { FlagKey } from "./rules";

const BODY = "authority|board|commission|bureau|office|agency|department|dept|division|registry|administration|treasury|cent(?:er|re)|unit|committee|council|services?|program|trust|officer|agents?|clerk|inspector";
const GOV = "state|california|government|controller|treasurer|federal|estado|gobierno|contralor(?:ia)?";
/** A web address that looks official but does not end in ca.gov. */
const LINK =
  "(?!(?:https?:\\/\\/)?(?:[\\w-]+\\.)*ca\\.gov(?![\\w-]|\\.\\w))(?=[^\\s]*(?:gov|state|calif|controller|sco|claim|refund|treasur|official|reclam|estado|bit\\.ly|tinyurl))(?:https?:\\/\\/\\S+|(?:[\\w-]+\\.)+[a-z]{2,}(?![\\w@]))";

const WORDS: Readonly<Record<FlagKey, readonly string[]>> = {
  saysState: [
    `(?:california|state|government|federal|national|county)(?:'s)? (?:[\\w&'-]+ ){0,4}(?:${BODY})`,
    `(?:${BODY}) (?:of|for) (?:[\\w&'-]+ ){0,3}(?:state|california|unclaimed|lost|refunds?|property|funds?|claims?|treasury|revenue|recovery)`,
    `(?:autoridad|junta|oficina|agencia|departamento|division|buro|consejo|registro|secretaria|direccion|tesoreria|unidad|centro|programa) (?:\\w+ ){0,4}(?:estado|estatal|california|gobierno|fondos|reclamos|propiedad|reembolsos)`,
    `comision (?:estatal|nacional|de california|del estado|del gobierno|de (?:reclamos|fondos|propiedad))`,
    `(?:partner\\w*|contract\\w*|sent|hired|appointed|assigned|chosen|picked|approved|licensed|certified|authorized|registered|works?|working|speak\\w*|act\\w*|agents?|here) (?:by|with|to|for|from) (?:the )?(?:${GOV})`,
    `(?:the )?(?:${GOV}) (?:has |have )?(?:sent|hired|asked|appointed|assigned|chose|picked|approved|told|gave|uses|trusts|lists) (?:us|me|our)`,
    `(?:aprobad|autorizad|enviad|contratad|certificad|asignad)[oa]s? (?:por|con|del?) (?:el |la )?(?:${GOV})`,
    `(?:el )?(?:estado|gobierno|contralor) (?:nos|me) \\w+`,
    `trabaj\\w+ (?:para|con) (?:el |la )?(?:${GOV})`,
    `(?:this is|here in|habla) sacramento|sacramento calling|the capitol|(?:the )?sco (?:handed|sent|gave|hired|asked)|we run the list|we decide who|llevamos la lista|decidimos a quien`,
    `(?:our|my) badge|official (?:finder|letter|seal|partner|business|record)|sello oficial|carta oficial|aviso oficial`,
    LINK,
  ],
  upfront: [
    `zelle|venmo|cash ?app|paypal|bitcoin|btc|crypto\\w*|money ?orders?|western union|money ?gram|cashier'?s che(?:ck|que)|wire|courier|gift ?cards?|prepaid|google play|itunes|apple card|vouchers?|in cash|cash (?:only|in|by|to|payment)`,
    `criptomonedas?|giro postal|transferencia|en efectivo|prepagad[ao]s?|tarjetas? (?:de regalo|de apple)|mensajero`,
    `(?:pay|send|mail|bring|remit|transfer|deposit|wire|owe|need|costs?|requires?|want) (?:[\\w']+ ){0,4}(?:\\$ ?\\d[\\d.,]*|\\d[\\d.,]* (?:dollars|bucks))`,
    `(?:pag\\w+|envi\\w+|mand\\w+|deposit\\w+|cuesta|necesit\\w+|debe|traiga) (?:\\w+ ){0,4}(?:\\$ ?\\d[\\d.,]*|\\d[\\d.,]* dolares)`,
    `(?:pay(?:ment)?s?|fees?|costs?|charges?|money|tax(?:es)?|cut|share|percent|%|dollars|\\$ ?\\d[\\d.,]*) (?:[\\w'%]+ ){0,5}(?:first|now|today|tomorrow|due|required|needed|at (?:filing|signing)|(?:when|once|before|the day|as soon as) (?:we|you sign|the (?:claim|paperwork|form)|your (?:claim|form)|i)|(?:to|for) (?:release|unlock|start|begin|process|open|file|filing|cover|claim|hold|reserve))`,
    `(?:pag\\w*|cuotas?|costos?|cargos?|tarifas?|cobr\\w+|dinero|impuestos?|%|\\$ ?\\d[\\d.,]*) (?:[\\w%]+ ){0,5}(?:primero|ahora|hoy|manana|al (?:presentar|reclamar|firmar)|para (?:liberar|empezar|iniciar|abrir|procesar|reclamar|presentar|cubrir)|cuando (?:presentemos|se (?:apruebe|presente)|firme))`,
    `(?:needs|wants?|asks? for|asking for|charges|runs|lend|short|extra|chips? in|your part is|to give|bill for|too (?:big|high|much) by) (?:[\\w']+ ){0,3}(?:\\$ ?\\d[\\d.,]*|(?:a |one |two |three |four |five )?(?:hundred|thousand|fifty|twenty))`,
    `before (?:he|she|they)(?:'ll| will| can| begins?| starts?| opens?)|(?:write|drop) (?:\\w+ ){0,3}a check|lend me|give back double|late penalty|envelope with|(?:hundred|fifty|twenty) (?:dollars|bucks|each|in)|in twenties|\\$ ?\\d+ a minute|(?:steam|target|visa|amazon|ebay|walmart|sephora) (?:gift )?cards?|scratch off`,
    `(?:cobra|pide|piden|faltan?|regres\\w+|devuelv\\w+|presta\\w*|cuenta por|trae) (?:\\w+ ){0,3}(?:\\$ ?\\d[\\d.,]*|(?:cien|\\w+cientos|\\w+ mil) dolares)|\\$ ?\\d[\\d.,]* (?:de mas|que sobran)|(?:cien|\\w+cientos) dolares|al doble|tarjetas? (?:steam|target|visa|amazon)|antes de (?:mover|abrir|soltar|empezar)`,
    `refundable|reimburs\\w+|activation|registration (?:fee|cost)|retainer|escrow|bond|notary|good[- ]faith|down ?payment|(?<!(?:utility|old) )deposits?|postage|shipping|tax(?:es)? (?:must|due|owed|on)|donation|invoice`,
    `reembolsable|activacion|inscripcion|fianza|notari\\w+|deposito|anticipo|(?:costo|gastos?) de envio|impuestos?|factura|donacion`,
  ],
  bank: [
    `void(?:ed)? che(?:ck|que)|blank che(?:ck|que)|bank (?:statement|card|log|sign|details|app)|(?:your|the) (?:bank|card|debit|credit)(?! (?:holding|that|where))|direct deposit|routing|cvv|cvc|security code|(?:one[- ]time|verification|access|\\d[- ]digit|text(?:ed)?) codes?|the code|passwords?|passcodes?|pin|p\\.i\\.n\\.?|user ?names?|log ?ins?|iban`,
    `void(?:ed)? che(?:ck|que)s|blank che(?:ck|que)s|bank statements|which bank|signer on|online account|see the balance|the word you use|move the mouse|help ?desk app|(?:church|pta|club|school|league|bank|shelter)'s (?:visa|checking|card)|(?:three|four|six|nine|ten|long|little)[- ](?:long |number )?numbers?|numbers (?:on the back|along|printed)|one of your checks`,
    `cheques en blanco|estados de cuenta|(?:seis|nueve|cuatro|tres) numeros|numeros (?:de atras|que vienen)|uno de sus cheques`,
    `any ?desk|team ?viewer|remote access|share your screen|plaid|link your (?:bank|account)|credit cards?|debit cards?`,
    `cheque (?:anulado|cancelado|en blanco)|estado de cuenta|(?:su|el|del) banco|(?:su|la) tarjeta|contrasenas?|claves?|codigos?|numero de ruta|datos bancarios|cuenta bancaria|acceso remoto|usuario`,
  ],
  ssn: [
    `s\\.? ?s\\.? ?n|birth ?da(?:te|y)s?|dates? of birth|dob|born|passports?|maiden name|last (?:four|4)|social(?! (?:media|club|service|work|event|hour|good))|(?:photo|picture|copy|scan|image|front|selfie) (?:of |with )?(?:your |an? )?(?:id|license|licence|face|passport|card)|photo id|government id|your id|id card|selfie|licen[sc]e|green card|w-?9|ein|tax ?id|personal (?:information|details|data)|identity`,
    `dl|(?:form|own|your|the|her|his) 1040|1040 (?:form|from)|tax returns?|birth certificate|mother'?s (?:\\w+ )?name|first (?:pet|school)|both sides of your|acta de nacimiento|su mica|nombre de (?:su|la) (?:madre|mama)`,
    `fecha de nacimiento|cuando nacio|pasaporte|apellido de soltera|ultimos (?:cuatro|4)|social|licencia|identificacion|matricula consular|datos personales|identidad|su id|foto de su`,
  ],
  rush: [
    `(?:by|before|until|on|is|ends?|closes?) (?:this |next )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|midnight|tonight|noon|the end of|today)|today only|right now|as soon as possible|asap|quickly|final|last (?:day|notice|call|warning)|expir\\w+|deadline|running out|time (?:is|limit)|(?:lose|lost|losing) (?:it|your|the|this|forever|for good)|for good|gone|urgent\\w*|hurry|straight away|at once|same day|\\d+ (?:hours?|minutes?)`,
    `(?:antes del?|hasta|este|el) (?:el |proximo )?(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo|manana|medianoche|mediodia|fin de)|hoy mismo|cuanto antes|lo antes posible|ultim[oa] (?:dia|aviso|llamada)|plazo|perder\\w*|pierda|caduca\\w*|expira\\w*|prisa|\\d+ (?:horas?|minutos?)`,
  ],
  onlyThem: [
    `nobody else|no one else|only (?:way|through us|by us|with us|us)|(?:do not|don'?t|never|no need to) (?:contact|call|tell|talk|speak|mention|discuss|check with|ask (?:the|them|anyone|anybody|around|your|a))|keep (?:this|it) (?:secret|private|confidential|quiet|between)|just between|confidential|secret|(?:cannot|can'?t|unable to) (?:be )?(?:claim\\w*|file\\w*|do|collect\\w*|get|recover\\w*)|will (?:reject|refuse|deny|turn)|only (?:we|i|our)`,
    `(?:there is |only )?one (?:firm|company|agency|office) (?:that|who|can)|sole (?:route|way|path|firm|company|agent)|through (?:our (?:desk|firm|company|office)|a (?:firm|company) like)|turned away|deal with (?:me|us)|if you try (?:it |this )?(?:by|on|alone)|thrown out`,
    `(?:una sola|la unica|unica) (?:empresa|firma|agencia|oficina)|se lo van a negar`,
    `nadie mas|(?:unica|sola) (?:forma|manera|via)|no (?:llame|hable|contacte|pregunte|consulte|comente|le diga|se lo diga)|en secreto|secreto|confidencial|solo (?:nosotros|con nosotros|por medio)|no (?:puede|podra) (?:\\w+ ){0,2}(?:reclam|cobr|hacer|present)\\w*|entre nosotros`,
  ],
  signFirst: [
    `(?<!before you )(?:sign|signature|signed|signing|e-?sign|docusign|initial here|notarized)(?! anything)|power of attorney`,
    `(?<!antes de que )(?:firm(?:e|ar|a|ado|elo|ela|enos))(?! (?:algo|nada))|poder notarial`,
    `(?:put|write) your name|dotted line|your name on the (?:slip|line|form|page|paper)|leave (?:the )?(?:\\w+ ){0,2}(?:empty|blank)|the right to your|ponga su nombre|en la raya|hoja en blanco`,
    `(?:details|amount|what it is|the name) (?:\\w+ ){0,3}(?:later|afterwards?|in person)`,
  ],
};

export const HINT_RULES: readonly { kind: FlagKey; re: RegExp }[] = (Object.keys(WORDS) as FlagKey[]).flatMap((kind) =>
  WORDS[kind].map((body) => ({ kind, re: new RegExp(`(?<![A-Za-z0-9])(?:${body})(?![A-Za-z])`, "gi") })));
