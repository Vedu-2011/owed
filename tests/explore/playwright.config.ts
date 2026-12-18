import { defineConfig } from "@playwright/test";

// Own config so this lane does not touch the shared one:  BASE_URL=http://localhost:3032 npx playwright test -c tests/explore/playwright.config.ts
export default defineConfig({
  testDir: ".",
  testMatch: "**/*.spec.ts",
  use: { baseURL: process.env.BASE_URL ?? "http://localhost:3032" },
  reporter: "list",
});
