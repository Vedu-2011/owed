// Every law or source a /check finding rests on. Each one was opened and quoted in
// ~/Hackathons/_data/owed/gf/RESEARCH.md (+ _notes/safety-and-framing.md, RESEARCH-lanes.md) on Dec 17, 2026.
// Sources marked NOT VERIFIED there are not used. Quotes are copied word for word and kept short.

export type SourceId =
  | "ccp1582_cap"
  | "ccp1582_upfront"
  | "ccp1582_disclose"
  | "sco_free"
  | "sco_no_deadline"
  | "sco_not_state"
  | "ftc_upfront"
  | "ftc_personal"
  | "ftc_pressure"
  | "ftc_fake_gov"
  | "naupa_free"
  | "claimit_papers";

export interface Source {
  id: SourceId;
  /** Short name shown under a finding, in English and Spanish. */
  name: { en: string; es: string };
  url: string;
  /** Exact words from the source (15 words or fewer). */
  quote: string;
  opened: "2026-12-17";
}

const LAW_PDF = "https://www.sco.ca.gov/Files-UPD/guide_upd_updlaw.pdf";
const BROCHURE = "https://www.sco.ca.gov/Files-EO/ucp_brochure.pdf";
const HANDBOOK = "https://www.sco.ca.gov/Files-UPD/guide_investigator_handbook.pdf";
const FTC = "https://consumer.ftc.gov/consumer-alerts/2026/03/how-handle-unexpected-calls-about-unclaimed-funds";
const NAUPA = "https://unclaimed.org/can-i-really-search-for-free/";
/** ClaimIt "Submit documentation". Opened in a real browser Dec 17, 2026. The State's older business-claim page
 * (sco.ca.gov/upd_claim_filinginstr_business.html) now says "The page you requested is not found", so it is not used. */
export const CLAIMIT_PAPERS_URL = "https://claimit.ca.gov/app/claim/how-to-complete";

const LAW_NAME = {
  en: "California Code of Civil Procedure §1582 (State Controller's law book, Feb 2026)",
  es: "Código de Procedimiento Civil de California §1582 (libro de leyes del Contralor, feb. 2026)",
};
const FTC_NAME = {
  en: "Federal Trade Commission alert, March 30, 2026",
  es: "Alerta de la Comisión Federal de Comercio (FTC), 30 de marzo de 2026",
};

export const SOURCES: Readonly<Record<SourceId, Source>> = {
  ccp1582_cap: {
    id: "ccp1582_cap", name: LAW_NAME, url: LAW_PDF, opened: "2026-12-17",
    quote: "not in excess of 10 percent of the recovered property",
  },
  ccp1582_upfront: {
    id: "ccp1582_upfront", name: LAW_NAME, url: LAW_PDF, opened: "2026-12-17",
    quote: "requires the owner to pay a fee or compensation prior to approval of the claim",
  },
  ccp1582_disclose: {
    id: "ccp1582_disclose", name: LAW_NAME, url: LAW_PDF, opened: "2026-12-17",
    quote: "The agreement is signed by the owner after receipt of the disclosure",
  },
  sco_free: {
    id: "sco_free", url: BROCHURE, opened: "2026-12-17",
    name: { en: "State Controller's unclaimed property brochure", es: "Folleto del Contralor del Estado sobre propiedad no reclamada" },
    quote: "you may directly claim your property free of charge.",
  },
  sco_no_deadline: {
    id: "sco_no_deadline", url: BROCHURE, opened: "2026-12-17",
    name: { en: "State Controller's unclaimed property brochure", es: "Folleto del Contralor del Estado sobre propiedad no reclamada" },
    quote: "No. There is no time limit to file a claim.",
  },
  sco_not_state: {
    id: "sco_not_state", url: HANDBOOK, opened: "2026-12-17",
    name: { en: "State Controller's investigator handbook", es: "Manual del Contralor del Estado para investigadores" },
    quote: "Investigators may not represent themselves as employees or representatives of the SCO.",
  },
  ftc_upfront: {
    id: "ftc_upfront", name: FTC_NAME, url: FTC, opened: "2026-12-17",
    quote: "an upfront “processing” fee to release the funds, that’s a scam.",
  },
  ftc_personal: {
    id: "ftc_personal", name: FTC_NAME, url: FTC, opened: "2026-12-17",
    quote: "If the caller asks for personal information … that’s a scam.",
  },
  ftc_pressure: {
    id: "ftc_pressure", name: FTC_NAME, url: FTC, opened: "2026-12-17",
    quote: "If the caller says time is running out … that’s a scam.",
  },
  ftc_fake_gov: {
    id: "ftc_fake_gov", name: FTC_NAME, url: FTC, opened: "2026-12-17",
    quote: "a real-sounding (but fake) government agency name",
  },
  naupa_free: {
    id: "naupa_free", url: NAUPA, opened: "2026-12-17",
    name: { en: "National Association of Unclaimed Property Administrators", es: "Asociación Nacional de Administradores de Propiedad No Reclamada (NAUPA)" },
    quote: "It is free to search for and claim your missing money!",
  },
  claimit_papers: {
    id: "claimit_papers", url: CLAIMIT_PAPERS_URL, opened: "2026-12-17",
    name: { en: "ClaimIt, the State Controller's claim site: send your papers", es: "ClaimIt, el sitio de reclamos del Contralor: enviar documentos" },
    quote: "The items required will be listed on the claim form attachment.",
  },
};
