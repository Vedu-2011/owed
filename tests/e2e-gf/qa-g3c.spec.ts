// Bugs found in the QA-G3c gate (Dec 23, 2026), so they stay fixed.
import { expect, test } from "@playwright/test";

// Two older tests here covered the pinned scene and the 3D check. Both features were taken out on Dec 24, 2026;
// tests/ui/home-check.spec.ts now checks that nothing on the home page moves.

test("the phone menu stays closed after the name link and Back", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/check");
  const menu = page.locator(".cap-menu");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.locator(".cap-name").click();
  await expect(page).toHaveURL(/\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/check$/);
  await expect(menu).toHaveAttribute("aria-expanded", "false");
});

test("tapping the search box before the page is ready keeps the cursor there, so the next letters are not lost", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  await page.goto("/", { waitUntil: "commit" });
  const box = page.getByRole("searchbox").first();
  await box.focus();
  await page.waitForLoadState("networkidle");
  await expect(box).toBeFocused();
  await page.keyboard.type("somis");
  await expect(box).toHaveValue("somis");
});

for (const [prefix, words] of [["", "no dollar amount (Confirmed)"], ["/es", "sin una cantidad en dólares (Confirmado)"]] as const) {
  test(`a Confirmed record with no dollar amount is not called "no match" (${prefix || "/"})`, async ({ page }) => {
    await page.goto(`${prefix}/org/952880787`);
    await expect(page.getByTestId("org-no-cash")).toContainText(words);
  });
}
