// Global FinTech round 2 front door: home + /es money-safety line and band, "Treasurer: start here",
// group page SavingsLine, nav link to /check. No sideways scroll at 375, axe 0 serious/critical.
//   BASE_URL=http://localhost:<port> SHOT_DIR=docs/screenshots/gf-front-door npx playwright test tests/ui/front-door.spec.ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const SHOT_DIR = process.env.SHOT_DIR;
const HOME = [
  { path: "/", lang: "en", hero: "Claiming is free. A paid finder can take up to 10%.", body: /up to \$[\d,]+ in fees \(a ceiling, not savings/,
    check: "/check", insights: "/insights", start: "Treasurer: start here", never: "never asks for your login", learning: "For learning and checking only." },
  { path: "/es", lang: "es", hero: "Reclamar es gratis.", body: /podría llegar a \$[\d,]+ en comisiones \(un tope, no un ahorro/,
    check: "/es/check", insights: "/es/insights", start: "Tesorero: empiece aquí", never: "nunca le pide su contraseña", learning: "Solo para aprender y revisar." },
];

async function noSidewaysAndAxe(page: Page) {
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(sideways).toBeLessThanOrEqual(0);
  const axe = await new AxeBuilder({ page }).analyze();
  const bad = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
}

for (const c of HOME) {
  for (const width of [375, 1440]) {
    test(`home ${c.path} front door @${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const res = await page.goto(c.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", c.lang);
      await expect(page.getByTestId("hero-safety")).toContainText(c.hero);
      await expect(page.getByTestId("hero-safety").locator("a")).toHaveAttribute("href", c.check);
      await expect(page.getByTestId("safety-body")).toContainText(c.body);
      await expect(page.getByTestId("door-check")).toHaveAttribute("href", c.check);
      await expect(page.getByTestId("door-insights")).toHaveAttribute("href", c.insights);
      await expect(page.getByTestId("door-start")).toHaveAttribute("href", "#start-here");
      await expect(page.getByTestId("safety-band")).toContainText(c.learning);
      await expect(page.getByTestId("start-here")).toContainText(c.start);
      await expect(page.getByTestId("start-here")).toContainText("claimit.ca.gov");
      await expect(page.getByTestId("start-here")).toContainText(c.never);
      await noSidewaysAndAxe(page);
      if (SHOT_DIR) {
        await page.screenshot({ path: `${SHOT_DIR}/${c.lang}-home-top-${width}.png` });
        await page.getByTestId("safety-band").screenshot({ path: `${SHOT_DIR}/${c.lang}-safety-band-${width}.png` });
        await page.getByTestId("start-here").screenshot({ path: `${SHOT_DIR}/${c.lang}-start-here-${width}.png` });
      }
    });
  }
}

test("nav links to /check, and the Spanish switch on /check goes to /es/check", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Is this offer fair?" }).click();
  await expect(page).toHaveURL(/\/check$/);
  await page.getByRole("link", { name: "Español" }).first().click();
  await expect(page).toHaveURL(/\/es\/check$/);
});

for (const lang of ["en", "es"] as const) {
  for (const width of [375, 1440]) {
    test(`group page shows SavingsLine (${lang}) @${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(lang === "en" ? "/" : "/es");
      // The first "biggest" group always has Confirmed money.
      const href = await page.locator('a[href*="/org/"]').first().getAttribute("href");
      expect(href).toBeTruthy();
      await page.goto(href!);
      const line = page.getByTestId("savings-line");
      await expect(line).toBeVisible();
      const ein = href!.split("/org/")[1];
      const pre = lang === "es" ? "/es" : "";
      // The line holds two links on purpose (commit 8298c28): the checker, then the claim kit.
      await expect(line.locator("a")).toHaveCount(2);
      await expect(line.locator("a").first()).toHaveAttribute("href", new RegExp(`^${pre}/check\\?amount=[\\d.]+&org=${ein}$`));
      await expect(line.getByTestId("savings-kit-link")).toHaveAttribute("href", `${pre}/check/packet?org=${ein}`);
      await expect(page.getByTestId("packet-link")).toHaveAttribute("href", `${pre}/check/packet?org=${ein}`);
      await noSidewaysAndAxe(page);
      if (SHOT_DIR) await page.getByTestId("org-totals").locator("..").screenshot({ path: `${SHOT_DIR}/${lang}-org-savings-${width}.png` });
    });
  }
}

// Every page this round touched: the site-wide learning line in the footer, no sideways scroll, axe clean.
const MONEY_PAGES = [
  { path: "/places", learning: "For learning and checking only." },
  { path: "/method", learning: "For learning and checking only." },
  { path: "/es/method", learning: "Solo para aprender y revisar." },
  { path: "/check", learning: "For learning and checking only." },
  { path: "/es/check", learning: "Solo para aprender y revisar." },
  { path: "/insights", learning: "For learning and checking only." },
  { path: "/es/insights", learning: "Solo para aprender y revisar." },
];
for (const c of MONEY_PAGES) {
  for (const width of [375, 1440]) {
    test(`${c.path} learning footer + axe @${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const res = await page.goto(c.path);
      expect(res?.status()).toBe(200);
      await expect(page.getByTestId("learning-footer")).toContainText(c.learning);
      if (c.path === "/places") await expect(page.getByTestId("places-no-county")).toContainText("Why this is less than the home page total");
      await noSidewaysAndAxe(page);
    });
  }
}
