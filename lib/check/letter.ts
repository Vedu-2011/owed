// Letter scanner for /check: plain rules (regular expressions), no AI, no network, nothing stored.
// Finds the fee, the money, and the scam wording in a pasted letter or email, in English and Spanish.
import { readPhrase } from "./letter-denial";
import { bare, fold } from "./letter-fold";
import { HINT_RULES } from "./letter-hints";
import { checkOffer, FLAG_KEYS, parseMoney, parseNumber, type FeeUnit, type FlagKey } from "./rules";

export type HitKind = "feePct" | "feeUsd" | "amount" | "cantRead" | FlagKey;

export interface Hit {
  kind: HitKind;
  start: number;
  end: number;
  /** The exact words from the letter. */
  text: string;
}

export interface LetterScan {
  /** Hits in reading order, never overlapping (the earlier, longer one wins). */
  hits: readonly Hit[];
  /** Dollars as text ("2,500.00") for the checker's amount box, or "". */
  amount: string;
  /** Fee as text ("15" or "500") for the checker's fee box, or "". */
  fee: string;
  unit: FeeUnit;
  flags: readonly FlagKey[];
  /** Signs the letter denies or only hints at. The page must ask about these before it gives a verdict. */
  unsure: readonly FlagKey[];
  /** Part of the letter is in another alphabet, or its words are taken apart, so I ask about the worst signs. */
  unread: boolean;
  /** Nothing found so far makes this a "stop", so the page also asks the general question: my word list can't know every scam. */
  other: boolean;
}

/** One question per sign, plus the general one. */
export type AskKey = FlagKey | "other";
/** true = yes or not sure, false = no. */
export type Answers = Readonly<Partial<Record<AskKey, boolean>>>;

/** Longest letter we read. Past this the rest is ignored (keeps the page fast). */
export const MAX_LETTER = 20_000;
/** How far from a fee word a number may be to count as the fee. */
const NEAR = 70;

const FEE_WORDS =
  /\b(fees?|charges?|commissions?|percent|percentage|cut|retainer|share|tarifas?|comisi[oó]n|comisiones|cargos?|cobr(?:o|amos|aremos|ar)|porcentaje|honorarios|cuotas?)\b/i;
const FEE_NOT_PERCENT = new RegExp(FEE_WORDS.source.replace("percent|", ""), "i");
const MONEY_WORDS =
  /\b(unclaimed|amount|property|funds?|money|owed|owe|value|total|balance|held|holding|account|worth|dinero|fondos|propiedad|reclamar|reclamado|valor|saldo|cuenta|monto|suma)\b/i;

// Take the whole run of digits, dots and commas first, then read it strictly. A shorter grab would turn "$12.400,00" into 12.40.
const START = String.raw`(?<!\d[.,'’]?)`;
const RUN = String.raw`\d+(?:[.,'’]\d+)*(?!\d)`;
const PCT_MARK = String.raw`(?:%|percent\b|per cent\b|por ciento\b|por cien\b)`;
// "$12 400" is one number, but "$500 100% guaranteed" is not: a group that belongs to a percent is never joined on.
const MONEY_RUN = String.raw`(?:\d{1,3}(?:[ \u00a0\u2009\u202f]\d{3}(?!\d)(?!\s?${PCT_MARK}))+(?:[.,]\d+)*|${RUN})`;
const SCALE = String.raw`(?:\s?(?:mil\s+millones|mil|thousand|hundred|millions?|mill[oó]n(?:es)?|mill|mln|mm|billions?|bn|trillions?|[kmb])\b)`;
const PCT_RE = new RegExp(String.raw`${START}(${RUN}(?:\s?[½⅓⅔¼¾])?)\s?${PCT_MARK}`, "gi");
const USD_RE = new RegExp(
  String.raw`(?:\bUSD\s?\$?|(?:\bUSD?\s?)?\$)\s?(${MONEY_RUN})(${SCALE})?|${START}(${MONEY_RUN})(${SCALE})?\s?(?:(?:de\s)?(?:dollars|d[oó]lares|USD)\b|\$(?!\s?\d))`, "gi");

/** What to ask about when part of the letter can't be read: a demand for money, the bank, a Social Security number. */
const ASK_UNREAD: readonly FlagKey[] = ["upfront", "bank", "ssn"];

/** Signs that make the verdict "stop" on their own. After one of these, words that only hint at a sign need no question. */
const STOPS: readonly FlagKey[] = ["upfront", "bank", "onlyThem", "signFirst", "saysState"];

interface PhraseRule { kind: FlagKey; re: RegExp }

// One rule per scam sign. Each pattern is a phrase a real letter would use; "/g" so every hit is marked.
const RAW_PHRASES: readonly PhraseRule[] = [
  { kind: "upfront", re: /\b(?:up[- ]?front|in advance|advance (?:fee|payment)|processing fee|(?:service|admin(?:istrative)?|filing|release|handling) fee|pay (?:us )?(?:a |the )?(?:fee )?before|before (?:we|you|they) (?:can )?(?:release|send|receive|get|claim)|fee (?:is )?(?:due|payable) (?:now|first|today)|wire (?:us )?(?:the )?(?:money|fee)|gift cards?|send (?:us )?(?:a )?(?:payment|deposit)|deposit (?:is )?required)\b/gi },
  { kind: "upfront", re: /\b(?:por adelantado|pago (?:previo|anticipado|inicial)|pagar (?:antes|primero)|antes de (?:recibir|cobrar|liberar|que (?:reciba|cobre))|cuota (?:de|por) (?:proceso|procesamiento|tramitaci[oó]n|servicio)|tarifa (?:de|por) (?:proceso|procesamiento|servicio|tramitaci[oó]n)|tarjetas? de regalo|dep[oó]sito (?:es )?requerido)\b/gi },
  { kind: "bank", re: /\b(?:(?:bank|banking|online banking|account) (?:login|log-in|password|username|credentials|pin)|(?:your )?(?:bank|routing|checking|account) (?:account )?(?:number|info(?:rmation)?|details)|log ?in to your (?:bank|account)|(?:login|password|passcode|pin) (?:for|to) your (?:bank|account)|debit card (?:number|pin)|credit card number|online banking)\b/gi },
  { kind: "bank", re: /\b(?:contrase[nñ]a (?:del|de su|de la) (?:banco|cuenta)|(?:usuario|clave) (?:del|de su) banco|n[uú]mero de (?:cuenta|ruta|tarjeta)|datos (?:de su )?(?:banc|cuenta)\w*|banca (?:en l[ií]nea|electr[oó]nica)|acceso a su (?:banco|cuenta))\b/gi },
  { kind: "ssn", re: /\b(?:social security(?: number| no\.?| #)?|\bSSN\b|\bSS#|tax id(?:entification)?(?: number)?|\bITIN\b|driver'?s licen[sc]e (?:number|photo|copy)|copy of your (?:ID|license))\b/gi },
  { kind: "ssn", re: /\b(?:seguro social|n[uú]mero de seguro social|licencia de conducir|copia de su (?:identificaci[oó]n|licencia))\b/gi },
  { kind: "rush", re: /\b(?:act (?:now|fast|immediately|today)|(?:within|in) (?:the next )?\d+ (?:hours?|days?|business days?)|(?:expires?|expiring|deadline|last chance|final notice|urgent(?:ly)?|immediately|right away|time is running out|hurry|don'?t (?:wait|delay)|before it'?s too late|limited time|forfeit(?:ed)?|will be (?:lost|forfeited|destroyed|returned to the state)|only \d+ (?:hours?|days?) (?:left|remain)))\b/gi },
  { kind: "rush", re: /\b(?:act[uú]e (?:ahora|ya|ya mismo|de inmediato|hoy)|(?:dentro de|en) (?:los )?(?:pr[oó]ximos? )?\d+ (?:horas?|d[ií]as?)|fecha l[ií]mite|[uú]ltima oportunidad|aviso final|urgente|de inmediato|inmediatamente|el tiempo se acaba|apr[eé]surese|ap[uú]rese|no espere|antes de que sea tarde|tiempo limitado|se perder[aá]|vence(?:r[aá])?)\b/gi },
  { kind: "onlyThem", re: /\b(?:only (?:we|our (?:company|firm|office|team|agency)|licensed (?:agents?|recovery)[\w ]*) (?:can|may|are able to|are allowed to)|(?:you )?(?:cannot|can'?t|can not|are not able to|aren'?t able to) (?:claim|collect|recover|get) (?:it|this|the (?:money|funds))[\w ]{0,25}(?:yourself|on your own|without us)|exclusive(?:ly)? (?:agent|rights?|access)|(?:we are|we're) the only|without (?:our|a) (?:help|firm|agent|representative) you (?:cannot|can'?t|will not)|you need (?:us|a (?:licensed )?(?:recovery )?(?:agent|firm|company)) to (?:claim|collect|recover|get))\b/gi },
  { kind: "onlyThem", re: /\b(?:solo (?:nosotros|nuestra (?:empresa|firma|oficina)|un agente)[\w ]{0,20}(?:puede|pueden|podemos)|usted no puede (?:reclamar|cobrar|recuperar)[\w ]{0,25}(?:solo|usted mismo|sin nosotros)|[uú]nic[oa]s? (?:agentes?|autorizados?|con acceso)|derechos exclusivos|necesita (?:a nosotros|un agente) para (?:reclamar|cobrar|recuperar))\b/gi },
  { kind: "signFirst", re: /\b(?:sign (?:and return )?(?:the |this |our |your )?(?:enclosed |attached )?(?:agreement|contract|form|authorization|power of attorney|document)[\w ]{0,30}(?:first|today|now|immediately|right away|to (?:begin|start|proceed))|sign (?:first|now|today|below)|(?:agreement|contract) (?:must be |to be )?signed (?:first|today|before)|power of attorney|(?:we will|we'll) (?:tell|share|reveal|disclose) (?:you )?(?:the )?(?:details|amount|what|more) (?:after|once|when) you sign|(?:after|once) you sign|(?:can'?t|cannot|will not|won'?t) (?:tell|say|share|reveal|disclose)[\w ]{0,30}(?:until|before) you sign)\b/gi },
  { kind: "signFirst", re: /\b(?:firme (?:primero|ahora|hoy|y devuelva|el (?:acuerdo|contrato)|la (?:autorizaci[oó]n|forma))|poder notarial|despu[eé]s de que firme|una vez que firme|le diremos (?:los detalles|el monto)[\w ]{0,20}(?:despu[eé]s|cuando) (?:de )?firm\w*|no (?:podemos|le podemos) (?:decir|revelar)[\w ]{0,30}hasta que firme)\b/gi },
  { kind: "saysState", re: /\b(?:state controller(?:'s)?(?: office)?|controller'?s office|on behalf of (?:the )?(?:state|california|the controller)|(?:california )?(?:state )?(?:unclaimed property|treasury|revenue) (?:division|department|bureau|office|agency|services)|(?:official|government|state) (?:notice|agency|representative|agent|office|department)|(?:we are|we're|i am|i'm) (?:with|from|calling from|part of|working (?:for|with)) the (?:state|government|controller)|authorized by the state|state[- ]approved|(?:department|bureau|division) of (?:unclaimed|state))\b/gi },
  { kind: "saysState", re: /\b(?:oficina del contralor|contralor(?:[ií]a)? (?:del estado|estatal)|en nombre del estado|(?:aviso|agente|representante|oficina|departamento) (?:oficial|del gobierno|del estado|estatal)|(?:somos|soy) (?:del|de la|parte del) (?:estado|gobierno|contralor)|autorizado por el estado|aprobado por el estado|divisi[oó]n de propiedad no reclamada)\b/gi },
];

// \b does not see accented letters ("última"), so swap it for a look-around that does.
const LB = "(?<![A-Za-zÀ-ÿ])";
const RB = "(?![A-Za-zÀ-ÿ])";
const PHRASES: readonly PhraseRule[] = RAW_PHRASES.map(({ kind, re }) => ({
  kind,
  re: new RegExp(re.source.replace(/^\\b/, LB).replace(/\\b$/, RB), re.flags),
}));

function overlaps(a: { start: number; end: number }, b: { start: number; end: number }): boolean {
  return a.start < b.end && b.start < a.end;
}

/** "thousand" → 1000, "M" → 1000000, nothing → 1. NaN when the word can mean two things. */
function scaleOf(word: string, milIsThousand: boolean): number {
  const w = word.trim().toLowerCase();
  if (w === "") return 1;
  if (/^\s[kmb]$/i.test(word)) return Number.NaN; // "$500 B Street" or "$2 M"
  if (w === "hundred") return 100;
  if (w === "mil") return milIsThousand ? 1e3 : Number.NaN; // English "2 mil" is often 2 million
  if (/^(k|thousand)$/.test(w)) return 1e3;
  if (/^trillions?$/.test(w)) return 1e12;
  return /^(mil\s+millones|billions?|bn|b)$/.test(w) ? 1e9 : 1e6;
}

const SPANISH = /(?<![A-Za-zÀ-ÿ])(?:usted|tiene|dinero|propiedad|fondos|comisi[oó]n|reclam(?:ar|e|o)|nuestra|nombre|para|cuota|estado|d[oó]lares)(?![A-Za-zÀ-ÿ])/i;
const ENGLISH = /\b(?:the|you|your|our|unclaimed|property|money|funds)\b/i;

// Words that can follow or lead an amount. "$12 400 en propiedad" is one number; "$500 365 days" and "May 5 300 dollars" may be two.
const TAIL = /^\s*(?:$|[.,;:!?)\]"”']|\$|(?:dollars|d[oó]lares|USD|en|de|del|in|of|for|from|to|at|is|are|was|que|that|y|and|al|por|para|held|waiting|unclaimed|on|as|con|es|est[aá]n?|a(?!\s+(?:year|month|week|day)))(?![A-Za-zÀ-ÿ]))/i;
const LEAD = /(?:^|[.:;,!?(“"¿¡\n]|(?<![A-Za-zÀ-ÿ])(?:tienen?|de|es|son|por|hay|total|valor|suma|monto|a|le|con|deben?|guarda|recibir|cobrar|reclamar|reclame|unos|casi|of|is|are|have|has|owed|worth|holds?|holding|for|claim|about|approximately|over|nearly))\s*$/i;
const PHONE = /(?<![A-Za-zÀ-ÿ])(?:tel|tel[eé]fono|phone|call|llame|fax)(?![A-Za-zÀ-ÿ])[^\n]{0,12}$/i;
const SCALE_BEFORE = new RegExp(String.raw`\d${SCALE}\s+(?:(?:y|and)\s+)?$`, "i");
const SCALE_AFTER = new RegExp(String.raw`^(?:\s+\d|\s+(?:y|and)\s+(?:a\s+half|half|medi[oa]|\d)|${SCALE})`, "i");

// "$5,000-$10,000", "$5,000 to $10,000", "between $5,000 and $10,000" are ranges. "$20,000 - 10% fee" and "Check 4471 - $318" are not.
const BETWEEN = /(?<![A-Za-zÀ-ÿ])(?:between|entre)\s(?:US)?\$?$/i;
const USD_RANGE_AFTER = /^\s?[-–—]\s?(?:\$|\d{1,3}[.,]\d{3}|\d{4,})|^[-–—]\d|^\s(?:to|al?|or|o|hasta)\s(?:\$\s?\d|\d{1,3}[.,]\d{3})/i;
const USD_RANGE_BEFORE = /(?:\$\s?\d[\d.,]*|\d[.,]\d{3})\s?(?:[-–—]\s?|\s(?:to|al?|or|o|hasta)\s)$|\d[-–—]$|(?<![A-Za-zÀ-ÿ])(?:between|entre)\s\$?\d[\d.,]*\s(?:and|y)\s$/i;
const PCT_JOIN = String.raw`(?:\s?[-–—]\s?|\s(?:to|or|al?|o|hasta)\s)`;
const PCT_RANGE_BEFORE = new RegExp(
  String.raw`(?<![\d.,$]|\$\s)\d{1,3}(?:[.,]\d+)?\s?${PCT_MARK}?${PCT_JOIN}$|(?:between|entre)\s\d{1,3}(?:[.,]\d+)?\s?${PCT_MARK}?\s(?:and|y)\s$`, "i");
const PCT_RANGE_AFTER = new RegExp(String.raw`^${PCT_JOIN}\d{1,3}(?:[.,]\d+)?\s?${PCT_MARK}`, "i");

/** Dollars from a letter, or NaN when the text could mean two things. */
function letterDollars(run: string, scaleWord: string, prefixed: boolean, before: string, after: string, milIsThousand: boolean): number {
  const scale = scaleOf(scaleWord, milIsThousand);
  // "12 mil 400 dólares", "$1 million and a half", "$1,234-$5,678": more than the part I grabbed.
  if (SCALE_BEFORE.test(before) || (scaleWord !== "" && SCALE_AFTER.test(after))) return Number.NaN;
  if (USD_RANGE_AFTER.test(after) || USD_RANGE_BEFORE.test(before)) return Number.NaN;
  if (BETWEEN.test(before) && /^\s(?:and|y)\s\$?\d/i.test(after)) return Number.NaN;
  if (/^[½⅓⅔¼¾]|^\s[½⅓⅔¼¾]/.test(after)) return Number.NaN;
  if (/\s/.test(run)) {
    if (!TAIL.test(after)) return Number.NaN;
    if (!prefixed && (!LEAD.test(before) || PHONE.test(before))) return Number.NaN;
  } else if (/^\d{1,3}$/.test(run) && scaleWord === "") {
    // "$12, 400" or a line break in the middle: a loose group of three that reads like the rest of the amount.
    const loose = after.match(/^(?:[.,]\s|\s+)\d{3}(?!\d)/);
    if (loose && TAIL.test(after.slice(loose[0].length))) return Number.NaN;
  }
  // "1.234 millones" is 1,234 million in Spanish and 1.234 million in English.
  if (scaleWord !== "" && /^\d{1,3}[.,]\d{3}$/.test(run)) return Number.NaN;
  return Math.round((parseMoney(run) ?? Number.NaN) * scale * 100) / 100;
}

/** A percent from a letter, or NaN for "10-15%", "33 1/3%", "10½%" and "10,125%" (10.125 or 10125?). */
function letterPct(run: string, before: string, after: string): number {
  if (/[½⅓⅔¼¾]/.test(run) || /^\d{1,3},\d{3}$/.test(run)) return Number.NaN;
  if (/\/\s?$/.test(before) || PCT_RANGE_BEFORE.test(before) || PCT_RANGE_AFTER.test(after)) return Number.NaN;
  if (BETWEEN.test(before) && /^\s(?:and|y)\s\d/i.test(after)) return Number.NaN;
  const n = parseNumber(run) ?? Number.NaN;
  return n > 1000 ? Number.NaN : n;
}

/** "100% legal", "100% gratis": a slogan, not a fee. */
const SLOGAN = /^\s*(?:guarante|legal|safe|free|risk|secure|legit|real|gratis|segur|garantiz|leg[ií]tim|confiable)/i;

/** Billions or more: always the whole State's money, never one group's. */
const HUGE = /bill|trill|bn|mil\s+mill|\db\b/i;
/** "We have recovered $5 million for our clients": a boast, not this group's money. */
const BOAST = /\b(?:we|have|has|hemos|ha)\s+(?:already\s+)?(?:recovered|returned|recuperado|devuelto)|recoveries|\bhelped\b.{0,30}\brecover|ayudado a .{0,30}recuperar/i;
/** "Total $1,200", but not "Total due now $120" or "Total to you $1,080" (what is left after the fee). */
const TOTAL = /\btotal\b(?!\s+(?:to\s+you|you|due|fees?|costs?|payable|a\s+(?:recibir|pagar)))[^\n\d.]{0,25}$/i;

/** The part of the sentence around a number, without the sentences next to it. */
function sentenceAround(text: string, n: Num): string {
  const stop = /[.!?]\s|\n/;
  const before = text.slice(Math.max(0, n.start - 60), n.start).split(stop).pop() ?? "";
  return before + n.text + text.slice(n.end, n.end + 30).split(stop)[0];
}

const asText = (n: number): string => (Number.isInteger(n) ? String(n) : n.toFixed(2));
const asDollars = (n: number): string =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false });

function windowAround(text: string, start: number, end: number, re: RegExp): boolean {
  return re.test(text.slice(Math.max(0, start - NEAR), Math.min(text.length, end + NEAR)));
}

/** Letters between this number and the closest such word. A new line or sentence in between counts as further away. */
function distance(text: string, n: { start: number; end: number }, re: RegExp): number {
  const from = Math.max(0, n.start - NEAR - 20);
  let best = Infinity;
  for (const m of text.slice(from, n.end + NEAR + 20).matchAll(new RegExp(re.source, "gi"))) {
    const a = from + m.index;
    const b = a + m[0].length;
    if (a < n.end && b > n.start) continue; // the "percent" in "98 percent" itself
    const gap = a >= n.end ? text.slice(n.end, a) : text.slice(b, n.start);
    best = Math.min(best, gap.length + (/\n|[.!?]\s/.test(gap) ? 35 : 0));
  }
  return best;
}

/** Which kind of word is closest to this number, and how far: a fee word or a money word (ties go to money). */
function nearest(text: string, n: { start: number; end: number }): { kind: "fee" | "money" | null; far: number } {
  const fee = distance(text, n, FEE_WORDS);
  const money = distance(text, n, MONEY_WORDS);
  const far = Math.min(fee, money);
  if (far > NEAR) return { kind: null, far };
  return { kind: fee < money ? "fee" : "money", far };
}

/** value is NaN when the number is there but can't be read for sure. */
interface Num { start: number; end: number; text: string; value: number }

function numbers(text: string, re: RegExp, read: (m: RegExpMatchArray, before: string, after: string) => number): Num[] {
  const out: Num[] = [];
  for (const m of text.matchAll(re)) {
    if (m.index === undefined) continue;
    const end = m.index + m[0].length;
    const value = read(m, text.slice(Math.max(0, m.index - 40), m.index), text.slice(end, end + 40));
    if (Number.isNaN(value) || value > 0) out.push({ start: m.index, end, text: m[0], value });
  }
  return out;
}

/** Reads the letter. Pure: same text in, same answer out. */
export function scanLetter(raw: string): LetterScan {
  const { text, at, foreign } = fold(raw.slice(0, MAX_LETTER));
  const words = bare(text);
  const hits: Hit[] = [];
  /** Words the page asks about: denials, then hints. Marked only where no warning and no number is marked. */
  const denied: Hit[] = [];
  const hinted: Hit[] = [];
  const flags = new Set<FlagKey>();
  const unsure = new Set<FlagKey>(foreign || raw.length > MAX_LETTER ? ASK_UNREAD : []);

  for (const { kind, re } of PHRASES) {
    for (const m of words.matchAll(new RegExp(re.source, re.flags))) {
      if (m.index === undefined || m[0].length === 0) continue;
      // "We will never ask for your bank password" is not a warning, but a scam can write it too, so it is always a question.
      const said = readPhrase(text, kind, m.index, m.index + m[0].length) === "said";
      (said ? hits : denied).push({ kind, start: m.index, end: m.index + m[0].length, text: m[0] });
      (said ? flags : unsure).add(kind);
    }
  }
  if (!STOPS.some((f) => flags.has(f))) {
    for (const { kind, re } of HINT_RULES) {
      for (const m of words.matchAll(re)) {
        hinted.push({ kind, start: m.index, end: m.index + m[0].length, text: m[0] });
        unsure.add(kind);
      }
    }
  }

  const milIsThousand = SPANISH.test(text) && !ENGLISH.test(text);
  const readPct = (m: RegExpMatchArray, before: string, after: string): number => letterPct(m[1], before, after);
  const readUsd = (m: RegExpMatchArray, before: string, after: string): number =>
    letterDollars(m[1] ?? m[3] ?? "", m[2] ?? m[4] ?? "", m[1] !== undefined, before, after,
      milIsThousand || /d[oó]lares/i.test(m[0]));

  // Fee: a percent next to fee words; if the letter has exactly one percent, that one.
  const allPcts = numbers(text, PCT_RE, readPct);
  const pcts = allPcts.filter((n) => n.value <= 1000 && !(n.value === 100 && SLOGAN.test(text.slice(n.end, n.end + 20))));
  const unreadPcts = allPcts.filter((n) => Number.isNaN(n.value));
  // An unreadable percent by the fee words leaves the fee box empty, so another number never takes its place.
  const unreadFeePct = unreadPcts.some((n) => windowAround(text, n.start, n.end, FEE_WORDS)) || (unreadPcts.length > 0 && pcts.length === 0);
  // "You keep 80%. We take 20% as our fee": the percent closest to a fee word is the fee.
  const closestPct = pcts
    .filter((n) => windowAround(text, n.start, n.end, FEE_WORDS))
    .map((n) => ({ n, far: Math.min(distance(text, n, FEE_NOT_PERCENT), 999) }))
    .sort((a, b) => a.far - b.far)[0]?.n;
  const feePct = unreadFeePct ? undefined : closestPct ?? (pcts.length === 1 ? pcts[0] : undefined);
  let fee = "";
  let unit: FeeUnit = "pct";
  if (feePct) {
    hits.push({ kind: "feePct", start: feePct.start, end: feePct.end, text: feePct.text });
    fee = String(feePct.value); // never rounded: 10.004% is over the cap
  }

  // Dollar amounts: one near fee words (and no percent found) is the fee; the one near money words (else the biggest) is the amount.
  const allUsd = numbers(text, USD_RE, readUsd);
  const usd = allUsd.filter((n) => !Number.isNaN(n.value));
  // A number I can't read is marked, and its box stays empty, so another number never takes its place.
  const unread = allUsd.filter((n) => Number.isNaN(n.value));
  for (const n of [...unread, ...unreadPcts]) {
    hits.push({ kind: "cantRead", start: n.start, end: n.end, text: n.text });
  }
  const unreadFee = unreadFeePct || unread.some((n) => nearest(text, n).kind === "fee");
  const unreadAmount = unread.some((n) => nearest(text, n).kind !== "fee");
  // The dollar number closest to a fee word: in "$12,400 and the fee is $1,240" both are near it.
  const feeUsd = feePct || unreadFee ? undefined : usd
    .map((n) => ({ n, ...nearest(text, n) }))
    .filter((c) => c.kind === "fee")
    .sort((a, b) => a.far - b.far)[0]?.n;
  if (feeUsd) {
    hits.push({ kind: "feeUsd", start: feeUsd.start, end: feeUsd.end, text: feeUsd.text });
    fee = asText(feeUsd.value);
    unit = "usd";
  }
  const others = usd.filter((n) => n !== feeUsd);
  // "The State holds $15 billion. We found $6,700": skip the big talk unless it is the only number.
  const plain = others.filter((n) => !HUGE.test(n.text) && !BOAST.test(sentenceAround(text, n)));
  const rest = plain.length > 0 ? plain : others;
  const amountHit = unreadAmount ? undefined :
    rest.find((n) => TOTAL.test(text.slice(Math.max(0, n.start - 35), n.start))) ??
    rest.find((n) => windowAround(text, n.start, n.end, MONEY_WORDS)) ??
    [...rest].sort((a, b) => b.value - a.value)[0];
  if (amountHit) hits.push({ kind: "amount", start: amountHit.start, end: amountHit.end, text: amountHit.text });

  // Where two marks overlap keep the one that starts first (the longer one on a tie). Warnings and numbers go before questions.
  const first = (a: Hit, b: Hit): number => a.start - b.start || b.end - a.end;
  const kept: Hit[] = [];
  for (const h of [...hits.sort(first), ...[...denied.sort(first), ...hinted.sort(first)].filter((a) => !flags.has(a.kind as FlagKey))]) {
    if (!kept.some((k) => overlaps(k, h))) kept.push(h);
  }
  kept.sort(first);

  const amount = amountHit ? asDollars(amountHit.value) : "";
  const said = Object.fromEntries([...flags].map((f) => [f, true]));

  return {
    // Back to the letter as it was pasted, look-alike letters and all.
    hits: kept.map(({ kind, start, end }) => ({ kind, start: at[start], end: at[end], text: raw.slice(at[start], at[end]) })),
    amount,
    fee,
    unit,
    flags: [...flags],
    // A sign is never dropped just because another mark covers the same words.
    unsure: [...unsure].filter((f) => !flags.has(f)),
    unread: foreign,
    other: checkOffer({ amount, fee, feeUnit: unit, flags: said }).verdict !== "stop",
  };
}

/** Signs still to ask about one by one, once the reader says yes (or not sure) to the general question. */
const followUps = (scan: LetterScan): readonly FlagKey[] =>
  FLAG_KEYS.filter((k) => !scan.flags.includes(k) && !scan.unsure.includes(k));

/** The reader said yes to a sign that makes the verdict "stop" on its own, so nothing more has to be asked. */
const stopped = (keys: readonly FlagKey[], answers: Answers): boolean => keys.some((k) => answers[k] === true && STOPS.includes(k));

/** The questions to show now, in order: signs the letter hints at, then the general one, then (after a yes to it) the rest. */
export function questionsFor(scan: LetterScan, answers: Answers): readonly AskKey[] {
  if (!scan.other || stopped(scan.unsure, answers)) return scan.unsure;
  return [...scan.unsure, "other", ...(answers.other === true ? followUps(scan) : [])];
}

/** The scan with the reader's answers put in (true = yes, they asked). Null while a question is still open. */
export function answerScan(scan: LetterScan, answers: Answers): LetterScan | null {
  if (scan.unsure.some((k) => answers[k] === undefined)) return null;
  const asked = questionsFor(scan, answers);
  const signs = asked.filter((k): k is FlagKey => k !== "other");
  if (asked.some((k) => answers[k] === undefined) && !stopped(signs, answers)) return null;
  return { ...scan, flags: [...scan.flags, ...signs.filter((k) => answers[k] === true)], unsure: [], other: false };
}

/** Link to the checker filled in from a scan. Only the numbers and ticked boxes travel in the link, never the letter. */
export function scanHref(base: string, scan: LetterScan, org: string | null): string {
  const q = new URLSearchParams({ go: "1" });
  if (scan.amount) q.set("amount", scan.amount);
  if (scan.fee) {
    q.set("fee", scan.fee);
    q.set("unit", scan.unit);
  }
  for (const f of scan.flags) q.set(f, "1");
  if (org) q.set("org", org);
  return `${base}?${q.toString()}#result`;
}

/** Splits the letter into plain and marked pieces, in order, so the page can highlight each hit. */
export function segments(raw: string, hits: readonly Hit[]): readonly { text: string; hit: Hit | null }[] {
  const text = raw.slice(0, MAX_LETTER);
  const out: { text: string; hit: Hit | null }[] = [];
  let at = 0;
  for (const h of hits) {
    if (h.start > at) out.push({ text: text.slice(at, h.start), hit: null });
    out.push({ text: text.slice(h.start, h.end), hit: h });
    at = h.end;
  }
  if (at < text.length) out.push({ text: text.slice(at), hit: null });
  return out;
}
