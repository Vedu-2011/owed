// Words for "Money near you" on the home page, English and Spanish.
import type { Lang } from "@/lib/ui/strings";

export interface NearStrings {
  title: string;
  label: string;
  placeholder: string;
  button: string;
  hint: string;
  zipHere: (zip: string, town: string) => string;
  zipArea: (zip: string, prefix: string) => string;
  townHere: (town: string) => string;
  countyHere: (county: string) => string;
  sum: (dollars: string, groups: string) => string;
  noneConfirmedHere: string;
  nearbyTitle: (county: string) => string;
  onMap: (county: string) => string;
  confirmed: string;
  likely: string;
  more: (n: number) => string;
  seeAll: (place: string) => string;
  short: string;
  none: (q: string) => string;
  noneHelp: string;
  stateSearch: string;
  clear: string;
  groups: (n: number) => string;
}

const groupsEn = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "group" : "groups"}`;
const groupsEs = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "grupo" : "grupos"}`;

export const NEAR_EN: NearStrings = {
  title: "Money near you",
  label: "Type a ZIP code or a town",
  placeholder: "Like 95814 or Fresno",
  button: "Show",
  hint: "Uses the town and ZIP code on each group's IRS record.",
  zipHere: (zip, town) => `ZIP ${zip}, ${town}`,
  zipArea: (zip, prefix) => `No group on Owed's list has ZIP ${zip}. These have ZIP codes that start with ${prefix}:`,
  townHere: (town) => `In ${town}`,
  countyHere: (county) => `In ${county}`,
  sum: (d, g) => `${d} confirmed for ${g}`,
  noneConfirmedHere: "No confirmed money here yet. Likely matches are labeled.",
  nearbyTitle: (county) => `Elsewhere in ${county}`,
  onMap: (county) => `${county} is marked on the map.`,
  confirmed: "confirmed",
  likely: "likely, not proven",
  more: (n) => `and ${n.toLocaleString("en-US")} more`,
  seeAll: (place) => `See every group in ${place}`,
  short: "Type all 5 digits of the ZIP code.",
  none: (q) => `No group on Owed's list is in "${q}".`,
  noneHelp: "That doesn't mean there is no money there. Owed only lists nonprofits it could match. The State's own list has everything:",
  stateSearch: "Search the State's list (free)",
  clear: "Clear",
  groups: groupsEn,
};

export const NEAR_ES: NearStrings = {
  title: "Dinero cerca de usted",
  label: "Escriba un código postal o una ciudad",
  placeholder: "95814 o Fresno",
  button: "Mostrar",
  hint: "Usa la ciudad y el código postal del registro del IRS de cada grupo.",
  zipHere: (zip, town) => `Código postal ${zip}, ${town}`,
  zipArea: (zip, prefix) => `Ningún grupo de la lista de Owed tiene el código postal ${zip}. Estos tienen códigos que empiezan con ${prefix}:`,
  townHere: (town) => `En ${town}`,
  countyHere: (county) => `En ${county}`,
  sum: (d, g) => `${d} confirmado para ${g}`,
  noneConfirmedHere: "Todavía no hay dinero confirmado aquí. Las coincidencias probables están marcadas.",
  nearbyTitle: (county) => `En otras partes de ${county}`,
  onMap: (county) => `${county} está marcado en el mapa.`,
  confirmed: "confirmado",
  likely: "probable, no comprobado",
  more: (n) => `y ${n.toLocaleString("en-US")} más`,
  seeAll: (place) => `Ver todos los grupos de ${place}`,
  short: "Escriba los 5 dígitos del código postal.",
  none: (q) => `Ningún grupo de la lista de Owed está en "${q}".`,
  noneHelp: "Eso no quiere decir que no haya dinero allí. Owed solo muestra organizaciones para las que encontró una coincidencia. La lista del Estado tiene todo:",
  stateSearch: "Buscar en la lista del Estado (gratis)",
  clear: "Borrar",
  groups: groupsEs,
};

export const NEAR_STRINGS: Record<Lang, NearStrings> = { en: NEAR_EN, es: NEAR_ES };
