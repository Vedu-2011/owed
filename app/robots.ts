import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/ui/site-url";

// Pages are for everyone to read. Nothing private is listed here on purpose: this file is public, so naming a path would only
// point at it. The JSON helpers answer "noindex" (next.config.ts) and the label tool does not exist in production.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
