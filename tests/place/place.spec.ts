// /places and /place/[slug] in a real browser: axe, keyboard, table twin of the map, screenshots. Data is made up.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const SHOT_DIR = process.env.SHOT_DIR;

for (const width of [375, 1440]) {
  test(`/places @${width}: axe, map + table, safety line`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/places");
    await expect(page.getByTestId("county-map")).toBeVisible();
    await expect(page.getByRole("table", { name: "Confirmed matches by county" })).toBeVisible();
    await expect(page.getByText("Never pay anyone to claim").first()).toBeVisible();
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
    if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/places-${width}.png`, fullPage: true });
  });

  test(`/place/<county> @${width}: axe, total shown`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/place/los-angeles-county");
    await expect(page.getByTestId("place-total")).toContainText("$");
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
    if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/place-${width}.png`, fullPage: true });
  });
}

test("table rows are reachable by keyboard and open a place", async ({ page }) => {
  await page.goto("/places");
  const first = page.getByRole("table", { name: "Confirmed matches by county" }).getByRole("link").first();
  // The first row is whichever county has the most money in the data being served (sample or live), so read it, don't assume it.
  const href = await first.getAttribute("href");
  const name = (await first.innerText()).trim();
  expect(href).toMatch(/^\/place\/[a-z0-9-]+$/);
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.getByRole("heading", { level: 1 })).toContainText(name.replace(/\s+\$.*$/, "").slice(0, 12));
});

test("a place that does not exist is a friendly 404", async ({ page }) => {
  await page.goto("/place/not-a-real-place");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("We couldn\u2019t find that page");
});
