// Smoke + accessibility + screenshots for the day-1 pages. Run with a server up:
//   BASE_URL=http://localhost:3000 npx playwright test
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const SAFETY = "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.";
const PAGES = [
  { name: "home", path: "/" },
  { name: "search", path: "/?q=juniper+hollow" },
  { name: "org-confirmed", path: "/org/FIC-001" },
  { name: "org-likely", path: "/org/FIC-012" },
  { name: "org-cant-tell", path: "/org/FIC-028" },
  { name: "not-found", path: "/org/NOPE-1" },
];
const WIDTHS = [375, 1440];
const SHOT_DIR = process.env.SHOT_DIR;

for (const pg of PAGES) {
  for (const width of WIDTHS) {
    test(`${pg.name} @${width}: footer line, no serious axe issues`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(pg.path);
      await expect(page.getByTestId("safety-line")).toHaveText(SAFETY);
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
  await page.getByRole("searchbox").fill("moon moth");
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("link", { name: /Moon Moth PTA/ }).click();
  await expect(page).toHaveURL(/\/org\/FIC-001$/);
  await expect(page.getByText(/property ID/).first()).toBeVisible();
  // /claim is built by another lane; until it lands the button goes straight to the State's free ClaimIt site.
  await expect(page.getByRole("link", { name: "Claim it free on ClaimIt" })).toHaveAttribute("href", "https://claimit.ca.gov/");
});

test("PTA short form finds the spelled-out group", async ({ page }) => {
  await page.goto("/?q=Tumbleglass+Elementary+School+PTA");
  await expect(page.getByRole("link", { name: /Tumbleglass Elementary School Parent Teacher Association/ })).toBeVisible();
});
