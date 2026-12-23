// The finished claim kit for one group (/check/packet): a filled checklist and a "Note for your board" draft.
// Plain templates, no AI. Every number comes from the group's published file (OrgCash); nothing is typed by hand.
// Papers: only the State's own words (sources.ts "claimit_papers"). Anything not in an opened source says "check claimit.ca.gov".
import type { OrgCash } from "./org";
import { SOURCES } from "./sources";
import { money, type Lang } from "./words";

export interface KitWords {
  checklistHeading: string;
  checklistLead: string;
  propertiesHeading: string;
  totalLine: (total: string, cap: string) => string;
  propertyLine: (id: string, amount: string, holder: string | null, reported: string | null) => string;
  papersHeading: string;
  papersItems: readonly string[];
  papersQuoteLead: string;
  signHeading: string;
  signItems: readonly string[];
  signBlank: string;
  fileHeading: string;
  fileItems: readonly string[];
  noteHeading: string;
  noteDraftBadge: string;
  noteHint: string;
  noteLines: (v: NoteValues) => readonly string[];
  signerBlank: string;
  titleBlank: string;
  dateBlank: string;
  copyLabel: string;
  copiedLabel: string;
}

export interface NoteValues {
  name: string;
  total: string;
  count: number;
  cap: string;
  fileDate: string;
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const KIT_EN: KitWords = {
  checklistHeading: "Your claim checklist",
  checklistLead: "Tick each box on the printed copy as you go. Everything below is filled in for this group.",
  propertiesHeading: "Claim every one of these on ClaimIt",
  totalLine: (total, cap) => `Total: ${total}. A finder could take up to ${cap} (10%). Claiming it yourself is free.`,
  propertyLine: (id, amount, holder, reported) =>
    `State ID ${id} · ${amount} · from ${holder ?? "a holder the State does not list"} · ${reported ? `reported ${reported}` : "no report date in the file"}`,
  papersHeading: "Papers the State asks for",
  papersItems: [
    "The list of papers. The State's claim form attachment lists them.",
    "Each paper on that list. I don't guess what is on it: check claimit.ca.gov.",
  ],
  papersQuoteLead: "The State's claim site says:",
  signHeading: "Who signs",
  signItems: [
    "One person who will sign the claim for your group.",
    "Who may sign, and how, is on the State's claim form. Check claimit.ca.gov.",
  ],
  signBlank: "Name of the person who signs",
  fileHeading: "Where to file",
  fileItems: [
    "ClaimIt, the State Controller's site: claimit.ca.gov. Claiming is free.",
    "Never pay anyone to claim. You don't need a finder.",
  ],
  noteHeading: "Note for your board",
  noteDraftBadge: "DRAFT. Edit it before you use it.",
  noteHint: "Copy it or print it. Fill in the blanks by hand.",
  noteLines: (v) => [
    `To the board of ${v.name}:`,
    `The State of California's unclaimed property list shows ${v.total} held for our group, in ${v.count} ${plural(v.count, "property", "properties")} (State file of ${v.fileDate}).`,
    "I ask the board to let one person sign for our group and claim it on ClaimIt, the State's website.",
    `Claiming is free, and we don't need a finder. A finder could take up to ${v.cap} (10%) of this money.`,
  ],
  signerBlank: "Signer's name: ______________________",
  titleBlank: "Title: ______________________",
  dateBlank: "Date: ______________",
  copyLabel: "Copy the note",
  copiedLabel: "Copied",
};

export const KIT_ES: KitWords = {
  checklistHeading: "Su lista para reclamar",
  checklistLead: "Marque cada casilla en la copia impresa. Todo lo de abajo ya viene lleno con los datos de este grupo.",
  propertiesHeading: "Reclame cada una de estas en ClaimIt",
  totalLine: (total, cap) => `Total: ${total}. Un gestor que lo reclame por usted podría quedarse con hasta ${cap} (10%). Reclamarlo usted mismo es gratis.`,
  propertyLine: (id, amount, holder, reported) =>
    `ID de propiedad ${id} · ${amount} · de ${holder ?? "una entidad que el Estado no indica"} · ${reported ? `reportado el ${reported}` : "sin fecha de reporte en el archivo"}`,
  papersHeading: "Documentos que pide el Estado",
  papersItems: [
    "La lista de documentos. El anexo del formulario de reclamo del Estado la incluye.",
    "Cada documento de esa lista. No adivino qué incluye: revise claimit.ca.gov.",
  ],
  papersQuoteLead: "El sitio de reclamos del Estado dice (en inglés):",
  signHeading: "Quién firma",
  signItems: [
    "Una persona que firmará el reclamo por su grupo.",
    "Quién puede firmar, y cómo, está en el formulario del Estado. Revise claimit.ca.gov.",
  ],
  signBlank: "Nombre de la persona que firma",
  fileHeading: "Dónde presentarlo",
  fileItems: [
    "ClaimIt, el sitio del Contralor del Estado: claimit.ca.gov. Reclamar es gratis.",
    "Nunca le pague a nadie para reclamar. No necesita un gestor.",
  ],
  noteHeading: "Nota para su junta directiva",
  noteDraftBadge: "BORRADOR. Edítela antes de usarla.",
  noteHint: "Cópiela o imprímala. Llene los espacios a mano.",
  noteLines: (v) => [
    `A la junta directiva de ${v.name}:`,
    `La lista de propiedad no reclamada del Estado de California muestra ${v.total} para nuestro grupo, en ${v.count} ${plural(v.count, "propiedad", "propiedades")} (archivo del Estado del ${v.fileDate}).`,
    "Pido a la junta directiva que permita que una persona firme por nuestro grupo y reclame este dinero en ClaimIt, el sitio web del Estado.",
    `Reclamar es gratis y no necesitamos un gestor. Un gestor podría quedarse con hasta ${v.cap} (10%) de este dinero.`,
  ],
  signerBlank: "Nombre de quien firma: ______________________",
  titleBlank: "Cargo: ______________________",
  dateBlank: "Fecha: ______________",
  copyLabel: "Copiar la nota",
  copiedLabel: "Copiado",
};

export const kitWords = (lang: Lang): KitWords => (lang === "es" ? KIT_ES : KIT_EN);

export interface KitProperty { id: string; line: string }

/** One checklist line per Confirmed, unpaid property: ID, holder, amount, report date. */
export function kitProperties(o: OrgCash, lang: Lang, fmtDate: (iso: string) => string): readonly KitProperty[] {
  const k = kitWords(lang);
  return o.rows.map((r) => ({
    id: r.id,
    line: k.propertyLine(r.id, r.cents > 0 ? money(r.cents) : (lang === "es" ? "sin cantidad en efectivo" : "no cash amount"), r.holder, r.reportedOn ? fmtDate(r.reportedOn) : null),
  }));
}

/** The "Note for your board" draft, one string per paragraph, filled from the group's file. */
export function boardNote(o: OrgCash, lang: Lang, fmtDate: (iso: string) => string): readonly string[] {
  return kitWords(lang).noteLines({
    name: o.name, total: money(o.confirmedCents), count: o.rows.length, cap: money(o.capCents), fileDate: fmtDate(o.fileDate),
  });
}

/** The State's own words about the papers (the only source we quote for them). */
export const papersQuote = (): string => SOURCES.claimit_papers.quote;
