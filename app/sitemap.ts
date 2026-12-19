import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/ui/site-url";

// The main pages, English and Spanish. /label (the hand-labeling tool) is left out on purpose; robots.ts keeps it out too.
export const EN_PAGES = ["", "/check", "/insights", "/research", "/explore", "/ok", "/how", "/method", "/places", "/claim"] as const;
export const ES_PAGES = ["/es", "/es/check", "/es/insights", "/es/research", "/es/explore", "/es/method", "/es/claim"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return [...EN_PAGES, ...ES_PAGES].map((p) => ({
    url: `${SITE_URL}${p}`,
    changeFrequency: "weekly",
    priority: p === "" || p === "/es" ? 1 : 0.7,
  }));
}
