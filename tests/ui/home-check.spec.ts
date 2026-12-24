// The first screen's picture shows one typical find (not the biggest outlier). Its name, town and amount come from the
// live file, and one click on the button opens that group's real result.
import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const file = path.join(process.cwd(), "public-data", "live", "orgs", "770039617.json");
const live = process.env.OWED_DATA === "live" && existsSync(file);

test("home check: 'A typical find' with the group's name, town and amount from its file", async ({ page }) => {
  test.skip(!live, "needs a build made with OWED_DATA=live");
  const org = JSON.parse(readFileSync(file, "utf8"));
  const dollars = org.totalConfirmed.toLocaleString("en-US", { style: "currency", currency: "USD" });
  await page.goto("/");
  const picture = page.getByTestId("hero-sample");
  await expect(picture).toContainText("A typical find");
  await expect(picture).toContainText(dollars);
  await expect(picture).toContainText(`Held for ${org.org.name}, ${org.org.city}`);
});

for (const home of ["/", "/es"]) {
  for (const [width, height] of [[375, 812], [1440, 900]] as const) {
    test(`one click on the button shows a real result on screen (${home}, ${width})`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(home);
      const amount = (await page.getByTestId("hero-sample").innerText()).match(/\$[\d,]+\.\d\d/)?.[0] ?? "no amount";
      const button = page.getByTestId("try-sample");
      await expect(button).toBeInViewport({ ratio: 1 });
      await page.waitForLoadState("networkidle");
      await button.click();
      const card = page.getByTestId("action-card");
      await expect(card).toHaveCount(1);
      await expect(card).toContainText(amount);
      await expect(card).toBeInViewport({ ratio: 0.3 });
      expect(new URL(page.url()).pathname).toBe(home);
    });
  }
}

test("a second click after a failed load tries again, and a repeat click moves focus back to the result", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.route("**/api/action**", (r) => r.abort());
  await page.getByTestId("try-sample").click();
  await expect(page.getByTestId("action-failed")).toBeVisible();
  await page.unroute("**/api/action**");
  for (let i = 0; i < 2; i++) {
    await page.getByTestId("try-sample").click();
    await expect(page.getByTestId("action-card")).toBeVisible();
    await expect(page.getByTestId("action-title")).toBeFocused();
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("a search never shows the sample group as its answer, and the menu does not cover the headline", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/?q=oakland");
    await expect(page.getByTestId("hero-sample").first()).toBeHidden();
    await page.goto("/");
    await expect(page.getByTestId("hero-sample").first()).toBeVisible();
    const menu = await page.locator(".cap").boundingBox();
    const headline = await page.getByTestId("headline").boundingBox();
    expect(headline!.y).toBeGreaterThanOrEqual(menu!.y + menu!.height);
  });
  test("the same button opens that group's proof page", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("try-sample").click();
    await expect(page).toHaveURL(/\/org\/\d{9}$/);
    await expect(page.locator("h1")).toBeVisible();
  });
});

test("nothing on the home page moves, blurs or takes over the scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const found = await page.evaluate(() => ({
    running: document.getAnimations().filter((a) => a.playState === "running").length,
    drawings: document.querySelectorAll("canvas, video, .pin-spacer").length,
    blurred: [...document.querySelectorAll("body *")].filter((el) => {
      const s = getComputedStyle(el);
      return s.backdropFilter !== "none" || s.filter.includes("blur");
    }).length,
  }));
  expect(found).toEqual({ running: 0, drawings: 0, blurred: 0 });
  await page.evaluate(() => window.scrollTo({ top: 2000, behavior: "instant" }));
  expect(await page.evaluate(() => window.scrollY)).toBe(2000);
});
