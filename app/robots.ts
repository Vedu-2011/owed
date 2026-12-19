import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/ui/site-url";

// Pages are for everyone to read. The label tool and the small JSON helpers are not meant for search engines.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/label", "/api/"] }],
    host: SITE_URL,
  };
}
