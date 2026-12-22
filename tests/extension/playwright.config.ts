// Run: npx playwright test -c tests/extension   (loads the unpacked extension in Chromium; no dev server needed)
import { defineConfig } from "@playwright/test";

export default defineConfig({ testDir: ".", testMatch: "**/*.spec.ts", reporter: "list", workers: 1 });
