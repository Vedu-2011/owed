// Smoke + accessibility + screenshots for the day-1 pages. Run with a server up:
//   BASE_URL=http://localhost:3000 npx playwright test
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { activeExamples } from "./active-data";

const EX = activeExamples();
const esc = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SAFETY = "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.";
type PageSpec = { name: string; path: string; es?: boolean };
const PAGES: PageSpec[] = [
  { name: "home", path: "/" },
  { name: "search", path: `/?q=${encodeURIComponent(EX.confirmed.name)}` },
  { name: "org-confirmed", path: `/org/${EX.confirmed.ein}` },
  { name: "org-likely", path: `/org/${EX.likely.ein}` },
  ...(EX.cantTell ? [{ name: "org-cant-tell", path: `/org/${EX.cantTell.ein}` }] : []),
  { name: "not-found", path: "/org/NOPE-1" },
  { name: "claim", path: "/claim" },
  { name: "how", path: "/how" },
  { name: "method", path: "/method" },
  { name: "places", path: "/places" },
  { name: "es-home", path: "/es", es: true },
  { name: "es-search", path: `/es?q=${encodeURIComponent(EX.confirmed.name)}`, es: true },
  { name: "es-org", path: `/es/org/${EX.confirmed.ein}`, es: true },
  { name: "es-claim", path: "/es/claim", es: true },
  { name: "es-method", path: "/es/method", es: true },
];
const WIDTHS = [375, 1440];
const SHOT_DIR = process.env.SHOT_DIR;

for (const pg of PAGES) {
  for (const width of WIDTHS) {
    test(`${pg.name} @${width}: footer line, no serious axe issues`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(pg.path);
      await expect(page.getByRole("contentinfo").getByTestId("safety-line")).toHaveText(SAFETY);
      if (pg.es) await expect(page.getByTestId("safety-line-es")).toContainText("Nunca le pague");
      const axe = await new AxeBuilder({ page }).analyze();
      const bad = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/${pg.name}-${width}.png`, fullPage: true });
    });
  }
}

test("home headline is built by code and search finds a group", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("headline")).toHaveText(/^\$[\d,]+ found for \d+ charities and PTAs$/);
  await page.getByRole("searchbox").fill(EX.confirmed.name);
  await page.getByRole("button", { name: "Search" }).click();
  await page.locator(`a[href="/org/${EX.confirmed.ein}"]`).first().click();
  await expect(page).toHaveURL(new RegExp(`/org/${esc(EX.confirmed.ein)}$`));
  await expect(page.getByText(/property ID/).first()).toBeVisible();
  await page.getByRole("link", { name: "See the 3 steps to claim" }).click();
  await expect(page).toHaveURL(/\/claim$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("home says what the headline counts, in English and Spanish", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("strong matches we checked by name and town")).toBeVisible();
  await expect(page.getByTestId("biggest-line")).toHaveText(/^The biggest single group holds \$[\d,]+ of this \([\d.]+%\)\.$/);
  await page.goto("/es");
  await expect(page.getByText("coincidencias seguras que revisamos por nombre y ciudad")).toBeVisible();
  await expect(page.getByTestId("biggest-line")).toContainText("El grupo más grande tiene");
});

test("PTA short form finds the spelled-out group", async ({ page }) => {
  test.skip(EX.ptaShortForm === null, "no group in this data set spells out Parent Teacher Association");
  const pta = EX.ptaShortForm!;
  await page.goto(`/?q=${encodeURIComponent(pta.shortQuery)}`);
  await expect(page.locator(`a[href="/org/${pta.ein}"]`).first()).toBeVisible();
});

test("keyboard only: home → search → group → claim, focus is visible", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox").focus();
  await page.keyboard.type(EX.confirmed.name);
  await page.keyboard.press("Enter");
  await expect(page.locator(`a[href="/org/${EX.confirmed.ein}"]`).first()).toBeVisible();
  const outline = async () => page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const cs = getComputedStyle(el);
    return { w: parseFloat(cs.outlineWidth), style: cs.outlineStyle, tag: el.tagName };
  });
  // Tab until the group link has focus (max 15 presses), then it must show an outline.
  let reached = false;
  for (let i = 0; i < 15 && !reached; i++) {
    await page.keyboard.press("Tab");
    reached = await page.evaluate((href) => document.activeElement?.tagName === "A" && document.activeElement.getAttribute("href") === href, `/org/${EX.confirmed.ein}`);
  }
  expect(reached).toBe(true);
  const o = await outline();
  expect(o.style).not.toBe("none");
  expect(o.w).toBeGreaterThanOrEqual(2);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`/org/${esc(EX.confirmed.ein)}$`));
  const claim = page.getByRole("link", { name: "See the 3 steps to claim" });
  await claim.focus();
  expect((await outline()).style).not.toBe("none");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/claim$/);
});

test("Spanish path: home → search → group → claim stays in Spanish", async ({ page }) => {
  await page.goto("/es");
  await expect(page.locator("main [lang=es]").first()).toBeVisible();
  await page.getByRole("searchbox").fill(EX.confirmed.name);
  await page.getByRole("button", { name: "Buscar" }).click();
  await page.locator(`a[href="/es/org/${EX.confirmed.ein}"]`).first().click();
  await expect(page).toHaveURL(new RegExp(`/es/org/${esc(EX.confirmed.ein)}$`));
  await page.getByRole("link", { name: "Vea los 3 pasos para reclamar" }).click();
  await expect(page).toHaveURL(/\/es\/claim$/);
});

for (const path of ["/", `/org/${EX.confirmed.ein}`, "/claim", "/es"]) {
  test(`200% zoom (640px wide, no side scroll): ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 800 }); // 1280 css px at 200%
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  });
}
