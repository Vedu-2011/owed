// Browser tests for the claude-c pages (/how and /label). The lead's playwright.config.ts covers tests/ui only.
// Run with a dev server up (DATA_DIR pointing at a folder with bench/to-label.json for the /label test):
//   BASE_URL=http://localhost:3003 DATA_DIR=<that folder> npx playwright test -c tests/how/playwright.config.ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "..",
  testMatch: ["how/**/*.spec.ts", "label/**/*.spec.ts", "place/**/*.spec.ts"],
  workers: 1,
  use: { baseURL: process.env.BASE_URL ?? "http://localhost:3003", channel: "chrome" },
  reporter: "list",
});
