// Round-2 home + group page: small-groups section, sort switch, map box, claim-started line, "Show all N records"
// and the phone claim button. Groups are picked from whichever data set is served (never typed in).
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SOURCE = process.env.OWED_DATA === "live" ? "live" : "sample";
const DIR = process.env.OWED_DATA_DIR ?? path.join(process.cwd(), "public-data", SOURCE);
interface OrgFile { org: { ein: string }; matches: unknown[] }
const orgs: OrgFile[] = fs.readdirSync(path.join(DIR, "orgs")).filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, "orgs", f), "utf8")) as OrgFile);
const many = orgs.filter((o) => o.matches.length > 6).sort((a, b) => b.matches.length - a.matches.length)[0] ?? null;
const few = orgs.find((o) => o.matches.length > 0 && o.matches.length <= 6) ?? null;

test("home: nonprofits headline, half line, small-groups section with buckets and cards", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("half-line")).toHaveText(/^The middle group is owed \$[\d,.]+\. Half are owed that much or less\.$/);
  await expect(page.getByTestId("hero-kinds")).toContainText(/other kinds? of groups\./);
  const small = page.getByTestId("small-groups");
  await expect(small.getByRole("heading", { level: 2 })).toHaveText("Most groups are owed a small amount");
  await expect(small.getByTestId("amount-buckets").locator("li")).toHaveCount(5);
  const cards = small.getByTestId("small-picks").getByRole("link");
  expect(await cards.count()).toBeGreaterThan(0);
  expect(await cards.count()).toBeLessThanOrEqual(6);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /California nonprofits$/);
});

test("home: sort switch changes the top list and says which one is on", async ({ page }) => {
  await page.goto("/");
  const sw = page.getByTestId("top-sort");
  await expect(sw.getByRole("button", { name: "Biggest" })).toHaveAttribute("aria-pressed", "true");
  await sw.getByRole("button", { name: "Most records" }).click();
  await expect(sw.getByRole("button", { name: "Most records" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("top-groups").getByRole("link").first()).toContainText(/\d+ Confirmed records?/);
});

test("home: map box starts on the top county and follows keyboard focus in the list", async ({ page }) => {
  await page.goto("/");
  const box = page.getByTestId("map-box");
  const items = page.getByTestId("top-counties").locator("[data-county-item]");
  const first = (await items.nth(0).locator("span.block.font-semibold").textContent()) ?? "";
  await expect(box).toContainText(first);
  if ((await items.count()) < 2) return;
  const second = (await items.nth(1).locator("span.block.font-semibold").textContent()) ?? "";
  await items.nth(0).focus();
  await page.keyboard.press("ArrowDown");
  await expect(items.nth(1)).toBeFocused();
  await expect(box).toContainText(second);
});

test("group page: long record lists show 6, then all, and focus lands on the new records", async ({ page }) => {
  test.skip(many === null, "no group in this data set has more than 6 records");
  await page.goto(`/org/${many?.org.ein}`);
  const cards = page.getByTestId("property-card");
  await expect(cards.filter({ visible: true })).toHaveCount(6);
  const btn = page.getByTestId("show-all-records");
  await expect(btn).toHaveText(`Show all ${many?.matches.length} records`);
  await expect(btn).toHaveAttribute("aria-expanded", "false");
  await btn.focus();
  await page.keyboard.press("Enter");
  await expect(btn).toHaveAttribute("aria-expanded", "true");
  await expect(cards.filter({ visible: true })).toHaveCount(many?.matches.length ?? 0);
  await expect(page.locator("[data-first-extra]")).toBeFocused();
});

test("group page: short lists have no show-all button; phones get a sticky claim button", async ({ page }) => {
  test.skip(few === null, "no short group");
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(`/org/${few?.org.ein}`);
  await expect(page.getByTestId("show-all-records")).toHaveCount(0);
  const sticky = page.getByTestId("sticky-claim");
  await expect(sticky.getByRole("link", { name: "How to claim this — free" })).toBeInViewport();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(sticky).toBeHidden();
});
