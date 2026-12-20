// Words printed on the check face and its stub (home hero and group page). Numbers are never typed here.
import type { Lang } from "@/lib/ui/strings";

export interface CheckStrings {
  issuer: string;
  fund: string;
  date: string;
  payTo: string;
  /** Written on the payee line of the 3D check. */
  payee: string;
  stubTitle: string;
  howIGotThis: string;
  methodHref: string;
}

export const CHECK_STRINGS: Record<Lang, CheckStrings> = {
  en: {
    issuer: "State of California",
    fund: "Unclaimed property",
    date: "File of",
    payTo: "Pay to the order of",
    payee: "Your PTA, food bank or church",
    stubTitle: "What this check counts",
    howIGotThis: "How I got this",
    methodHref: "/method",
  },
  es: {
    issuer: "Estado de California",
    fund: "Propiedad no reclamada",
    date: "Archivo del",
    payTo: "Páguese a la orden de",
    payee: "Su PTA, banco de comida o iglesia",
    stubTitle: "Qué cuenta este cheque",
    howIGotThis: "Cómo lo calculé",
    methodHref: "/es/method",
  },
};

/** A MICR-style line (the numbers along the bottom of a check), built only from the real file date, count and total. */
export function micrLine(fileDate: string, orgCount: number, dollars: number): string {
  const date = fileDate.replaceAll("-", "").slice(0, 8);
  const count = String(orgCount).padStart(4, "0");
  const cents = String(Math.round(dollars * 100)).padStart(10, "0");
  return `⑆${date}⑆ ${count} ⑈${cents}⑈`;
}
