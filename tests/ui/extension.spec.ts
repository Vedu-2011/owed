// /extension and /es/extension: the page, the download, the links to it, axe at 375 and 1440.
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const [path, lang, h1] of [["/extension", "en", "Owed for Chrome"], ["/es/extension", "es", "Owed para Chrome"]] as const) {
  for (const width of [375, 1440]) {
    test(`${path} renders, has no serious axe problem, and its own content does not overflow @${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(h1);
      await expect(page.getByTestId("safety-line")).toBeVisible();
      await expect(page.locator("img[alt]")).toHaveCount(2);
      await expect(page.getByTestId("extension-data-line")).toContainText("2026");
      const r = await new AxeBuilder({ page }).analyze();
      expect(r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      expect(await page.evaluate(() => (document.getElementById("main")?.scrollWidth ?? 0) <= (document.getElementById("main")?.clientWidth ?? 0))).toBe(true);
      expect(await page.evaluate(() => document.documentElement.lang)).toBe(lang);
    });
  }
}

test("the zip downloads and the shots load", async ({ request }) => {
  const zip = await request.get("/owed-extension.zip");
  expect(zip.status()).toBe(200);
  expect((await zip.body()).subarray(0, 2).toString()).toBe("PK");
  for (const f of ["/extension/ext-1.webp", "/extension/ext-2.webp"]) expect((await request.get(f)).status()).toBe(200);
});

test("the footer and a group page link to the extension page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("footer-extension")).toHaveAttribute("href", "/extension");
  await page.goto("/es");
  await expect(page.getByTestId("footer-extension")).toHaveAttribute("href", "/es/extension");
  await page.goto("/org/237118361");
  await expect(page.getByTestId("savings-ext-link")).toHaveAttribute("href", "/extension");
});
