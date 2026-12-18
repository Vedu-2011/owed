// The one-line "how big is this" sentence under the home hero. Every number comes from stats.json's scale block
// (written by scripts/site-stats/scale.mjs after each publish); nothing is typed here.
import type { SiteScale } from "@/lib/ui/stats";
import type { Lang } from "@/lib/ui/strings";
import { formatDollars } from "@/lib/ui/money";

const MILLION = 1_000_000;
const BILLION = 1_000_000_000;
/** Below this many millions we keep one decimal ("$3.2M"); above it whole millions ("$858M"). */
const ONE_DECIMAL_BELOW = 10;

/** "$858M" / "$3.2M" in English, "$858 millones" / "$3.2 millones" in Spanish. Under a million: the full amount. */
export function shortDollars(dollars: number, lang: Lang): string {
  if (dollars < MILLION) return formatDollars(dollars);
  // 999.6 million would print as "$1,000M": write it as billions instead.
  const big = dollars >= BILLION || Math.round(dollars / MILLION) >= 1000;
  const value = dollars / (big ? BILLION : MILLION);
  const n = value.toLocaleString("en-US", { maximumFractionDigits: value < ONE_DECIMAL_BELOW ? 1 : 0 });
  if (lang === "es") return `$${n} ${big ? "mil millones" : "millones"}`;
  return `$${n}${big ? "B" : "M"}`;
}

export interface ScaleFacts {
  held: string;
  proven: string;
  /** Proven share of the held dollars, as written by the stats script ("0.38"). */
  provenPercent: string;
  /** Whole-number share of the held dollars under company-style names. */
  companyPercent: number;
  /** True when company-style names hold more than half of the dollars (exact, not the rounded percent). */
  companyMost: boolean;
  /** Bar widths, 0–100. */
  bar: { proven: number; company: number };
}

export function scaleFacts(scale: SiteScale, lang: Lang): ScaleFacts {
  const total = scale.orgLooking.dollars;
  const company = (scale.endsLikeCompany.dollars / total) * 100;
  return {
    held: shortDollars(total, lang),
    proven: shortDollars(scale.proven.dollars, lang),
    provenPercent: scale.proven.shareOfDollarsPercent,
    companyPercent: Math.round(company),
    companyMost: scale.endsLikeCompany.dollars * 2 > total,
    bar: { proven: (scale.proven.dollars / total) * 100, company },
  };
}

/** The sentence. The "company-style names" caveat is always in it; "Most" only when it really is over half. */
export function scaleSentence(f: ScaleFacts, lang: Lang): string {
  const most = f.companyMost;
  if (lang === "es") {
    return `California guarda ${f.held} a nombre de lo que parecen ser grupos. ${most ? "La mayor parte" : "Una parte"} (${f.companyPercent}%) está a nombres que terminan como los de una empresa, como Inc. o LLC. Hasta ahora, Owed comprobó que ${f.proven} es de organizaciones sin fines de lucro (${f.provenPercent}%). Eso no es una tasa de recuperación: la mayoría de los nombres de empresa son empresas de verdad, y Owed solo cuenta las coincidencias que puede comprobar.`;
  }
  return `California holds ${f.held} under names that look like groups. ${most ? "Most of it" : "Some of it"} (${f.companyPercent}%) is under names that end like a company's, such as Inc. or LLC. So far, Owed has proven that ${f.proven} belongs to nonprofits (${f.provenPercent}%). That is not a recovery rate: most company-style names are real companies, and Owed only counts matches it can prove.`;
}
