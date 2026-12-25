import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/ui/site-url";
import { sitemapPaths } from "@/lib/ui/sitemap-paths";

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapPaths().map((path) => ({ url: `${SITE_URL}${path === "/" ? "" : path}` }));
}
