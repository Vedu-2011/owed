// Title, description and share-card (Open Graph) text for the home pages, built from the same numbers as the hero.
import type { Metadata } from "next";
import type { OrgResult } from "@/lib/schema";
import { HOME_STRINGS } from "@/lib/ui/home-strings";
import { formatDollars, headline } from "@/lib/ui/money";
import { readInsights } from "@/lib/ui/insights";
import { halfBelow, namedKinds, otherKindCount } from "@/lib/ui/small-groups";
import type { Lang } from "@/lib/ui/strings";

const WORDS: Record<Lang, {
  title: (n: string) => string; fallbackTitle: string; tail: string; fallback: string;
  lead: (dollars: string, n: string) => string;
}> = {
  en: {
    title: (n) => `Owed — money the State is holding for ${n} California nonprofits`,
    fallbackTitle: "Owed — money the State is holding for California nonprofits",
    lead: (d, n) => `${d} for ${n} California nonprofits.`,
    tail: "Find your group and claim it for free on the State's site.",
    fallback: "Find money the State of California is holding for your nonprofit, and claim it for free.",
  },
  es: {
    title: (n) => `Owed — dinero que el Estado guarda para ${n} organizaciones sin fines de lucro de California`,
    fallbackTitle: "Owed — dinero que el Estado guarda para organizaciones sin fines de lucro de California",
    lead: (d, n) => `${d} para ${n} organizaciones sin fines de lucro de California.`,
    tail: "Busque su grupo y reclámelo gratis en el sitio del Estado.",
    fallback: "Encuentre el dinero que el Estado de California guarda para su organización sin fines de lucro, y reclámelo gratis.",
  },
};

/** Plain text pieces, so they can be tested without Next. */
export function homeMetaText(results: readonly OrgResult[], lang: Lang, median: number | null = null): { title: string; description: string } {
  const w = WORDS[lang];
  const h = HOME_STRINGS[lang];
  const top = headline([...results]);
  if (top.orgCount === 0) return { title: w.fallbackTitle, description: w.fallback };
  const n = top.orgCount.toLocaleString("en-US");
  const namedList = namedKinds(results);
  const kinds = namedList.map((k) => h.kindNouns[k]);
  const otherKinds = otherKindCount(results, namedList);
  const half = median ?? halfBelow(results);
  const parts = [
    w.lead(formatDollars(top.dollars), n),
    kinds.length > 0 ? h.heroKinds(kinds, otherKinds) : null,
    half !== null ? h.halfBelow(formatDollars(half)) : null,
    w.tail,
  ];
  return { title: w.title(n), description: parts.filter(Boolean).join(" ") };
}

export function homeMetadata(results: readonly OrgResult[], lang: Lang): Metadata {
  const { title, description } = homeMetaText(results, lang, readInsights()?.stats?.medianGroupCash ?? null);
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, type: "website", locale: lang === "es" ? "es_US" : "en_US", siteName: "Owed" },
    twitter: { card: "summary_large_image", title, description },
  };
}
