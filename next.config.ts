import type { NextConfig } from "next";
import { securityHeaders } from "./lib/security/headers";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Do not announce "Next.js" in a response header (nothing to gain for a visitor).
  poweredByHeader: false,
  // No Next.js badge in the corner during dev, so screenshots are clean.
  devIndicators: false,
  partialPrefetching: true,
  // Dev only, opt-in: set DEV_ORIGIN to the Mac's exact Wi-Fi address (e.g. 192.168.1.20) so a phone can load dev assets.
  // Empty by default; no effect on production builds.
  allowedDevOrigins: process.env.DEV_ORIGIN ? process.env.DEV_ORIGIN.split(",").map((h) => h.trim()).filter(Boolean) : [],
  // The site reads its JSON from public-data at request time too (search, unknown org IDs).
  outputFileTracingIncludes: {
    "/**": ["./public-data/sample/**/*.json", "./public-data/live/**/*.json"],
    // /extension reads the extension's bundled data file to print its date and totals.
    "/extension": ["./extension/data.js"],
    "/es/extension": ["./extension/data.js"],
    // /research download buttons: the research pack (CSV, codebook, reports) and the root/docs copies it may use.
    "/research/download/*": ["./public-data/live/download/**", "./docs/VALIDATION.md", "./docs/REPRODUCE.md", "./REPRODUCE.md", "./CITATION.cff", "./bench/results.json", "./docs/gf/PAPER.pdf", "./analysis/REPORT.md"],
    "/research": ["./public-data/live/download/**", "./docs/VALIDATION.md", "./docs/REPRODUCE.md", "./REPRODUCE.md", "./CITATION.cff", "./bench/results.json", "./docs/gf/PAPER.pdf", "./analysis/REPORT.md"],
    "/es/research": ["./public-data/live/download/**", "./docs/VALIDATION.md", "./docs/REPRODUCE.md", "./REPRODUCE.md", "./CITATION.cff", "./bench/results.json", "./docs/gf/PAPER.pdf", "./analysis/REPORT.md"],
  },
  // Security headers on every response (policy and reasons: lib/security/headers.ts, docs/SECURITY.md).
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders(process.env.NODE_ENV !== "production") },
      // Small JSON helpers for the site's own pages: not something to show in search results.
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
  // Search lives on the home page (/?q=). Old or guessed /search links keep their query and land there.
  async redirects() {
    return [
      { source: "/search", destination: "/", permanent: false },
      { source: "/es/search", destination: "/es", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
