// Words for the redesigned group page (proof panel, share, related groups), English and Spanish.
import type { ProofField, ProofVerdict } from "@/lib/ui/proof";
import type { Lang } from "@/lib/ui/strings";

export interface OrgStrings {
  proofTitle: string;
  proofSub: string;
  stateRecord: string;
  irsRecord: string;
  partCol: string;
  matchCol: string;
  fields: Record<ProofField, string>;
  verdicts: Record<ProofVerdict, string>;
  empty: string;
  streetHidden: string;
  /** Same as streetHidden, for when the matcher did compare the street and found it the same. */
  streetHiddenChecked: string;
  altNameUsed: string;
  propertiesTitle: (n: number) => string;
  share: string;
  copied: string;
  copyFail: string;
  relatedTitle: (town: string) => string;
  relatedNone: string;
  stateCode: string;
  claimStarted: (dollars: string) => string;
  showAll: (n: number) => string;
  showFewer: string;
  stickyClaim: string;
  /** Shown instead of the reasons box when a record has the exact same reasons as an earlier one on the page. */
  sameWhyAs: (propertyId: string) => string;
}

const ITEMS = (n: number, one: string, many: string) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

export const ORG_EN: OrgStrings = {
  proofTitle: "The proof",
  proofSub: "The State's record for the biggest amount, next to this group's IRS record.",
  stateRecord: "State's record",
  irsRecord: "IRS record",
  partCol: "Part",
  matchCol: "Do they match?",
  fields: { name: "Name", city: "City", zip: "ZIP code", street: "Street" },
  verdicts: {
    same: "Same",
    same_after_cleanup: "Same once small words like “Inc.” or “The” are tidied",
    close: "Close, not exact",
    different: "Not the same",
    missing: "Not in one of the records, so not compared",
    not_counted: "The matcher did not count the street",
  },
  empty: "Not given",
  streetHidden: "Not shown on this site",
  streetHiddenChecked: "Owed checked it; not shown here",
  altNameUsed: "The State's records use this second name, not the first one. Search for it on the State's site.",
  propertiesTitle: (n) => `What the State is holding (${ITEMS(n, "record", "records")})`,
  share: "Share this page",
  copied: "Link copied. Paste it anywhere.",
  copyFail: "Could not copy. Copy the address from the top of your browser.",
  relatedTitle: (town) => `Other groups in ${town}`,
  relatedNone: "No other group in this town has a match.",
  stateCode: "State's code",
  claimStarted: (d) => `${d} of this already has a claim started.`,
  showAll: (n) => `Show all ${ITEMS(n, "record", "records")}`,
  showFewer: "Show fewer records",
  stickyClaim: "How to claim this — free",
  sameWhyAs: (id) => `Same reasons as record ${id} above.`,
};

export const ORG_ES: OrgStrings = {
  proofTitle: "La prueba",
  proofSub: "El registro del Estado de la cantidad más grande, junto al registro del IRS de este grupo.",
  stateRecord: "Registro del Estado",
  irsRecord: "Registro del IRS",
  partCol: "Parte",
  matchCol: "¿Coinciden?",
  fields: { name: "Nombre", city: "Ciudad", zip: "Código postal", street: "Calle" },
  verdicts: {
    same: "Igual",
    same_after_cleanup: "Igual al quitar palabras pequeñas como “Inc.” o “The”",
    close: "Parecido, no exacto",
    different: "No es igual",
    missing: "Falta en uno de los registros, así que no se comparó",
    not_counted: "El programa no contó la calle",
  },
  empty: "No se indica",
  streetHidden: "No se muestra en este sitio",
  streetHiddenChecked: "Owed la revisó; no se muestra aquí",
  altNameUsed: "Los registros del Estado usan este segundo nombre, no el primero. Búsquelo en el sitio del Estado.",
  propertiesTitle: (n) => `Lo que guarda el Estado (${ITEMS(n, "registro", "registros")})`,
  share: "Compartir esta página",
  copied: "Enlace copiado. Péguelo donde quiera.",
  copyFail: "No se pudo copiar. Copie la dirección de la parte de arriba del navegador.",
  relatedTitle: (town) => `Otros grupos en ${town}`,
  relatedNone: "Ningún otro grupo de esta ciudad tiene una coincidencia.",
  stateCode: "Código del Estado",
  claimStarted: (d) => `${d} de esto ya tiene un reclamo iniciado.`,
  showAll: (n) => `Mostrar los ${ITEMS(n, "registro", "registros")}`,
  showFewer: "Mostrar menos registros",
  stickyClaim: "Cómo reclamarlo — gratis",
  sameWhyAs: (id) => `Las mismas razones que el registro ${id} de arriba.`,
};

export const ORG_STRINGS: Record<Lang, OrgStrings> = { en: ORG_EN, es: ORG_ES };
