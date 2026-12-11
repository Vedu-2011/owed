import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Dev only, opt-in: set DEV_ORIGIN to the Mac's exact Wi-Fi address (e.g. 192.168.1.20) so a phone can load dev assets.
  // Empty by default; no effect on production builds.
  allowedDevOrigins: process.env.DEV_ORIGIN ? process.env.DEV_ORIGIN.split(",").map((h) => h.trim()).filter(Boolean) : [],
  // The site reads its JSON from public-data at request time too (search, unknown org IDs).
  outputFileTracingIncludes: { "/**": ["./public-data/sample/**/*.json", "./public-data/live/**/*.json"] },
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
