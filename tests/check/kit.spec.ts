// The claim kit path a judge walks: home → search → group → "Print your claim kit" → filled checklist + board note, under 60 seconds.
// Run: OWED_DATA=live npx next start -p 3032, then BASE_URL=http://localhost:3032 npx playwright test -c tests/check kit.spec.ts
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const FOUR = "237118361"; // four Confirmed properties (published file public-data/live/orgs)
const LIMIT_MS = 60_000;

async function noSeriousAxe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
}

async function groupName(): Promise<string> {
  const fs = await import("node:fs");
  return JSON.parse(fs.readFileSync(`public-data/live/orgs/${FOUR}.json`, "utf8")).org.name as string;
}

for (const width of [375, 1440]) {
  test(`home → group → filled kit in under 60 seconds @${width}`, async ({ page }) => {
    const started = Date.now();
    await page.setViewportSize({ width, height: 900 });
    const name = await groupName();
    await page.goto("/");
    await page.getByRole("searchbox").first().fill(name);
    // The exact name opens the action card, whose button opens the kit.
    await page.getByTestId("packet-link").first().click();
    await expect(page).toHaveURL(new RegExp(`/check/packet\\?org=${FOUR}`));

    // Filled checklist: one box line per property, with ID, amount and holder.
    const props = page.getByTestId("kit-property");
    await expect(props).toHaveCount(4);
    await expect(props.first()).toContainText("State ID");
    await expect(props.first()).toContainText("$");
    await expect(page.getByTestId("packet-papers")).toContainText("The items required will be listed on the claim form attachment.");
    await expect(page.getByTestId("packet-papers")).toContainText("claimit.ca.gov");
    await expect(page.getByTestId("kit-sign")).toContainText("Who signs");
    await expect(page.getByTestId("kit-file")).toContainText("claimit.ca.gov");

    // Board note: draft, filled with the group's name and total, signer blank.
    const note = page.getByTestId("note-body");
    await expect(page.getByTestId("note-draft")).toContainText("DRAFT");
    await expect(note).toContainText(name);
    await expect(note).toContainText("4 properties");
    await expect(note).toContainText("Claiming is free, and we don't need a finder");
    await expect(note).toContainText("Signer's name: ____");
    await expect(page.getByTestId("copy-note")).toBeVisible();

    expect(Date.now() - started).toBeLessThan(LIMIT_MS);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await noSeriousAxe(page);

    // Print: the header hides, the kit and the note stay.
    await page.emulateMedia({ media: "print" });
    await expect(page.getByTestId("kit-checklist")).toBeVisible();
    await expect(page.getByTestId("note-body")).toBeVisible();
    await expect(page.getByTestId("copy-note")).toBeHidden();
  });
}

test("Spanish kit is filled the same way", async ({ page }) => {
  await page.goto(`/es/check/packet?org=${FOUR}`);
  await expect(page.getByTestId("kit-property")).toHaveCount(4);
  await expect(page.getByTestId("note-draft")).toContainText("BORRADOR");
  await expect(page.getByTestId("note-body")).toContainText("4 propiedades");
  await noSeriousAxe(page);
});

test("/check: worked example on the first screen, plain wording, rule table with 'no lawyer'", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/check");
  const ex = page.getByTestId("first-example");
  await expect(ex).toBeVisible();
  await expect(ex).toContainText("Stop. This fee is over California's 10% limit.");
  await expect(page.getByTestId("first-example-badge")).toContainText("Example");
  const box = await ex.boundingBox();
  expect(box && box.y < 800).toBe(true); // starts on the first screen
  await expect(page.getByTestId("rule-row")).toHaveCount(12);
  await expect(page.getByTestId("rules-no-lawyer")).toContainText("No lawyer reviewed these rules");
  await expect(page.getByTestId("rules-rounding")).toContainText("rounded down");
  await page.goto("/check?go=1&amount=2500&fee=8");
  await expect(page.getByTestId("verdict")).toHaveText("Nothing I checked breaks the rules.");
  await expect(page.getByTestId("verdict-estate")).toContainText("One exception");
  await expect(page.getByTestId("verdict-scope")).toContainText("other conditions");
  await expect(page.getByTestId("example-badge")).toHaveCount(0);
  await expect(page.getByTestId("first-example-badge")).toHaveCount(0);
  await noSeriousAxe(page);
});
