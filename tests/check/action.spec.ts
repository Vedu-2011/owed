// The search ACTS: type a name -> the money, the kit, the board note and the next step show in place.
// Run: OWED_DATA=live npx next start -p 3032, then BASE_URL=http://localhost:3032 npx playwright test -c tests/check action.spec.ts
// SHOTS=1 also saves screenshots to docs/screenshots/gf-act/.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const SOMIS = { ein: "770039617", typed: "somis", money: "$1,314.20" }; // one Confirmed payment (public-data/live/orgs)
const MANY = { ein: "510154825", name: "UNITED CHURCH OF GOD" }; // eight Confirmed payments
const LIKELY = { ein: "205961736", typed: "valentino achak deng" }; // Likely only
const SHOTS = process.env.SHOTS === "1";

const LANGS = [
  { lang: "en", home: "/", prefix: "", kit: "Print / save the claim kit", found: "Found it: the State is holding", orgBase: "/org" },
  { lang: "es", home: "/es", prefix: "/es", kit: "Imprimir / guardar el kit de reclamo", found: "Lo encontré: el Estado tiene", orgBase: "/es/org" },
] as const;

async function noSeriousAxe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 120)).join(" | ")}`)).toEqual([]);
}
async function noSideways(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
}
async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `docs/screenshots/gf-act/${name}.png`, fullPage: false });
}
async function typeInto(page: Page, text: string) {
  await page.locator("form[data-ready]").waitFor();
  await page.getByRole("searchbox").first().fill(text);
}

for (const L of LANGS) {
  for (const width of [390, 1440]) {
    test(`home ${L.lang} @${width}: type a name -> card with money + kit; the kit page opens`, async ({ page, context }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.setViewportSize({ width, height: 900 });
      await page.goto(L.home);
      await typeInto(page, SOMIS.typed);
      const card = page.getByTestId("action-card");
      await expect(card).toBeVisible();
      await expect(card).toHaveAttribute("data-state", "confirmed");
      await expect(card.getByTestId("action-title")).toContainText(L.found);
      await expect(card.getByTestId("action-money")).toHaveText(SOMIS.money);
      await expect(card.getByTestId("action-id")).toHaveCount(1);
      await expect(card.getByTestId("action-claimit")).toHaveAttribute("href", "https://claimit.ca.gov/");
      await expect(card.getByTestId("action-offer")).toHaveAttribute("href", new RegExp(`${L.prefix}/check\\?amount=1314.20&org=${SOMIS.ein}`));
      // Copy the State ID.
      await card.getByTestId("action-id").getByRole("button").click();
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await card.getByTestId("action-id-value").innerText());
      await noSeriousAxe(page);
      await noSideways(page);
      await shot(page, `home-${L.lang}-${width}`);

      const kit = card.getByRole("link", { name: L.kit });
      await expect(kit).toHaveAttribute("href", `${L.prefix}/check/packet?org=${SOMIS.ein}`);
      await kit.click();
      await expect(page).toHaveURL(new RegExp(`${L.prefix}/check/packet\\?org=${SOMIS.ein}`));
      await expect(page.getByTestId("kit-property")).toHaveCount(1);
      await expect(page.getByTestId("print-checklist").getByRole("button")).toBeVisible();
    });

    test(`group page ${L.lang} @${width}: the card is at the top`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${L.prefix}/org/${SOMIS.ein}`);
      const card = page.getByTestId("action-card");
      await expect(card.getByTestId("action-money")).toHaveText(SOMIS.money);
      await expect(card.getByTestId("packet-link")).toHaveAttribute("href", `${L.prefix}/check/packet?org=${SOMIS.ein}`);
      await expect(card.getByTestId("action-note")).toHaveAttribute("href", `${L.prefix}/check/packet?org=${SOMIS.ein}#board-note`);
      await expect(card.getByTestId("action-full-page")).toHaveCount(0);
      await noSeriousAxe(page);
      await noSideways(page);
      await shot(page, `org-${L.lang}-${width}`);
    });
  }
}

test("the group page card works without JavaScript (server-rendered)", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(`/org/${SOMIS.ein}`);
  await expect(page.getByTestId("action-money")).toHaveText(SOMIS.money);
  await expect(page.getByTestId("packet-link")).toBeVisible();
  await ctx.close();
});

test("home search without JavaScript still lists the group with a link to its page", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(`/?q=${SOMIS.typed}`);
  // The page streams in and shows the list once it settles; the link is in the server HTML either way.
  await expect(page.locator(`a[data-result][href="/org/${SOMIS.ein}"]`).first()).toBeAttached();
  await ctx.close();
});

test("Enter on an exact name shows the card; Escape in the box clears it", async ({ page }) => {
  await page.goto("/");
  await typeInto(page, "SOMIS CHRISTIAN COMMUNITY CHURCH");
  await page.getByRole("searchbox").first().press("Enter");
  await expect(page.getByTestId("action-card")).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("searchbox").first().press("Escape");
  await expect(page.getByTestId("action-card")).toHaveCount(0);
});

test("a group with many payments shows 5 IDs and the rest behind a plain button", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/");
  await typeInto(page, MANY.name);
  // one exact match: the card opens by itself
  const card = page.getByTestId("action-card");
  await expect(card).toBeVisible();
  await expect(card.getByTestId("action-id")).toHaveCount(8);
  await expect(card.locator("details")).toHaveCount(1);
  await expect(card.getByTestId("action-copy-all")).toBeVisible();
  await shot(page, "many-390");
});

test("several results: a tap picks one, 'Back to the results' returns to the list", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/");
  await typeInto(page, "church");
  const results = page.locator("[data-result]");
  expect(await results.count()).toBeGreaterThan(1);
  const picked = results.nth(1);
  const name = (await picked.locator("span.font-semibold").first().innerText()).trim();
  const href = await picked.getAttribute("href");
  await picked.click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId("action-card")).toBeVisible();
  await expect(page.getByTestId("action-title")).toBeFocused();
  await expect(page.getByTestId("action-card")).toContainText(name);
  await page.getByTestId("action-back").click();
  await expect(page.getByTestId("action-card")).toHaveCount(0);
  await expect(page.locator(`[data-result][href="${href}"]`)).toBeFocused(); // focus goes back to the one I picked
  expect(await page.locator("[data-result]").count()).toBeGreaterThan(1);
});

test("Likely only: says it could not confirm, no kit, no money", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/");
  await typeInto(page, LIKELY.typed);
  const card = page.getByTestId("action-card");
  await expect(card).toHaveAttribute("data-state", "likely");
  await expect(card).toContainText("I couldn't confirm this group's money.");
  await expect(card.getByTestId("packet-link")).toHaveCount(0);
  await expect(card.getByTestId("action-money")).toHaveCount(0);
  await noSeriousAxe(page);
  await shot(page, "likely-390");
  await page.goto(`/org/${LIKELY.ein}`);
  await expect(page.getByTestId("action-card")).toHaveAttribute("data-state", "likely");
});

test("no match at all keeps the plain 'no match is not owed nothing' box", async ({ page }) => {
  await page.goto("/");
  await typeInto(page, "zzzzqqqq nothing");
  await expect(page.getByTestId("no-match-title")).toBeVisible();
  await expect(page.getByTestId("action-card")).toHaveCount(0);
});

test("bad group id from the API is a plain 404, not a crash", async ({ request }) => {
  expect((await request.get("/api/action?org=../../etc")).status()).toBe(404);
  expect((await request.get("/api/action")).status()).toBe(404);
  const ok = await request.get(`/api/action?org=${SOMIS.ein}`);
  expect(ok.status()).toBe(200);
  expect((await ok.json()).confirmedCents).toBe(131420);
});

// Bug from live testing at 375px (Dec 22): group names were cut with "...". They wrap now.
test("375px: 'Fresno' search shows whole group names (no ... cut), amounts still visible", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await typeInto(page, "Fresno");
  const rows = page.locator("[data-result]");
  const n = await rows.count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    const row = rows.nth(i);
    const cut = await row.evaluate((el) => [...el.querySelectorAll("span")].filter((s) => {
      const cs = getComputedStyle(s);
      return cs.textOverflow === "ellipsis" || cs.overflow === "hidden" || s.scrollWidth > s.clientWidth + 1;
    }).length);
    expect(cut).toBe(0);
    const nameLines = await row.locator("span.font-semibold").first().evaluate((s) => Math.round(s.getBoundingClientRect().height / parseFloat(getComputedStyle(s).lineHeight)));
    expect(nameLines).toBeLessThanOrEqual(3);
    await expect(row).toBeVisible();
  }
  await noSideways(page);
  await shot(page, "fresno-375");
});
