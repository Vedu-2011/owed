import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ viewport: { width: 375, height: 800 } });

async function noSeriousAxe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
}

for (const [lang, base, decline, idLine] of [
  ["en", "/check", "No thank you", "State property ID"],
  ["es", "/es/check", "No, gracias", "número de propiedad"],
] as const) {
  test.describe(`reply writer (${lang})`, () => {
    test("fair offer: a reply with a toggle for the property-ID line, no network call", async ({ page }) => {
      await page.goto(`${base}?go=1&amount=1000&fee=8&unit=pct`);
      const text = page.getByTestId("reply-text");
      await expect(text).toContainText(decline);
      await expect(text).toContainText(idLine);
      const calls: string[] = [];
      page.on("request", (r) => calls.push(r.url()));
      await page.getByTestId("reply-ask-id").uncheck();
      await expect(text).not.toContainText(idLine);
      expect(calls.filter((u) => !u.includes("_rsc=") && !u.includes("/_next/"))).toEqual([]);
    });

    test("over-cap offer names the 10% law", async ({ page }) => {
      await page.goto(`${base}?go=1&amount=1000&fee=25&unit=pct`);
      await expect(page.getByTestId("reply-writer")).toHaveAttribute("data-kind", "overCap");
      await expect(page.getByTestId("reply-text")).toContainText("§1582");
    });

    test("scam offer says do not reply and shows no letter", async ({ page }) => {
      await page.goto(`${base}?go=1&amount=1000&fee=5&unit=pct&upfront=1`);
      await expect(page.getByTestId("reply-scam")).toBeVisible();
      await expect(page.getByTestId("reply-text")).toHaveCount(0);
    });

    test("copy button copies the reply; fits a phone; axe clean", async ({ page, context }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.goto(`${base}?go=1&amount=1000&fee=8&unit=pct`);
      await page.getByTestId("reply-copy").click();
      const clip = await page.evaluate(() => navigator.clipboard.readText());
      expect(clip).toContain(decline);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      await noSeriousAxe(page);
    });

    test("print view shows only the reply", async ({ page }) => {
      await page.goto(`${base}?go=1&amount=1000&fee=8&unit=pct`);
      await page.emulateMedia({ media: "print" });
      await expect(page.getByTestId("reply-copy")).toBeHidden();
      await expect(page.getByTestId("check-form")).toBeHidden();
      await expect(page.getByTestId("reply-text")).toBeVisible();
    });
  });
}
