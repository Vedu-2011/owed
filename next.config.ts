import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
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
