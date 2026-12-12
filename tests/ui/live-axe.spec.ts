import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Run against a build made with OWED_DATA=live. Real EINs come from the public live files at runtime, never typed here.
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), "public-data", "live", "orgs");
// The real group pages only exist when the site serves live data.
const eins = (process.env.OWED_DATA === "live" && existsSync(dir) ? readdirSync(dir) : []).filter((f) => f.endsWith(".json")).slice(0, 2).map((f) => f.replace(".json", ""));
const pages = ["/", "/places", "/method", "/how", "/claim", "/es", ...eins.flatMap((e) => [`/org/${e}`, `/es/org/${e}`])];

for (const p of pages) {
  for (const width of [375, 1440]) {
    test(`live ${p === "/" ? "home" : p.replace(/\d{9}/, (m) => `<ein${eins.indexOf(m) + 1}>`)} @${width}: no serious axe issues`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const res = await page.goto(p, { waitUntil: "networkidle" });
      expect(res?.status()).toBe(200);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([]);
    });
  }
}
