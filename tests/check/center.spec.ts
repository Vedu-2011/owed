// Round 2: sample offers, ?org= group math, the claim packet (EN + ES, print). Needs the live data (OWED_DATA=live).
// Run: OWED_DATA=live npx next start -p 3032, then BASE_URL=http://localhost:3032 npx playwright test -c tests/check
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PHONE = { width: 375, height: 800 };
// Two real published group files (public-data/live/orgs). Amounts are read from those files, not typed by hand here.
const ONE = "954651698"; // one Confirmed property, $567.10
const FOUR = "237118361"; // four Confirmed properties

async function noSeriousAxe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
}
const noSideScroll = async (page: Page, w: number) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);

/** Confirmed, unpaid cash in cents, straight from the published file over HTTP-free fs read in the test runner. */
async function fileCents(ein: string): Promise<number> {
  const fs = await import("node:fs");
  const d = JSON.parse(fs.readFileSync(`public-data/live/orgs/${ein}.json`, "utf8"));
  const byId = new Map(d.properties.map((p: { id: string }) => [p.id, p]));
  const ids = new Set<string>(d.matches.filter((m: { tier: string }) => m.tier === "confirmed").map((m: { propertyId: string }) => m.propertyId));
  let c = 0;
  for (const id of ids) {
    const p = byId.get(id) as { amount: number | null; claimState: string };
    if (p.claimState !== "paid") c += Math.round((p.amount ?? 0) * 100);
  }
  return c;
}
const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

test.describe("/check round 2", () => {
  test.use({ viewport: PHONE });

  test("law line, worked examples and three samples are on the blank page", async ({ page }) => {
    await page.goto("/check");
    await expect(page.getByTestId("law-cap")).toHaveText("not in excess of 10 percent of the recovered property");
    await expect(page.getByTestId("law-upfront")).toHaveText("requires the owner to pay a fee or compensation prior to approval of the claim");
    await expect(page.getByTestId("example-row").first()).toContainText("$874.00");
    await expect(page.getByTestId("example-row").first()).toContainText("$87.40");
    await expect(page.locator("[data-testid^=sample-]")).toHaveCount(3);
    await noSideScroll(page, 375);
    await noSeriousAxe(page);
  });

  test("each sample fills the form and shows its verdict at the top", async ({ page }) => {
    const cases = [["fair", "ok", "8"], ["overCap", "stop", "25"], ["upfrontBank", "stop", "10"]] as const;
    for (const [id, verdict, fee] of cases) {
      await page.goto("/check");
      // After a /check?go=1 page the streamed part can sit next to the shell for a moment; wait for one copy.
      await expect(page.getByTestId(`sample-${id}`)).toHaveCount(1);
      await page.getByTestId(`sample-${id}`).click();
      await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", verdict);
      await expect(page.getByLabel("What fee do they want?")).toHaveValue(fee);
      await expect(page.getByLabel("How much money is it?")).toHaveValue("2500.00");
      await expect(page.getByTestId("keep-line")).toContainText("Claim it yourself and you keep $2,500.00, free.");
    }
    await expect(page.getByLabel("Asked for money up front, before you get paid")).toBeChecked();
    await expect(page.getByLabel("Asked for your bank login or password")).toBeChecked();
    await expect(page.locator("[data-testid=finding][data-id=bank]")).toBeVisible();
    // the verdict is the first thing in the result, above the group card / samples / form
    const v = await page.getByTestId("verdict").boundingBox();
    const f = await page.getByTestId("check-form").boundingBox();
    expect(v!.y).toBeLessThan(f!.y);
    await noSeriousAxe(page);
  });

  test("?org= shows this group's cap from its published file, prefills, and keeps org on submit", async ({ page }) => {
    const cents = await fileCents(ONE);
    const cap = Math.floor(cents / 10);
    await page.goto(`/check?org=${ONE}`);
    await expect(page.getByTestId("org-line")).toHaveText(`On this group's ${usd(cents)}, the most a finder may take is ${usd(cap)}.`);
    await expect(page.getByLabel("How much money is it?")).toHaveValue((cents / 100).toFixed(2));
    await expect(page.getByTestId("check-result")).toHaveCount(0);
    await page.getByTestId("sample-overCap").click();
    await expect(page).toHaveURL(new RegExp(`org=${ONE}`));
    await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "stop");
    await expect(page.getByTestId("keep-cap")).toHaveText(usd(cents - cap));
    await expect(page.getByTestId("packet-link")).toHaveCount(1); // one "Print your claim kit" button, inside the verdict box
    await expect(page.getByTestId("packet-link")).toHaveAttribute("href", `/check/packet?org=${ONE}`);
    await expect(page.getByTestId("verdict-box").getByTestId("packet-link")).toBeVisible();
    await expect(page.getByTestId("example-badge")).toContainText("Example"); // reached from a sample button
    await expect(page.getByLabel("How much money is it?")).toHaveValue((cents / 100).toFixed(2));
    await page.getByLabel("What fee do they want?").fill("5");
    await page.getByRole("button", { name: "Check this offer" }).click();
    await expect(page).toHaveURL(new RegExp(`org=${ONE}`));
    await expect(page.getByTestId("org-line")).toBeVisible();
    await noSeriousAxe(page);
  });

  test("unknown org says so plainly", async ({ page }) => {
    await page.goto("/check?org=000000000");
    await expect(page.getByTestId("org-missing")).toContainText("couldn't find that group");
    await page.goto("/check/packet?org=000000000");
    await expect(page.getByTestId("packet-missing")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("No packet for this group");
    await expect(page.getByTestId("check-safety")).toBeVisible();
    await expect(page.getByTestId("not-advice")).toBeVisible();
    await noSeriousAxe(page);
  });

  test("Spanish: org line + samples", async ({ page }) => {
    await page.goto(`/es/check?org=${ONE}`);
    await expect(page.getByTestId("org-line")).toContainText("lo máximo que puede cobrar un buscador es");
    await page.getByTestId("sample-upfrontBank").click();
    await expect(page).toHaveURL(/\/es\/check\?go=1/);
    await expect(page.getByTestId("verdict")).toHaveText("Alto. Lo que me contó va contra las reglas de California.");
    await expect(page.getByTestId("packet-link").first()).toHaveAttribute("href", `/es/check/packet?org=${ONE}`);
    await noSeriousAxe(page);
  });
});

test.describe("/check/packet", () => {
  for (const [lang, prefix, total, steps] of [["en", "", "Total", "Step 1"], ["es", "/es", "Total", "Paso 1"]] as const) {
    test(`${lang}: rows, total, steps, papers, safety; prints as a kit (note on its own sheet)`, async ({ page }) => {
      const cents = await fileCents(FOUR);
      await page.setViewportSize(PHONE);
      await page.goto(`${prefix}/check/packet?org=${FOUR}`);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.getByTestId("packet-row")).toHaveCount(4);
      await expect(page.getByTestId("packet-total")).toHaveText(usd(cents));
      await expect(page.getByTestId("packet")).toContainText(total);
      await expect(page.getByTestId("packet-steps")).toContainText(steps);
      await expect(page.getByTestId("packet-papers")).toContainText("The items required will be listed on the claim form attachment.");
      await expect(page.getByTestId("packet-papers").locator("a")).toHaveAttribute("href", "https://claimit.ca.gov/app/claim/how-to-complete");
      await expect(page.getByTestId("check-safety")).toBeVisible();
      await expect(page.getByTestId("not-advice")).toBeVisible();
      await noSideScroll(page, 375);
      await noSeriousAxe(page);

      await page.setViewportSize({ width: 1440, height: 900 });
      await noSeriousAxe(page);
      await page.emulateMedia({ media: "print" });
      await expect(page.getByTestId("print-checklist")).toBeHidden();
      await expect(page.locator("body > header, header.print\\:hidden")).not.toHaveCount(0);
      await expect(page.locator("header.print\\:hidden").first()).toBeHidden();
      await expect(page.getByTestId("packet-total")).toBeHidden(); // same rows are in the checklist on paper
      await expect(page.getByTestId("kit-total")).toBeVisible();
      const pdf = await page.pdf({ format: "Letter", printBackground: true });
      const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
      // Checklist + money + steps on the first sheet(s); the board note starts on its own sheet.
      expect(pages).toBeLessThanOrEqual(3);
      expect(pages).toBeGreaterThanOrEqual(2); // the board note is on its own sheet
    });
  }
});

test("the biggest group's packet lists every property and still prints in at most 4 pages (37 properties + steps + board note on its own sheet)", async ({ page }) => {
  const BIG = "941340523"; // the published group with the most Confirmed properties (37 on the Dec 16 file)
  const fs = await import("node:fs");
  const d = JSON.parse(fs.readFileSync(`public-data/live/orgs/${BIG}.json`, "utf8"));
  const paid = new Set(d.properties.filter((p: { claimState?: string }) => p.claimState === "paid").map((p: { id: string }) => p.id));
  const confirmed = new Set(
    d.matches
      .filter((m: { tier: string; propertyId: string }) => m.tier === "confirmed" && !paid.has(m.propertyId))
      .map((m: { propertyId: string }) => m.propertyId),
  );
  expect(confirmed.size).toBeGreaterThan(20);
  await page.goto(`/check/packet?org=${BIG}`);
  await expect(page.getByTestId("packet-row")).toHaveCount(confirmed.size);
  await page.emulateMedia({ media: "print" });
  const pdf = await page.pdf({ format: "Letter", printBackground: true });
  const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  expect(pages).toBeLessThanOrEqual(4);
});
