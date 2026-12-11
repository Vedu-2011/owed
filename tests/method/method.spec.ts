// /claim, /method and their Spanish pages in a real browser: axe, no sideways scroll, one main, footer safety line, 44px links.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const SHOT_DIR = process.env.SHOT_DIR;
const PAGES = [
  { path: "/claim", lang: "en", h1: /get your group's money back/ },
  { path: "/method", lang: "en", h1: /How Owed works/ },
  { path: "/es/claim", lang: "es", h1: /recuperar el dinero/ },
  { path: "/es/method", lang: "es", h1: /Cómo funciona Owed/ },
];

for (const p of PAGES) {
  for (const width of [375, 1440]) {
    test(`${p.path} @${width}: axe 0 serious, one main, footer line, no sideways scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(p.path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.h1);
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.getByRole("contentinfo").getByTestId("safety-line")).toBeVisible();
      await expect(page.locator(`[lang="${p.lang}"]`).first()).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      const axe = await new AxeBuilder({ page }).analyze();
      expect(axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll("main a")].filter((a) => a.getBoundingClientRect().height < 44).map((a) => a.textContent),
      );
      expect(small).toEqual([]);
      if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/${p.path.slice(1).replace("/", "-")}-${width}.png`, fullPage: true });
    });
  }
}

test("/method keyboard: Tab reaches the How link", async ({ page }) => {
  await page.goto("/method");
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    if (await page.evaluate(() => document.activeElement?.getAttribute("href") === "/how")) return;
  }
  throw new Error("How link not reachable by keyboard");
});
