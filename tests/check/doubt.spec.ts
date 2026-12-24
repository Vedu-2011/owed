// The two groups my own accuracy check did not agree with, and the checker's amount rule, in a real browser.
import { expect, test } from "@playwright/test";

const LANGS = [
  { p: "", wrong: "My own accuracy check found this match wrong.", unsure: "My own accuracy check could not confirm this match.", badge: "Confirmed match", more: "is more than the $1,314.20 I found" },
  { p: "/es", wrong: "Mi propia revisión encontró que esta coincidencia está equivocada.", unsure: "Mi propia revisión no pudo comprobar esta coincidencia.", badge: "Coincidencia confirmada", more: "es más que los $1,314.20 que encontré" },
];
const KIT = /claim kit|kit de reclamo|Confirmed|[Cc]onfirmada|steps to claim|pasos para reclamar|How to get this money|The proof|La prueba|use this second name|usan este segundo nombre/;

test.use({ viewport: { width: 375, height: 800 } });

for (const l of LANGS) {
  for (const [ein, title] of [["562533621", l.wrong], ["943357670", l.unsure]]) {
    test(`${l.p}/org/${ein}: one warning, no kit, never Confirmed`, async ({ page }) => {
      await page.goto(`${l.p}/org/${ein}`);
      await expect(page.getByTestId("match-warning")).toContainText(title);
      await expect(page.getByTestId("match-warning")).toHaveCount(1);
      await expect(page).toHaveTitle(l.p ? /pregunte al Estado por esta coincidencia/ : /check this match with the State/);
      for (const id of ["action-card", "packet-link", "savings-kit-link", "tell-group", "sticky-claim"]) await expect(page.getByTestId(id)).toHaveCount(0);
      await expect(page.locator("main")).not.toContainText(KIT);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);

      await page.goto(`${l.p}/check/packet?org=${ein}`);
      await expect(page.getByTestId("packet-doubted")).toContainText(title);
      await expect(page.getByTestId("packet")).toHaveCount(0);

      await page.goto(`${l.p}/org/${ein}/notice`);
      await expect(page.getByTestId("notice-maybe")).toContainText(title);
      for (const id of ["notice-proof", "notice-ids"]) await expect(page.getByTestId(id)).toHaveCount(0);
      await expect(page.locator("#notice-steps")).toHaveCount(0);
      await expect(page.locator("main")).not.toContainText(/the proof|la prueba/i);

      await page.goto(`${l.p}/check?org=${ein}&fee=5&amount=1000`);
      await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "careful");
      await expect(page.getByTestId("findings").locator(":scope > li").first()).toContainText(title);
      await expect(page.getByTestId("verdict-box")).not.toContainText("$");
      await expect(page.locator("main")).not.toContainText(/We will claim directly|Reclamaremos directamente/);
      for (const id of ["keep-line", "keep-yourself"]) await expect(page.getByTestId(id)).toHaveCount(0);
      expect(await page.locator(`main a[href*="amount="][href*="org=${ein}"]`).count()).toBeGreaterThan(0);
      await page.goto(`${l.p}/check?org=${ein}`);
      await expect(page.getByTestId("org-doubted")).toContainText(title);
      await expect(page.getByTestId("packet-link")).toHaveCount(0);
    });
  }

  test(`${l.p}/org/770039617: a normal group still gets its kit`, async ({ page }) => {
    await page.goto(`${l.p}/org/770039617`);
    await expect(page.getByTestId("match-warning")).toHaveCount(0);
    await expect(page.getByTestId("tier-chip")).toContainText(l.badge);
    await expect(page.getByTestId("packet-link")).toBeVisible();
    await page.goto(`${l.p}/check/packet?org=770039617`);
    await expect(page.getByTestId("packet-total")).toHaveText("$1,314.20");
  });

  test(`${l.p}/check: an amount above the State's list is a warning, the right amount is not`, async ({ page }) => {
    const open = (amount: string) => page.goto(`${l.p}/check?org=770039617&fee=5&amount=${amount}`);
    for (const amount of ["1314.19", "1314.20"]) {
      await open(amount);
      await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "ok");
      await expect(page.getByTestId("keep-line")).toBeVisible();
    }
    for (const amount of ["1314.21", "999999"]) {
      await open(amount);
      await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "careful");
      await expect(page.getByTestId("findings")).toContainText(l.more);
      await expect(page.getByTestId("keep-line")).toHaveCount(0);
      await expect(page.getByTestId("keep-yourself")).toHaveCount(0);
    }
    await expect(page.getByTestId("org-rule")).toContainText("$1,314.20");
  });
}

test("place pages list a doubted match apart, with no amount, and keep the total", async ({ page }) => {
  for (const [slug, ein] of [["chula-vista", "562533621"], ["san-diego-county", "562533621"], ["oakland", "943357670"], ["alameda-county", "943357670"]]) {
    await page.goto(`/place/${slug}`);
    await expect(page.locator(`section[aria-labelledby="groups-title"] a[href="/org/${ein}"]`)).toHaveCount(0);
    const row = page.getByTestId("place-doubted").locator("li", { has: page.locator(`a[href="/org/${ein}"]`) });
    await expect(row).toContainText("check with the State");
    await expect(row).not.toContainText("$");
  }
});
