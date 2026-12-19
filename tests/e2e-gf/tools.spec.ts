// Keyboard + screen-reader-style checks: /research downloads, /explore sort + CSV, /ok search. EN + ES, 375 + 1440.
import { expect, test } from "@playwright/test";
import { basics, focusIsVisible } from "../a11y/helpers";

const WIDTHS = [375, 1440];

for (const prefix of ["", "/es"]) {
  for (const width of WIDTHS) {
    test(`research ${prefix || "en"} @${width}: every download is a named link that really downloads`, async ({ page, request }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${prefix}/research`);
      await basics(page, width);
      const links = page.getByTestId("downloads").locator("a[download]");
      const n = await links.count();
      expect(n).toBeGreaterThan(2);
      for (let i = 0; i < n; i++) {
        const a = links.nth(i);
        await expect(a).toHaveAccessibleName(/\S/);
        await a.focus();
        await focusIsVisible(page);
        const href = (await a.getAttribute("href"))!;
        const res = await request.get(href);
        expect(res.status(), href).toBe(200);
        expect((await res.body()).length, href).toBeGreaterThan(50);
      }
      // A real keyboard activation starts a download.
      const [dl] = await Promise.all([page.waitForEvent("download"), (async () => { await links.first().focus(); await page.keyboard.press("Enter"); })()]);
      expect(dl.suggestedFilename()).toMatch(/\.\w+$/);
    });

    test(`explore ${prefix || "en"} @${width}: sort with the keyboard, CSV link works`, async ({ page, request }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${prefix}/explore?view=field`);
      await basics(page, width);
      const sortLinks = page.locator("th[aria-sort], th[scope=col]").locator("a");
      const first = sortLinks.first();
      await expect(first).toHaveAccessibleName(/\S/);
      await first.focus();
      await focusIsVisible(page);
      await page.keyboard.press("Enter");
      await expect(page.locator("th[aria-sort]")).toHaveCount(1);
      const before = await page.locator("th[aria-sort]").getAttribute("aria-sort");
      await page.locator("th[aria-sort]").locator("a").focus();
      await page.keyboard.press("Enter");
      expect(await page.locator("th[aria-sort]").getAttribute("aria-sort")).not.toBe(before);
      await basics(page, width);
      // The table has a caption and column headers a screen reader can read.
      expect(await page.getByTestId("explore-table").locator("caption").count()).toBe(1);
      const csv = await page.getByTestId("csv-link").getAttribute("href");
      await page.getByTestId("csv-link").focus();
      await focusIsVisible(page);
      const res = await request.get(csv!);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toContain("text/csv");
    });
  }
}

for (const width of WIDTHS) {
  test(`/ok @${width}: search by keyboard, results are named links`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/ok");
    await basics(page, width);
    const firstName = (await page.getByTestId("ok-list").locator("a").first().innerText()).split(/\s+/)[0];
    const box = page.getByRole("searchbox", { name: /group name or city/i });
    await box.focus();
    await focusIsVisible(page);
    await page.keyboard.type(firstName);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/ok\?q=/);
    const links = page.getByTestId("ok-list").locator("a");
    expect(await links.count()).toBeGreaterThan(0);
    await expect(links.first()).toHaveAccessibleName(/\S/);
    await basics(page, width);
    await page.goto("/ok?q=zzzzqqqq");
    await expect(page.getByTestId("ok-none")).toBeVisible();
    await basics(page, width);
    // a group page opens from the list by keyboard
    await page.goto("/ok");
    await page.getByTestId("ok-list").locator("a").first().focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/ok\/org\//);
    await basics(page, width);
  });
}
