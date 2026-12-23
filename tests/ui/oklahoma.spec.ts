// /ok (Oklahoma): banner, totals, search, county table, group page with Oklahoma's claim link and no claim-state wording;
// home "Also: Oklahoma" link (EN + ES), home check button, /method "two files" from pipeline.json, /insights date.
//   OWED_DATA=live BASE_URL=http://localhost:<port> npx playwright test oklahoma
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OK = path.join(process.cwd(), "public-data", "live", "ok");
const index = JSON.parse(fs.readFileSync(path.join(OK, "index.json"), "utf8"));
const biggest = [...index.orgs].sort((a: { totalConfirmed: number }, b: { totalConfirmed: number }) => b.totalConfirmed - a.totalConfirmed)[0];
const SHOT_DIR = process.env.SHOT_DIR;

async function clean(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
}

for (const width of [375, 1440]) {
  test(`/ok @${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    expect((await page.goto("/ok"))?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Oklahoma");
    const total = index.totals.confirmed.dollars.toLocaleString("en-US", { minimumFractionDigits: 2 });
    await expect(page.getByTestId("ok-total")).toContainText("$" + total);
    const banner = page.getByTestId("ok-banner");
    await expect(banner).toContainText("October 29, 2026");
    await expect(banner).toContainText("99 right, 0 wrong out of 100");
    await expect(banner).toContainText("not a person");
    await expect(page.getByRole("link", { name: /Oklahoma's official site/ }).first()).toHaveAttribute("href", "https://yourmoney.ok.gov/");
    await page.goto("/ok?q=" + encodeURIComponent(biggest.name.split(" ")[0]));
    expect(await page.getByTestId("ok-list").locator("li").count()).toBeGreaterThan(0);
    await page.goto("/ok?q=zzzzqqqq");
    await expect(page.getByTestId("ok-none")).toBeVisible();
    await page.goto("/ok");
    for (const t of await page.locator("table").all()) await expect(t.locator("caption")).toHaveCount(1);
    await clean(page);
    if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/ok-${width}.png`, fullPage: true });
  });

  test(`/ok/org/<id> @${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    expect((await page.goto("/ok/org/" + biggest.ein))?.status()).toBe(200);
    await expect(page.getByTestId("ok-note")).toContainText("Oklahoma's file, dated October 29, 2026");
    await expect(page.getByRole("link", { name: /Claim on Oklahoma's site/ })).toHaveAttribute("href", "https://yourmoney.ok.gov/");
    await expect(page.getByTestId("property-card").first()).toBeVisible();
    await expect(page.locator("main")).not.toContainText(/already started a claim|already been paid out/);
    await expect(page.locator("main")).not.toContainText("claimit.ca.gov");
    await expect(page.getByTestId("sticky-claim")).toHaveCount(0);
    await clean(page);
    if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/ok-org-${width}.png`, fullPage: true });
    await page.goto("/ok/org/not-a-real-id");
    await expect(page.getByTestId("ok-note")).toHaveCount(0);
    await expect(page.getByTestId("property-card")).toHaveCount(0);
  });
}

test("home: check button and Also: Oklahoma (EN + ES); Oklahoma is not in the California number", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");
  await expect(page.getByTestId("hero-check-button")).toHaveAttribute("href", "/check");
  await expect(page.getByTestId("ok-link")).toHaveText("Also: Oklahoma");
  await expect(page.getByTestId("headline")).not.toContainText("387,614");
  await page.goto("/es");
  await expect(page.getByTestId("hero-check-button")).toHaveAttribute("href", "/es/check");
  await expect(page.getByTestId("ok-link")).toHaveText("También: Oklahoma");
  await clean(page);
});

test("home scale line says it is not a recovery rate", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("scale-sentence")).toContainText("not a recovery rate");
});

test("/method two files come from pipeline.json; /insights date and no empty row", async ({ page }) => {
  const p = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public-data", "live", "pipeline.json"), "utf8"));
  await page.goto("/method");
  const files = page.locator("section[aria-labelledby=files]");
  await expect(files).toContainText(p.stateRows.toLocaleString("en-US"));
  await expect(files).toContainText(p.irsGroups.toLocaleString("en-US"));
  await expect(page.locator("main")).toContainText(p.tests.passed.toLocaleString("en-US") + " tests pass");
  await page.goto("/insights");
  await expect(page.getByTestId("holder-bars")).not.toContainText("Payroll and vendors");
  const ins = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public-data", "live", "insights.json"), "utf8"));
  const countedOn = new Date(ins.generatedAt).toLocaleDateString("en-US", {
    timeZone: "America/Los_Angeles", year: "numeric", month: "long", day: "numeric",
  });
  await expect(page.getByTestId("file-dates")).toContainText(`Counted by code on ${countedOn}`);
});
