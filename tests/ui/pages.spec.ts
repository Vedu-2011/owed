// Smoke + accessibility + screenshots for the day-1 pages. Run with a server up:
//   BASE_URL=http://localhost:3000 npx playwright test
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { activeExamples } from "./active-data";

const EX = activeExamples();
const esc = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SAFETY = "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.";
type PageSpec = { name: string; path: string; es?: boolean };
const PAGES: PageSpec[] = [
  { name: "home", path: "/" },
  { name: "search", path: `/?q=${encodeURIComponent(EX.confirmed.name)}` },
  { name: "org-confirmed", path: `/org/${EX.confirmed.ein}` },
  { name: "org-likely", path: `/org/${EX.likely.ein}` },
  ...(EX.cantTell ? [{ name: "org-cant-tell", path: `/org/${EX.cantTell.ein}` }] : []),
  { name: "not-found", path: "/org/NOPE-1" },
  { name: "claim", path: "/claim" },
  { name: "how", path: "/how" },
  { name: "method", path: "/method" },
  { name: "places", path: "/places" },
  { name: "es-home", path: "/es", es: true },
  { name: "es-search", path: `/es?q=${encodeURIComponent(EX.confirmed.name)}`, es: true },
  { name: "es-org", path: `/es/org/${EX.confirmed.ein}`, es: true },
  { name: "es-claim", path: "/es/claim", es: true },
  { name: "es-method", path: "/es/method", es: true },
];
const WIDTHS = [375, 1440];
const SHOT_DIR = process.env.SHOT_DIR;

for (const pg of PAGES) {
  for (const width of WIDTHS) {
    test(`${pg.name} @${width}: footer line, no serious axe issues`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(pg.path);
      await expect(page.getByRole("contentinfo").getByTestId("safety-line")).toHaveText(SAFETY);
      await expect(page.locator("html")).toHaveAttribute("lang", pg.es ? "es" : "en");
      expect(await page.title()).not.toMatch(/· Owed · Owed/);
      if (pg.name === "es-org") await expect(page).toHaveTitle(/dinero que guarda el Estado · Owed$/);
      if (pg.es) await expect(page.getByTestId("safety-line-es")).toContainText("Nunca le pague");
      if (pg.es) await expect(page.getByRole("contentinfo").getByTestId("safety-line-es-footer")).toContainText("Nunca le pague");
      const axe = await new AxeBuilder({ page }).analyze();
      const bad = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/${pg.name}-${width}.png`, fullPage: true });
    });
  }
}

test("home headline is built by code and search finds a group", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("headline")).toHaveText(/^\$[\d,]+ confirmed, held by the State for [\d,]+ California nonprofits$/);
  await page.locator("form[data-ready]").waitFor();
  await page.getByRole("searchbox").fill(EX.confirmed.name);
  // Results show while typing; a tap on one opens the group page.
  await page.getByTestId("search-results").locator(`a[href="/org/${EX.confirmed.ein}"]`).click();
  await expect(page).toHaveURL(new RegExp(`/org/${esc(EX.confirmed.ein)}$`));
  await expect(page.getByText(/property ID/).first()).toBeVisible();
  await page.getByRole("link", { name: "See the 3 steps to claim" }).click();
  await expect(page).toHaveURL(/\/claim$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("home says what the headline counts, in English and Spanish", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("confirmed matches I checked by name and town")).toBeVisible();
  await expect(page.getByTestId("biggest-line")).toHaveText(/^The biggest single group holds \$[\d,]+ of this \([\d.]+%\)\.$/);
  await page.goto("/es");
  await expect(page.getByText("coincidencias confirmadas que revisamos por nombre y ciudad")).toBeVisible();
  await expect(page.getByTestId("biggest-line")).toContainText("El grupo más grande tiene");
});

test("PTA short form finds the spelled-out group", async ({ page }) => {
  test.skip(EX.ptaShortForm === null, "no group in this data set spells out Parent Teacher Association");
  const pta = EX.ptaShortForm!;
  await page.goto(`/?q=${encodeURIComponent(pta.shortQuery)}`);
  await expect(page.locator(`a[href="/org/${pta.ein}"]`).first()).toBeVisible();
});

test("keyboard only: home → search → group → claim, focus is visible", async ({ page }) => {
  await page.goto("/");
  await page.locator("form[data-ready]").waitFor();
  await page.getByRole("searchbox").focus();
  await page.keyboard.type(EX.confirmed.name);
  await expect(page.getByTestId("search-results").locator(`a[href="/org/${EX.confirmed.ein}"]`)).toBeVisible();
  const outline = async () => page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const cs = getComputedStyle(el);
    return { w: parseFloat(cs.outlineWidth), style: cs.outlineStyle, tag: el.tagName };
  });
  // Arrow down / Tab until the group link has focus (max 15 presses), then it must show an outline.
  await page.keyboard.press("ArrowDown");
  let reached = false;
  for (let i = 0; i < 15 && !reached; i++) {
    reached = await page.evaluate((href) => document.activeElement?.tagName === "A" && document.activeElement.getAttribute("href") === href, `/org/${EX.confirmed.ein}`);
    if (!reached) await page.keyboard.press("ArrowDown");
  }
  expect(reached).toBe(true);
  const o = await outline();
  expect(o.style).not.toBe("none");
  expect(o.w).toBeGreaterThanOrEqual(2);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`/org/${esc(EX.confirmed.ein)}$`));
  const claim = page.getByRole("link", { name: "See the 3 steps to claim" });
  await claim.focus();
  expect((await outline()).style).not.toBe("none");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/claim$/);
});

test("Spanish path: home → search → group → claim stays in Spanish", async ({ page }) => {
  await page.goto("/es");
  await expect(page.locator("main [lang=es]").first()).toBeVisible();
  await page.locator("form[data-ready]").waitFor();
  await page.getByRole("searchbox").fill(EX.confirmed.name);
  await page.getByTestId("search-results").locator(`a[href="/es/org/${EX.confirmed.ein}"]`).click();
  await expect(page).toHaveURL(new RegExp(`/es/org/${esc(EX.confirmed.ein)}$`));
  await page.getByRole("link", { name: "Vea los 3 pasos para reclamar" }).click();
  await expect(page).toHaveURL(/\/es\/claim$/);
});

for (const path of ["/", `/org/${EX.confirmed.ein}`, "/claim", "/es"]) {
  test(`200% zoom (640px wide, no side scroll): ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 800 }); // 1280 css px at 200%
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  });
}

test("search button opens the group when the name is typed in full", async ({ page }) => {
  await page.goto("/");
  await page.locator("form[data-ready]").waitFor();
  await page.getByRole("searchbox").fill(EX.confirmed.name);
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(new RegExp(`/org/${esc(EX.confirmed.ein)}$`));
  await expect(page.getByTestId("proof-panel")).toBeVisible();
});

test("a search with no match says that is not the same as owed nothing, and links to the State's search", async ({ page }) => {
  await page.goto("/");
  await page.locator("form[data-ready]").waitFor();
  await page.getByRole("searchbox").fill("Zzqx Nothing Like This");
  await expect(page.getByTestId("no-results")).toContainText("No match is not the same as owed nothing");
  await expect(page.getByRole("link", { name: "Search the State's list" })).toHaveAttribute("href", "https://claimit.ca.gov/");
});

test("home shows top finds, a random find that changes, the map and kinds", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("top-groups").getByRole("link").first()).toBeVisible();
  const card = page.getByTestId("random-find");
  const pool = await page.getByTestId("top-groups").getByRole("link").count();
  expect(pool).toBeGreaterThan(0);
  const before = await card.getAttribute("data-ein");
  await page.getByRole("button", { name: "Show me a random find" }).click();
  await expect(page.getByRole("button", { name: "Show me another find" })).toBeVisible();
  const after = await card.getAttribute("data-ein");
  expect(after).toBeTruthy();
  if (before && after) expect(after === before).toBe(false);
  await expect(page.getByTestId("county-map")).toBeVisible();
  await expect(page.getByTestId("top-counties").locator("li").first()).toBeVisible();
  await expect(page.getByTestId("kind-bars").locator("li")).toHaveCount(6);
});

test("switching language in the header changes <html lang> both ways", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.getByRole("banner").getByRole("link", { name: "Español" }).click();
  await expect(page).toHaveURL(/\/es$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await page.getByRole("banner").getByRole("link", { name: "English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("old /search?q= links land on the home search with the same words", async ({ page }) => {
  await page.goto("/search?q=pta");
  await expect(page).toHaveURL(/\/\?q=pta$/);
  await page.goto("/es/search?q=pta");
  await expect(page).toHaveURL(/\/es\?q=pta$/);
});

// Judge sweep saw React error #418 (text did not match after load) once at 375px. Guard every main page against it.
const HYDRATION = /hydrat|#418|#423|#425|did not match|didn't match/i;
test("no hydration errors at 375px on the main pages", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  const errs: string[] = [];
  page.on("console", (m) => { if (m.type() === "error" && HYDRATION.test(m.text())) errs.push(m.text().slice(0, 200)); });
  page.on("pageerror", (e) => { if (HYDRATION.test(e.message)) errs.push(e.message.slice(0, 200)); });
  for (const path of ["/", "/?q=pta", `/org/${EX.confirmed.ein}`, "/es", `/es/org/${EX.confirmed.ein}`, "/places", "/claim", "/how", "/method"]) {
    await page.goto(path, { waitUntil: "networkidle" });
  }
  expect(errs).toEqual([]);
});

test("a misspelled search offers close names", async ({ page }) => {
  await page.goto(`/?q=${encodeURIComponent(EX.confirmed.name.replace(/^(\w)(\w)/, "$2$1"))}`);
  await page.locator("form[data-ready]").waitFor();
  const box = page.getByTestId("search-results");
  await expect(box).toBeVisible();
  // Either the typo still finds the group, or close names are offered: never a dead end.
  await expect(box.locator('[data-result], [data-testid="close-names"] a')).not.toHaveCount(0);
});

test("a likely-only result explains how to check it", async ({ page }) => {
  await page.goto(`/?q=${encodeURIComponent(EX.likely.name)}`);
  await page.locator("form[data-ready]").waitFor();
  await expect(page.getByTestId("likely-help").getByRole("link", { name: "How to check if this is yours" })).toHaveAttribute("href", "/claim");
});
