// Keyboard-only journey: search -> group page -> SavingsLine -> /check?org -> packet. EN + ES, 375 + 1440.
import { expect, test } from "@playwright/test";
import { basics, EIN, focusIsVisible, groupName } from "../a11y/helpers";

const LANGS = [
  { lang: "en", prefix: "", check: "/check", packet: "/check/packet" },
  { lang: "es", prefix: "/es", check: "/es/check", packet: "/es/check/packet" },
] as const;

for (const L of LANGS) {
  for (const width of [375, 1440]) {
    test(`journey ${L.lang} @${width}: keyboard from search to packet`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(L.prefix || "/");
      await expect(page.locator("html")).toHaveAttribute("lang", L.lang);
      await basics(page, width);

      // First Tab lands on the skip link.
      await page.keyboard.press("Tab");
      await expect(page.getByRole("link", { name: /skip|saltar|ir al/i }).first()).toBeFocused();
      await focusIsVisible(page);

      // Search by typing, then ArrowDown into the results and Enter.
      const box = page.getByRole("searchbox").first();
      await box.focus();
      await focusIsVisible(page);
      await box.fill(groupName());
      // The exact name opens the action card in place; Tab to its proof link and press Enter.
      await expect(page.getByTestId("action-card")).toBeVisible();
      const first = page.getByTestId("action-full-page");
      for (let i = 0; i < 20 && !(await first.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
      await expect(first).toBeFocused();
      await focusIsVisible(page);
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(new RegExp(`${L.prefix}/org/${EIN}$`));
      await basics(page, width);

      // SavingsLine link opens /check for this group.
      const link = page.getByTestId("savings-line").getByRole("link").first(); // the line has two links: checker, then claim kit
      await link.focus();
      await focusIsVisible(page);
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(new RegExp(`${L.check}\\?.*org=${EIN}`));
      await expect(page.getByTestId("org-line")).toBeVisible();
      await basics(page, width);

      // Sample offer, then the packet link.
      await page.getByTestId("sample-overCap").focus();
      await page.keyboard.press("Enter");
      await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "stop");
      await expect(page.getByTestId("verdict")).toBeVisible();
      await basics(page, width);
      const packetLink = page.getByTestId("packet-link").first();
      await packetLink.focus();
      await focusIsVisible(page);
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(new RegExp(`${L.packet}\\?org=${EIN}`));
      await expect(page.getByTestId("packet-total")).toBeVisible();
      await basics(page, width);
    });
  }
}

test.describe("/check sample offers by keyboard", () => {
  for (const L of LANGS) {
    test(`${L.lang}: each sample is a real button and shows a verdict`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 800 });
      await page.goto(L.check);
      const samples = page.locator("[data-testid^=sample-]");
      expect(await samples.count()).toBe(3);
      for (let i = 0; i < 3; i++) {
        await page.goto(L.check);
        const s = page.locator("[data-testid^=sample-]").nth(i);
        await expect(s).toHaveAccessibleName(/.+/);
        await s.focus();
        await focusIsVisible(page);
        await page.keyboard.press("Enter");
        await expect(page.getByTestId("verdict")).toBeVisible();
        await basics(page, 375);
      }
    });
  }
});
