// /check with a filled offer: the verdict box is the first thing under the title; the safety lines follow it.
// Run: OWED_DATA=live npx next start -p 3032, then BASE_URL=http://localhost:3032 npx playwright test -c tests/check verdict-first.spec.ts
// SHOTS=1 saves screenshots to docs/screenshots/gf-verdict-first/.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const SHOTS = process.env.SHOTS === "1";
const CASES = [
  { lang: "en", path: "/check?amount=1314.20&fee=25&unit=pct&go=1&example=1&org=770039617#result" },
  { lang: "en", path: "/check?amount=1000&fee=25&unit=pct&go=1" },
  { lang: "es", path: "/es/check?amount=1000&fee=25&unit=pct&go=1" },
] as const;

for (const [i, c] of CASES.entries()) {
  for (const width of [390, 1440]) {
    test(`${c.lang} case ${i} @${width}: verdict is right under the title, safety lines still on the page`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(c.path);
      const h1 = await page.locator("h1").boundingBox();
      const verdict = await page.getByTestId("verdict-box").boundingBox();
      const intro = await page.getByTestId("check-intro").boundingBox();
      expect(h1 && verdict && intro).toBeTruthy();
      expect(verdict!.y - (h1!.y + h1!.height)).toBeLessThan(60);
      expect(intro!.y).toBeGreaterThan(verdict!.y);
      if (width === 390) expect(verdict!.y).toBeLessThan(600);
      await expect(page.getByTestId("check-finder-note")).toBeVisible();
      await expect(page.getByTestId("check-learning-top")).toBeVisible();
      const r = await new AxeBuilder({ page }).analyze();
      expect(r.violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([]);
      if (SHOTS && i !== 1) await page.screenshot({ path: `docs/screenshots/gf-verdict-first/${c.lang}-${i}-${width}.png` });
    });
  }
}

test("no JavaScript: verdict still comes first", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("/check?amount=1000&fee=25&unit=pct&go=1");
  const verdict = await page.getByTestId("verdict-box").boundingBox();
  expect(verdict!.y).toBeLessThan(600);
  await ctx.close();
});

test("empty /check keeps the intro first", async ({ page }) => {
  await page.goto("/check");
  const intro = await page.getByTestId("check-intro").boundingBox();
  expect(intro!.y).toBeLessThan(400);
});
