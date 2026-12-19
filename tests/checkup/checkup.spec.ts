// Playwright for /checkup (gf3). Run: BASE_URL=http://localhost:<port> npx playwright test -c tests/check tests/checkup
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ viewport: { width: 375, height: 800 } });

async function noSeriousAxe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
}
const IDS = ["address", "checks", "handoff", "search", "closed", "refunds", "fee"];

for (const [lang, path, waiting, allGood, safety] of [
  ["en", "/checkup", "Answer the questions above", "every answer was yes", "Never pay anyone to claim"],
  ["es", "/es/checkup", "Responda las preguntas", "todas las respuestas fueron sí", "Nunca le pague a nadie"],
] as const) {
  test.describe(`check-up (${lang})`, () => {
    test("starts empty, shows the safety line and no network calls on answer", async ({ page }) => {
      await page.goto(path);
      await expect(page.getByTestId("checkup-waiting")).toContainText(waiting);
      await expect(page.getByTestId("checkup-safety")).toContainText(safety);
      const calls: string[] = [];
      page.on("request", (r) => calls.push(r.url()));
      await page.getByTestId("q-checks-no").check();
      await expect(page.getByTestId("tip-checks")).toBeVisible();
      expect(calls.filter((u) => !u.includes("_rsc=") && !u.includes("/_next/"))).toEqual([]);
    });

    test("no and not-sure make tips with a data line; yes makes none", async ({ page }) => {
      await page.goto(path);
      await page.getByTestId("q-checks-no").check();
      await page.getByTestId("q-search-unsure").check();
      await page.getByTestId("q-address-yes").check();
      await expect(page.getByTestId("checkup-tips").locator("li")).toHaveCount(2);
      await expect(page.getByTestId("tip-checks-data")).toContainText("2026");
      await expect(page.getByTestId("tip-search-source")).toContainText("no time limit");
      await expect(page.getByTestId("tip-address")).toHaveCount(0);
    });

    test("all yes shows the good message; clear starts over", async ({ page }) => {
      await page.goto(path);
      for (const id of IDS) await page.getByTestId(`q-${id}-yes`).check();
      await expect(page.getByTestId("checkup-allgood")).toContainText(allGood);
      await page.getByTestId("checkup-clear").click();
      await expect(page.getByTestId("checkup-waiting")).toBeVisible();
    });

    test("links to search and the offer checker; fits a phone; axe clean", async ({ page }) => {
      await page.goto(path);
      for (const id of IDS) await page.getByTestId(`q-${id}-no`).check();
      await expect(page.getByTestId("checkup-tips").locator("li")).toHaveCount(IDS.length);
      const prefix = lang === "es" ? "/es" : "";
      await expect(page.getByTestId("checkup-link-check")).toHaveAttribute("href", `${prefix}/check`);
      await expect(page.getByTestId("checkup-link-search")).toHaveAttribute("href", prefix || "/");
      await expect(page.getByTestId("checkup-link-state")).toHaveAttribute("href", "https://claimit.ca.gov/");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      await noSeriousAxe(page);
    });

    test("print view hides the form and shows the list", async ({ page }) => {
      await page.goto(path);
      await page.getByTestId("q-fee-no").check();
      await page.emulateMedia({ media: "print" });
      await expect(page.getByTestId("checkup-form")).toBeHidden();
      await expect(page.getByTestId("tip-fee")).toBeVisible();
      await expect(page.getByTestId("checkup-result")).toContainText(safety);
    });
  });
}
