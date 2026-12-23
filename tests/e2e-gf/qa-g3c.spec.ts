// Bugs found in the QA-G3c gate (Dec 23, 2026), so they stay fixed.
import { expect, test } from "@playwright/test";

test("a pinned scene still starts at the right place after search results make the page longer", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const how = page.locator("[data-how]");
  await expect(how).toHaveClass(/is-pinned/, { timeout: 15_000 });
  await page.getByRole("searchbox").first().fill("somis");
  await expect(page.getByTestId("action-card")).toBeVisible();
  // The scene is measured again shortly after the page grows; then scrolling to just before it must not pin it yet.
  await page.waitForTimeout(1200);
  const spacerTop = await how.evaluate((el) => (el.closest(".pin-spacer") ?? el).getBoundingClientRect().top + window.scrollY);
  const topAt = async (y: number) => {
    await page.evaluate((to) => window.scrollTo({ top: to, behavior: "instant" }), y);
    await page.waitForTimeout(400);
    return how.evaluate((el) => el.getBoundingClientRect().top);
  };
  expect(Math.abs((await topAt(spacerTop - 300)) - 300)).toBeLessThan(5);
  expect(Math.abs(await topAt(spacerTop + 200))).toBeLessThan(5);
});

test("if the browser drops the 3D drawing, the still check comes back", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const slot = page.locator(".fx-check");
  test.skip(!(await page.evaluate(() => Boolean(document.createElement("canvas").getContext("webgl2")))), "no WebGL here");
  await expect(slot).toHaveAttribute("data-live", "true", { timeout: 20_000 });
  await slot.locator("canvas").evaluate((c) => (c as HTMLCanvasElement).getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext());
  await expect(slot).not.toHaveAttribute("data-live", "true");
  await expect(slot.locator(".fx-check-still")).toBeVisible();
});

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
