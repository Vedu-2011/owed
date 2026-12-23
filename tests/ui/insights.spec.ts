// /insights + /es/insights on the made-up sample data: big sentence, charts as text, table, tips, finder line,
// file dates, safety + learning lines, no sideways scroll at 375, and axe 0 serious/critical.
//   BASE_URL=http://localhost:<port> npx playwright test tests/ui/insights.spec.ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CASES = [
  { path: "/insights", lang: "en", h1: "Where nonprofit money gets lost", big: /The most common kind is/,
    finder: /If every group used a finder at the 10% cap, finders could take up to \$/, safety: "Owed is not the State.", learning: "For learning and checking only." },
  { path: "/es/insights", lang: "es", h1: "Dónde se pierde el dinero", big: /Lo más común es/,
    finder: /Si cada grupo usara un buscador al límite del 10%/, safety: "Owed no es el Estado.", learning: "Solo para aprender y revisar." },
];
const SHOT_DIR = process.env.SHOT_DIR;

for (const c of CASES) {
  for (const width of [375, 1440]) {
    test(`${c.path} @${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const res = await page.goto(c.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", c.lang);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(c.h1);
      await expect(page.getByTestId("big-sentence")).toContainText(c.big);
      await expect(page.getByTestId("big-sentence")).toContainText("$");
      // Charts carry real text values, not just bar lengths.
      for (const id of ["type-bars", "holder-bars", "size-bars"]) {
        await expect(page.getByTestId(id).locator("li").first()).toContainText("$");
      }
      await expect(page.getByTestId("top-holders").locator("tbody tr").first()).toContainText("$");
      expect(await page.getByTestId("tips").locator("li").count()).toBeGreaterThanOrEqual(2);
      await expect(page.getByTestId("finder-line")).toContainText(c.finder);
      // Round 2: the "other" holders' share is said plainly (sample and live both have some).
      await expect(page.getByTestId("other-note")).toContainText("$");
      await expect(page.getByTestId("file-dates")).toContainText("2026");
      await expect(page.getByTestId("insights-safety")).toContainText(c.safety);
      await expect(page.getByTestId("learning-line")).toContainText(c.learning);
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(sideways).toBeLessThanOrEqual(0);
      const axe = await new AxeBuilder({ page }).analyze();
      const bad = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/${c.lang}-insights-${width}.png`, fullPage: true });
    });
  }
}

test("home page and top nav link to /insights", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");
  await expect(page.getByTestId("insights-link")).toHaveAttribute("href", "/insights");
  // Under 1024px the capsule nav sits behind its Menu button (ui2 050).
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Where money gets lost" }).click();
  await expect(page).toHaveURL(/\/insights$/);
  await page.goto("/es");
  await expect(page.getByTestId("insights-link")).toHaveAttribute("href", "/es/insights");
});
