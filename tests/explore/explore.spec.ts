// /explore + /es/explore on the live files: every view, sortable table, bar chart, CSV, no-JS default view, axe 0 serious/critical.
//   BASE_URL=http://localhost:3032 npx playwright test -c tests/explore/playwright.config.ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const VIEWS = ["size", "age", "field", "county", "type", "holder"] as const;
const LANGS = [
  { base: "/explore", lang: "en", h1: "Explore the numbers", csv: "Download this table as CSV", safety: "Owed is not the State.", learning: "For learning and checking only." },
  { base: "/es/explore", lang: "es", h1: "Explore los números", csv: "Descargar esta tabla como CSV", safety: "Owed no es el Estado.", learning: "Solo para aprender y revisar." },
] as const;

for (const L of LANGS) {
  for (const view of VIEWS) {
    for (const width of [375, 1440]) {
      test(`${L.base}?view=${view} @${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        const res = await page.goto(`${L.base}?view=${view}`);
        expect(res?.status()).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("lang", L.lang);
        await expect(page.getByRole("heading", { level: 1 })).toContainText(L.h1);
        await expect(page.getByTestId("explore-view")).toHaveAttribute("data-view", view);
        expect(await page.getByTestId("explore-table").locator("tbody tr").count()).toBeGreaterThan(0);
        await expect(page.getByTestId("explore-chart")).toBeVisible();
        await expect(page.getByTestId("csv-link")).toContainText(L.csv);
        await expect(page.getByTestId("explore-safety")).toContainText(L.safety);
        await expect(page.getByTestId("learning-line")).toContainText(L.learning);
        expect(await page.getByTestId("explore-table").locator("caption").count()).toBe(1);
        expect(await page.getByTestId("explore-table").locator("th[scope=col]").count()).toBeGreaterThan(2);
        const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(sideways).toBeLessThanOrEqual(0);
        const axe = await new AxeBuilder({ page }).analyze();
        const bad = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      });
    }
  }
}

test("the default view works with JavaScript turned off (table, chart, picker and CSV link are in the first HTML)", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("/explore");
  expect(await page.getByTestId("explore-table").locator("tbody tr").count()).toBeGreaterThan(5);
  await expect(page.getByTestId("explore-chart")).toBeVisible();
  await expect(page.getByTestId("csv-link")).toHaveAttribute("href", /\/explore\/csv\?view=size/);
  // Switching view and sorting are plain links.
  await page.getByTestId("view-picker").getByRole("link", { name: "County" }).click();
  await expect(page.getByTestId("explore-view")).toHaveAttribute("data-view", "county");
  await page.getByRole("link", { name: /Sort by Confirmed dollars/ }).click();
  await expect(page.getByRole("columnheader", { name: /Confirmed dollars/ })).toHaveAttribute("aria-sort", "ascending");
  await ctx.close();
});

test("clicking a column title sorts the table and flips the order on the second click", async ({ page }) => {
  await page.goto("/explore?view=field");
  const firstCell = () => page.getByTestId("explore-table").locator("tbody tr").first().locator("th").innerText();
  const dollarsHeader = page.getByRole("columnheader", { name: /Confirmed dollars/ });
  await expect(dollarsHeader).toHaveAttribute("aria-sort", "descending");
  const biggest = await firstCell();
  await dollarsHeader.getByRole("link").click();
  await expect(page.getByRole("columnheader", { name: /Confirmed dollars/ })).toHaveAttribute("aria-sort", "ascending");
  expect(await firstCell()).not.toBe(biggest);
  await page.getByRole("columnheader", { name: /Sort by Field/ }).getByRole("link").click();
  await expect(page.getByRole("columnheader", { name: /Sort by Field/ })).toHaveAttribute("aria-sort", "ascending");
});

test("size view shows ranges, holder view says when one payment is most of a row", async ({ page }) => {
  await page.goto("/explore?view=size");
  await expect(page.getByTestId("explore-table").locator("tbody tr").first()).toContainText("(");
  await expect(page.getByTestId("explore-table").locator("tbody tr").first()).toContainText("to");
  await page.goto("/explore?view=holder");
  await expect(page.getByTestId("explore-table")).toContainText("One payment of $");
  await expect(page.getByTestId("explore-table")).toContainText("Hidden: fewer than 5 groups");
});

test("the CSV download matches the page's view and order, and a bad view is not a crash", async ({ page, request }) => {
  await page.goto("/explore?view=age&sort=dollars&dir=desc");
  const href = await page.getByTestId("csv-link").getAttribute("href");
  expect(href).toBe("/explore/csv?view=age&sort=dollars&dir=desc");
  const res = await request.get(href!);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("text/csv");
  expect(res.headers()["content-disposition"]).toContain("owed-explore-age.csv");
  const lines = (await res.text()).replace(/^\uFEFF/, "").trim().split("\r\n");
  expect(lines[0]).toContain("organizations_with_confirmed_money");
  const dollars = lines.slice(1).map((l) => Number(l.split(",").at(-6)));
  expect(dollars).toEqual([...dollars].sort((a, b) => b - a));
  const odd = await page.goto("/explore?view=%3Cscript%3E&sort=__proto__");
  expect(odd?.status()).toBe(200);
  await expect(page.getByTestId("explore-view")).toHaveAttribute("data-view", "size");
});

test("Spanish page downloads Spanish labels", async ({ request }) => {
  const res = await request.get("/es/explore/csv?view=holder");
  expect(res.status()).toBe(200);
  const text = await res.text();
  expect(text).toContain("Bancos");
  expect(text).not.toContain(",Banks,");
});
