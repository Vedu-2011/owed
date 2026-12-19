// The home "scale" line, the small-groups-first row, the two help links and the kit note. Works on sample and live
// data: the expected numbers are read from the served stats.json at run time, never typed here.
//   BASE_URL=http://localhost:3000 npx playwright test tests/ui/scale.spec.ts
import fs from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { scaleFacts, scaleSentence } from "@/lib/ui/scale-line";
import { readStats } from "@/lib/ui/stats";

const SOURCE = process.env.OWED_DATA === "live" ? "live" : "sample";
const DIR = process.env.OWED_DATA_DIR ?? path.join(process.cwd(), "public-data", SOURCE);
const SCALE = fs.existsSync(path.join(DIR, "stats.json")) ? readStats(DIR)?.scale ?? null : null;

async function noSeriousAxe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
}

for (const lang of ["en", "es"] as const) {
  for (const width of [375, 1440]) {
    test(`home ${lang} @${width}: scale line from stats.json, small groups first, help links`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const res = await page.goto(lang === "es" ? "/es" : "/", { waitUntil: "networkidle" });
      expect(res?.status()).toBe(200);
      if (SCALE) {
        const line = page.getByTestId("scale-sentence");
        await expect(line).toHaveText(scaleSentence(scaleFacts(SCALE, lang), lang));
        await expect(line).toContainText(lang === "es" ? "como los de una empresa" : "end like a company's");
        // The scale line sits in its own band lower on the page, not in the hero.
        await expect(page.locator("#find").getByTestId("scale-line")).toHaveCount(0);
        await expect(page.getByTestId("scale-band").getByTestId("scale-line")).toBeVisible();
      } else {
        await expect(page.getByTestId("scale-line")).toHaveCount(0);
      }
      const help = page.getByTestId("help-links");
      await expect(help.locator('a[href="#near-you"]')).toBeVisible();
      await expect(page.locator("#near-you")).toHaveCount(1);
      const cards = page.getByTestId("small-first-card");
      const n = await cards.count();
      expect(n).toBeLessThanOrEqual(3);
      for (let i = 0; i < n; i++) {
        const dollars = Number(await cards.nth(i).getAttribute("data-dollars"));
        expect(dollars > 0 && dollars < 2000).toBe(true);
      }
      if (n > 0) {
        await expect(help.locator('a[href="#small-first"]')).toBeVisible();
        // The small row comes before the biggest finds.
        const small = await page.getByTestId("small-first").boundingBox();
        const top = await page.locator("#top-title").boundingBox();
        expect(small!.y).toBeLessThan(top!.y);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await noSeriousAxe(page);
    });
  }
}

test("a small group's 'Tell this group' link opens its kit, which says Owed never sends anything", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const tell = page.getByTestId("small-first-tell").first();
  test.skip((await tell.count()) === 0, "no small Confirmed group in this data set");
  await tell.click();
  await expect(page).toHaveURL(/\/org\/[^/]+#tell$/);
  const kit = page.locator("#tell");
  await expect(kit).toBeInViewport();
  await expect(kit).toContainText("Owed never sends anything. You choose whether to tell them.");
});
