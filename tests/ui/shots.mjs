// Usage: BASE_URL=http://localhost:3100 OUT=docs/screenshots/day2-design/before node tests/ui/shots.mjs
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.env.OUT ?? "docs/screenshots/shots";
const pages = process.env.PAGES ? JSON.parse(process.env.PAGES) : { home: "/", org: "/org/FIC-001", claim: "/claim", how: "/how" };
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const width of [375, 1440]) {
  // REDUCED=1 turns on reduced motion so count-up numbers show their final value.
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: process.env.REDUCED ? "reduce" : "no-preference" });
  for (const [name, path] of Object.entries(pages)) {
    await page.goto(base + path, { waitUntil: (process.env.WAIT ?? "networkidle"), timeout: 90000 });
    if (process.env.WAIT) await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}/${name}-${width}.png`, fullPage: true });
  }
  await page.close();
}
await browser.close();
