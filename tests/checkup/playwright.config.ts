// Playwright for the /checkup page only (gf3). Run: BASE_URL=http://localhost:<port> npx playwright test -c tests/check
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  testMatch: "**/*.spec.ts",
  use: { baseURL: process.env.BASE_URL ?? "http://localhost:3032" },
  reporter: "list",
});
