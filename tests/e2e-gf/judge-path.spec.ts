// Judge path on a live site, phone (390) + laptop (1440), English + Spanish.
// home → search "somis" → group page → check a finder's offer at 25% → verdict shows the 10% cap and what the group keeps
// → print claim kit → /checkup answers → /insights → /research → /extension zip → plus every "Try it" link in docs/gf/DEVPOST.md.
// Run on production:  npx playwright test -c tests/a11y judge-path
// (BASE_URL defaults to https://owed-ashen.vercel.app here; set BASE_URL to test a preview or a local server.)
import { mkdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const BASE = (process.env.BASE_URL ?? "https://owed-ashen.vercel.app").replace(/\/$/, "");
const SHOTS = process.env.JUDGE_SHOTS ?? `${process.env.HOME}/Hackathons/_data/owed/gf/gf7/judge-path`;
const EIN = "770039617"; // SOMIS CHRISTIAN COMMUNITY CHURCH, the group the write-up uses
const FEE_PCT = 25;
const CAP_PCT = 10; // California Code of Civil Procedure §1582

test.use({ baseURL: BASE });

const org = JSON.parse(readFileSync(`public-data/live/orgs/${EIN}.json`, "utf8"));
const amount: number = org.totalConfirmed;
const capCents = Math.round(amount * CAP_PCT); // amount * 100 * 10%
const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const CAP = usd(capCents);
const KEEPS = usd(Math.round(amount * 100) - capCents);

const LANGS = [
  { lang: "en", prefix: "", search: "somis" },
  { lang: "es", prefix: "/es", search: "somis" },
] as const;
const WIDTHS = [390, 1440] as const;

async function shot(page: Page, name: string) {
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: false });
}

async function noErrorPage(page: Page) {
  await expect(page.locator("main")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/Application error|Internal Server Error|This page could not be found|Unhandled Runtime Error/i);
}

async function ok(page: Page, path: string) {
  const res = await page.goto(path);
  expect(res?.status(), `${path} status`).toBe(200);
  await noErrorPage(page);
}

for (const L of LANGS) {
  for (const width of WIDTHS) {
    test(`judge path ${L.lang} @${width}`, async ({ page, request }) => {
      const tag = `${L.lang}-${width}`;
      await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });

      // 1. Home
      await ok(page, L.prefix || "/");
      await expect(page.locator("html")).toHaveAttribute("lang", L.lang);
      await shot(page, `${tag}-01-home`);

      // 2. Search "somis" → one result → group page (wait until the page is ready, like a person reading the headline first)
      await page.waitForLoadState("networkidle");
      await page.getByRole("searchbox").first().fill(L.search);
      const hit = page.getByTestId("search-results").locator(`a[href$="/org/${EIN}"]`).first();
      await expect(hit).toBeVisible();
      await shot(page, `${tag}-02-search`);
      await hit.click();
      await expect(page).toHaveURL(new RegExp(`${L.prefix}/org/${EIN}$`));
      await noErrorPage(page);
      await expect(page.getByTestId("org-totals")).toContainText(usd(Math.round(amount * 100)).replace(/\.\d\d$/, ""));
      await shot(page, `${tag}-03-group`);

      // 3. "Check a finder's offer" from the group page
      await page.getByTestId("savings-line").locator('a[href*="/check?"]').first().click();
      await expect(page).toHaveURL(new RegExp(`${L.prefix}/check\\?.*org=${EIN}`));
      await expect(page.getByTestId("org-line")).toBeVisible();
      const form = page.getByTestId("check-form");
      await expect(form.locator("#amount")).toHaveValue(/1,?314\.20?/);
      await form.locator("#fee").fill(String(FEE_PCT));
      await form.locator('input[name=unit][value="pct"]').check();
      await form.locator('button[type=submit]').click();

      // 4. Verdict: Stop, shows the 10% cap in dollars and what the church keeps
      const verdict = page.getByTestId("verdict");
      await expect(verdict).toBeVisible();
      await expect(verdict).toHaveAttribute("data-verdict", "stop");
      await expect(verdict).toContainText("10%");
      await expect(page.getByTestId("org-line"), `cap ${CAP} for this group`).toContainText(CAP);
      await expect(page.getByTestId("keep-cap"), `group keeps at least ${KEEPS}`).toContainText(KEEPS);
      const offerKeeps = usd(Math.round(amount * 100) - Math.round(amount * FEE_PCT)); // what is left after a 25% fee
      expect(await page.locator("main").innerText(), `with this offer the group keeps ${offerKeeps}`).toContain(offerKeeps);
      await verdict.scrollIntoViewIfNeeded();
      await shot(page, `${tag}-04-verdict`);

      // 5. Print claim kit
      const packet = page.getByTestId("packet-link").first();
      await expect(packet).toHaveAttribute("href", new RegExp(`${L.prefix}/check/packet\\?org=${EIN}`));
      await packet.click();
      await expect(page).toHaveURL(new RegExp(`${L.prefix}/check/packet\\?org=${EIN}`));
      await noErrorPage(page);
      await expect(page.getByTestId("packet-total")).toBeVisible();
      await shot(page, `${tag}-05-packet`);

      // 6. Check-up: answer all seven, get a to-do list
      await ok(page, `${L.prefix}/checkup`);
      for (const q of ["address", "checks", "handoff", "search", "closed", "refunds", "fee"]) {
        await page.getByTestId(`q-${q}-no`).check();
      }
      const result = page.getByTestId("checkup-result");
      await expect(result).toBeVisible();
      await expect(page.getByTestId("checkup-waiting")).toHaveCount(0);
      expect((await result.innerText()).trim().length).toBeGreaterThan(40);
      await result.scrollIntoViewIfNeeded();
      await shot(page, `${tag}-06-checkup`);

      // 7. Insights + research
      await ok(page, `${L.prefix}/insights`);
      await shot(page, `${tag}-07-insights`);
      await ok(page, `${L.prefix}/research`);
      await shot(page, `${tag}-08-research`);

      // 8. Extension page + its download link
      await ok(page, `${L.prefix}/extension`);
      const zip = page.locator('a[href$=".zip"]').first();
      await expect(zip).toBeVisible();
      const href = (await zip.getAttribute("href"))!;
      const res = await request.get(new URL(href, BASE).toString());
      expect(res.status(), `${href} status`).toBe(200);
      expect((await res.body()).subarray(0, 2).toString("latin1")).toBe("PK");
      await shot(page, `${tag}-09-extension`);
    });
  }
}

// Typing before the page has finished loading must not be lost (a slow phone, a fast judge).
for (const L of LANGS) {
  test(`search keeps text typed before the page is ready (${L.lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    // A slow phone: 6x slower CPU, and type as soon as the first HTML arrives, before React is running.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
    await page.goto(L.prefix || "/", { waitUntil: "commit" });
    await page.getByRole("searchbox").first().fill(L.search);
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("searchbox").first()).toHaveValue(L.search);
    await expect(page.getByTestId("search-results").locator(`a[href$="/org/${EIN}"]`).first()).toBeVisible();
  });
}

// Every link in the write-up's "Try it" box answers 200.
const devpost = readFileSync("docs/gf/DEVPOST.md", "utf8");
const tryBox = devpost.split(/^### Try it/m)[1]?.split(/^### /m)[0] ?? "";
const tryLinks = [...tryBox.matchAll(/https?:\/\/[^\s)>\]]+/g)].map((m) => m[0]);

test("DEVPOST Try-it box has links", () => {
  expect(tryLinks.length).toBeGreaterThanOrEqual(3);
});

for (const url of tryLinks) {
  test(`Try-it link 200: ${url}`, async ({ page }) => {
    const live = new URL(url);
    const target = BASE + live.pathname + live.search; // same path on the site under test (production unless BASE_URL is set)
    const res = await page.goto(target);
    expect(res?.status()).toBe(200);
    await noErrorPage(page);
  });
}
