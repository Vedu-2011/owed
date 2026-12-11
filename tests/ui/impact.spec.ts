// Smoke + accessibility for the impact features: the tell-this-group kit and printable notice, the share cards,
// and "Money near you" on the home page. Works on sample and live data (examples are read at run time).
//   BASE_URL=http://localhost:3000 npx playwright test tests/ui/impact.spec.ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { activeExamples } from "./active-data";

const EX = activeExamples();
const SAFETY = "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.";
const SHOT_DIR = process.env.SHOT_DIR;

async function noSeriousAxe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
}

const PAGES = [
  { name: "notice", path: `/org/${EX.confirmed.ein}/notice`, es: false },
  { name: "notice-likely", path: `/org/${EX.likely.ein}/notice`, es: false },
  { name: "es-notice", path: `/es/org/${EX.confirmed.ein}/notice`, es: true },
  { name: "near-town", path: `/?near=${encodeURIComponent(EX.confirmed.city)}`, es: false },
  { name: "near-none", path: "/?near=Zzyzx", es: false },
  { name: "es-near-town", path: `/es?near=${encodeURIComponent(EX.confirmed.city)}`, es: true },
];

for (const pg of PAGES) {
  for (const width of [375, 1440]) {
    test(`${pg.name} @${width}: safety line, fits the screen, no serious axe issues`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const res = await page.goto(pg.path, { waitUntil: "networkidle" });
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", pg.es ? "es" : "en");
      await expect(page.getByRole("contentinfo").getByTestId("safety-line")).toHaveText(SAFETY);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await noSeriousAxe(page);
      if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/${pg.name}-${width}.png`, fullPage: true });
    });
  }
}

test("group page kit: copy button copies the shown message, notice link opens the notice", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(`/org/${EX.confirmed.ein}`);
  const kit = page.getByTestId("tell-group");
  await expect(kit).toBeVisible();
  const message = (await kit.getByTestId("tell-message").textContent())?.trim() ?? "";
  expect(message).toContain(`/org/${EX.confirmed.ein}`);
  expect(message).toMatch(/free/i);
  await kit.getByTestId("copy-message").click();
  await expect(kit.getByText("Copied")).toBeVisible();
  expect((await page.evaluate(() => navigator.clipboard.readText())).trim()).toBe(message);
  await kit.getByTestId("notice-link").click();
  await expect(page).toHaveURL(new RegExp(`/org/${EX.confirmed.ein}/notice$`));
  await expect(page.getByTestId("notice-sheet")).toBeVisible();
  await expect(page.getByTestId("notice-safety")).toBeVisible();
});

for (const ex of [EX.confirmed, EX.likely]) {
  for (const lang of ["", "/es"]) {
    test(`notice prints on one letter page${lang ? " (Spanish)" : ""} for ${ex === EX.confirmed ? "a confirmed" : "a likely"} group`, async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "PDF printing is Chromium only");
      await page.goto(`${lang}/org/${ex.ein}/notice`, { waitUntil: "networkidle" });
      await page.emulateMedia({ media: "print" });
      const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString("latin1");
      expect(pdf.match(/\/Type\s*\/Page[^s]/g)?.length).toBe(1);
      if (SHOT_DIR && !lang && ex === EX.confirmed) {
        await page.setViewportSize({ width: 816, height: 1056 });
        await page.screenshot({ path: `${SHOT_DIR}/notice-print-preview.png`, fullPage: true });
      }
    });
  }
}

test("money near you: a town lists groups there, keeps ?near= and links to group pages", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const box = page.getByTestId("near-you");
  await box.getByTestId("near-input").fill(EX.confirmed.city);
  await box.getByRole("button").click();
  await expect(box.getByTestId("near-title")).toBeVisible();
  await expect(page).toHaveURL(/[?&]near=/);
  const first = box.getByTestId("near-here").locator("a").first();
  await expect(first).toHaveAttribute("href", /^\/org\/[\w-]+$/);
  // Shared link opens with the same answer.
  const title = await box.getByTestId("near-title").textContent();
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByTestId("near-title")).toHaveText(title ?? "");
});

test("money near you: no match says so and links to the State's own search; short ZIP asks for 5 digits", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const box = page.getByTestId("near-you");
  await box.getByTestId("near-input").fill("Zzyzx");
  await box.getByRole("button").click();
  const none = box.getByTestId("near-none");
  await expect(none).toContainText('No group on Owed\'s list is in "Zzyzx"');
  await expect(none.getByRole("link")).toHaveAttribute("href", /sco\.ca\.gov|claimit/i);
  await box.getByTestId("near-input").fill("941");
  await box.getByRole("button").click();
  await expect(box.getByTestId("near-short")).toBeVisible();
});

test("share cards: home and group pages point og:image at a PNG that loads", async ({ page, request }) => {
  for (const path of ["/", "/es", `/org/${EX.confirmed.ein}`, `/es/org/${EX.likely.ein}`]) {
    await page.goto(path);
    const og = await page.locator('meta[property="og:image"]').first().getAttribute("content");
    expect(og, path).toBeTruthy();
    const url = new URL(og!);
    const res = await request.get(url.pathname + url.search);
    expect(res.status(), `${path} -> ${url.pathname}`).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
    await expect(page.locator('meta[name="twitter:card"]').first()).toHaveAttribute("content", "summary_large_image");
  }
});
