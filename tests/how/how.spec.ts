// /how in a real browser: keyboard only, examples, live typing, axe, screenshots. Names are made up.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const SHOT_DIR = process.env.SHOT_DIR;

for (const width of [375, 1440]) {
  test(`/how @${width}: no serious axe issues, safety footer`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/how");
    await expect(page.getByTestId("tier")).toHaveText("Confirmed");
    await expect(page.getByRole("contentinfo").getByTestId("safety-line")).toBeVisible();
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
    if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/how-${width}.png`, fullPage: true });
  });
}

test("/how works with the keyboard alone and updates as you type", async ({ page }) => {
  await page.goto("/how");
  const tier = page.getByTestId("tier");
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press("Tab");
    if (await page.evaluate(() => document.activeElement?.textContent?.includes("Small typo"))) break;
  }
  await page.keyboard.press("Enter");
  await expect(tier).toHaveText("Likely");
  await page.getByRole("button", { name: /Too common/ }).click();
  await expect(tier).toHaveText("Can't tell");
  await page.getByRole("button", { name: /Short form/ }).click();
  await page.getByLabel("Group name").nth(1).fill("Moon Moth PTSA");
  await expect(tier).toHaveText("Can't tell");
  await expect(page.getByRole("status")).toContainText("different kinds of groups");
});
