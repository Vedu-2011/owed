// Loads extension/ into real Chromium and checks the card on SAVED pages (extension/test-data). Every outside request is blocked.
import { chromium, expect, test, type BrowserContext } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const EXT = path.resolve(__dirname, "../../extension");
const PAGES = path.join(EXT, "test-data");
let ctx: BrowserContext;

// Only the saved page is served. Outside requests are blocked, except (when `look` is on) ProPublica's own stylesheets and fonts,
// so the screenshot looks like the real page. No data is read from them.
async function serve(url: string, file: string, look = false) {
  await ctx.route("**/*", (route) => {
    const req = route.request();
    if (req.url() === url) return route.fulfill({ contentType: "text/html", body: fs.readFileSync(path.join(PAGES, file), "utf8") });
    if (look && ["stylesheet", "font", "image"].includes(req.resourceType()) && /propublica\.org|propublica\./.test(req.url())) return route.continue();
    return route.abort();
  });
}

test.beforeEach(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "owed-ext-"));
  ctx = await chromium.launchPersistentContext(dir, {
    headless: false,
    args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, "--headless=new"],
    locale: process.env.EXT_LANG ?? "en-US",
    viewport: { width: 1100, height: 760 },
  });
});
test.afterEach(async () => { await ctx.close(); });

test("ProPublica page for a matched group shows the amount, holder, date and kit link", async () => {
  const url = "https://projects.propublica.org/nonprofits/organizations/043091431";
  await serve(url, "propublica-matched.html", true);
  const page = await ctx.newPage();
  await page.goto(url);
  const card = page.getByTestId("owed-card");
  await expect(card).toContainText("$825.70 is waiting for this group at the State Controller");
  await expect(card).toContainText("1 property sent to the State by THOMSON REUTERS");
  await expect(card).toContainText("file of December 16, 2026");
  await expect(card).toContainText("Never pay anyone to claim");
  await expect(card.getByRole("link", { name: "Make my claim kit" })).toHaveAttribute("href", "https://owed-ashen.vercel.app/check/packet?org=043091431");
  await card.scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.resolve(__dirname, "../../docs/gallery/ext-1.png") });
});

test("ProPublica page whose path lost the leading zero still finds the group", async () => {
  const url = "https://projects.propublica.org/nonprofits/organizations/43091431";
  await serve(url, "propublica-matched.html");
  const page = await ctx.newPage();
  await page.goto(url);
  await expect(page.getByTestId("owed-card")).toContainText("$825.70 is waiting for this group");
});

test("ProPublica page for an unmatched group says no match found, honestly", async () => {
  const url = "https://projects.propublica.org/nonprofits/organizations/200049703";
  await serve(url, "propublica-unmatched.html");
  const page = await ctx.newPage();
  await page.goto(url);
  const card = page.getByTestId("owed-card");
  await expect(card).toContainText("No match found");
  await expect(card).toContainText("not a promise there is none");
  await expect(card.getByRole("link", { name: "Make my claim kit" })).toHaveCount(0);
  await expect(card.getByRole("link", { name: /Search the State Controller/ })).toHaveAttribute("href", "https://claimit.ca.gov/");
});

test("State Controller results flag the matched row with the 10% warning and the free link, and leave the other row alone", async () => {
  const url = "https://claimit.ca.gov/app/claim-search";
  await serve(url, "sco-results.html");
  const page = await ctx.newPage();
  await page.goto(url);
  const badges = page.getByTestId("owed-badge");
  await expect(badges).toHaveCount(1);
  await expect(badges).toContainText("Owed: $825.70 waiting");
  await expect(badges).toContainText("at most 10%");
  await expect(badges.getByRole("link", { name: "Claim for free at the State Controller" })).toHaveAttribute("href", "https://claimit.ca.gov/");
  await expect(page.locator("tbody tr", { hasText: "QUIET HARBOR" }).getByTestId("owed-badge")).toHaveCount(0);
  await page.screenshot({ path: path.resolve(__dirname, "../../docs/gallery/ext-2.png"), clip: { x: 0, y: 0, width: 1100, height: 430 } });
});

test("Registry results match a name with a comma and Inc, and skip the unmatched row", async () => {
  const url = "https://rct.doj.ca.gov/Verification/Web/Search.aspx";
  await serve(url, "rct-results.html");
  const page = await ctx.newPage();
  await page.goto(url);
  await expect(page.getByTestId("owed-badge")).toHaveCount(1);
  await expect(page.getByTestId("owed-badge")).toContainText("$825.70");
});

test("Spanish browser gets the Spanish card and the /es kit link", async () => {
  test.skip(process.env.EXT_LANG !== "es-US", "run with EXT_LANG=es-US");
  const url = "https://projects.propublica.org/nonprofits/organizations/043091431";
  await serve(url, "propublica-matched.html");
  const page = await ctx.newPage();
  await page.goto(url);
  await expect(page.getByTestId("owed-card")).toContainText("esperando a este grupo");
  await expect(page.getByTestId("owed-card").getByRole("link", { name: /kit de reclamo/ })).toHaveAttribute("href", /\/es\/check\/packet\?org=043091431/);
});

for (const [ein, title] of [
  ["562533621", "My own accuracy check found this match wrong."],
  ["943357670", "My own accuracy check could not confirm this match."],
]) {
  test(`A match my accuracy check did not agree with (${ein}) gets the warning and no claim kit`, async () => {
    const url = `https://projects.propublica.org/nonprofits/organizations/${ein}`;
    await serve(url, "propublica-matched.html");
    const page = await ctx.newPage();
    await page.goto(url);
    const card = page.getByTestId("owed-card");
    await expect(card).toContainText(title);
    await expect(card).not.toContainText("waiting for this group");
    await expect(card).not.toContainText("Confirmed");
    await expect(card.getByRole("link", { name: /claim kit/i })).toHaveCount(0);
    await expect(card.getByRole("link", { name: /Search the State Controller/ })).toHaveAttribute("href", "https://claimit.ca.gov/");
  });
}

test("A State Controller row for a doubted match gets the warning badge and no claim kit", async () => {
  const url = "https://claimit.ca.gov/app/claim-search";
  await ctx.route("**/*", (route) => (route.request().url() === url
    ? route.fulfill({ contentType: "text/html", body: "<table><tbody><tr><td>TEST ROW</td><td>562533621</td></tr></tbody></table>" }) : route.abort()));
  const page = await ctx.newPage();
  await page.goto(url);
  const badge = page.getByTestId("owed-badge");
  await expect(badge).toContainText("My own accuracy check found this match wrong.");
  await expect(badge).not.toContainText("waiting");
  await expect(badge.getByRole("link", { name: /claim kit/i })).toHaveCount(0);
});
