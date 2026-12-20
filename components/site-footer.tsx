"use client";
import { usePathname } from "next/navigation";
import { formatDate } from "@/lib/ui/money";
import { UI_ES } from "@/lib/ui/strings";
// The safety line every Owed page must show (docs/SETUP.md special rule 5, prompts/_owed-rules.md).
export const SAFETY_LINE =
  "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.";

// Links are the ones listed in docs/SOURCES.md.
const SCO_FILE = "https://sco.ca.gov/upd_download_property_records.html";
const IRS_FILE = "https://www.irs.gov/charities-non-profits/exempt-organizations-business-master-file-extract-eo-bmf";

interface FooterProps { fileDate: string; irsDate: string | null; sample: boolean }

const A = "inline-flex min-h-11 items-center rounded underline underline-offset-4 hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-paper";

export function SiteFooter({ fileDate, irsDate, sample }: FooterProps) {
  const es = usePathname().startsWith("/es");
  const lang = es ? "es" : "en";
  const sco = formatDate(fileDate, lang);
  const irs = irsDate ? formatDate(irsDate, lang) : null;
  return (
    <footer className="print:hidden mt-auto bg-ink py-10 text-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 md:px-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-3">
          {es ? (
            <p className="max-w-prose font-heading text-xl leading-snug sm:text-2xl" lang="es" data-testid="safety-line-es-footer">{UI_ES.safetyLine}</p>
          ) : null}
          <p className={es ? "max-w-prose text-lg leading-snug text-paper/90" : "max-w-prose font-heading text-xl leading-snug sm:text-2xl"} data-testid="safety-line">{SAFETY_LINE}</p>
          <p className="text-[15px] text-paper/85" lang={es ? "es" : undefined}>
            {es ? "Owed es un proyecto estudiantil gratuito. Sin registro, sin costo." : "Owed is a free student project. No sign-up, no fees."}
          </p>
          <p className="text-[15px] text-paper/85" lang={es ? "es" : undefined} data-testid="learning-footer">
            {es ? "Solo para aprender y revisar. No es consejo financiero ni legal." : "For learning and checking only. Not financial or legal advice."}
          </p>
        </div>
        <div className="space-y-2 text-[15px] text-paper/85" lang={es ? "es" : undefined}>
          <h2 className="font-sans text-base font-semibold text-paper">{es ? "De dónde vienen los datos" : "Where the data comes from"}</h2>
          {sample ? (
            <p>{es ? "Ahora mismo el sitio usa datos de práctica inventados." : "Right now the site runs on made-up practice data."}</p>
          ) : null}
          <p>
            <a className={A} href={SCO_FILE}>{es ? "Lista de propiedad no reclamada del Contralor del Estado" : "State Controller's unclaimed property list"}</a>
            {es ? `, archivo del ${sco}.` : `, file of ${sco}.`}
          </p>
          <p>
            <a className={A} href={IRS_FILE}>{es ? "Lista de organizaciones exentas del IRS" : "IRS list of tax-exempt groups"}</a>
            {irs ? (es ? `, archivo del ${irs}.` : `, file of ${irs}.`) : "."}
          </p>
          <nav aria-label={es ? "Más páginas" : "More pages"} className="flex flex-wrap gap-x-5 pt-2">
            <a className={A} href="/places">{es ? "Mapa" : "Map"}</a>
            <a className={A} href="/how">{es ? "Cómo decide" : "How it decides"}</a>
            <a className={A} href={es ? "/es/claim" : "/claim"}>{es ? "Ayuda para reclamar" : "Claim help"}</a>
          </nav>
          <p>
            <a className={A} href={es ? "/es/research" : "/research"} data-testid="footer-research">
              {es ? "Para investigadores: datos, método y descargas" : "For researchers: data, method and downloads"}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
