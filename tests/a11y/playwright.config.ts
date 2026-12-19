// Playwright for the gf5 accessibility + end-to-end flows. Needs OWED_DATA=live.
//   OWED_DATA=live npx next dev -p 3034   then   BASE_URL=http://localhost:3034 npx playwright test -c tests/a11y
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "..",
  testMatch: ["a11y/**/*.spec.ts", "e2e-gf/**/*.spec.ts"],
  use: { baseURL: process.env.BASE_URL ?? "http://localhost:3034" },
  timeout: 150_000,
  expect: { timeout: 20_000 },
  workers: 2,
  reporter: "list",
});
