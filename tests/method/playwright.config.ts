// Browser tests for /claim, /method and the Spanish pages. The lead's config covers tests/ui only.
// Run with a dev server up:  BASE_URL=http://localhost:3002 npx playwright test -c tests/method/playwright.config.ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "..",
  testMatch: ["method/**/*.spec.ts"],
  workers: 1,
  use: { baseURL: process.env.BASE_URL ?? "http://localhost:3002", channel: "chrome" },
  reporter: "list",
});
