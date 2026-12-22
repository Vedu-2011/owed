// gf5 job 090: Spanish flows end to end, print checks for /check/packet, slow-3G + no-JS runs of /check and
// /research, and 404 / empty-state flows. Run with: BASE_URL=http://localhost:3034 npx playwright test -c tests/a11y
import { expect, test, type Page } from "@playwright/test";
import { basics, EIN, groupName } from "../a11y/helpers";

const SAFETY_ES = "Nunca le pague a nadie para reclamar.";
const ADVICE_ES = "No es consejo financiero ni legal.";
const SAFETY_EN = "Never pay anyone to claim.";
const ADVICE_EN = "Not financial or legal advice.";
/** Groups with 1, 11, 17 and 37 published properties (public files in public-data/live/orgs). */
const SMALL = EIN;
const MEDIUM = "953921194";
const LARGE = "941340523";
const MISSING_ORG = "000000001";

async function expectSafetyLines(page: Page, lang: "en" | "es") {
  const body = page.locator("body");
  await expect(body).toContainText(lang === "es" ? SAFETY_ES : SAFETY_EN);
  await expect(body).toContainText(lang === "es" ? ADVICE_ES : ADVICE_EN);
}

test.describe("Spanish flows end to end", () => {
  test("es /check: type an offer with the keyboard, get a Spanish verdict, open the Spanish packet", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto(`/es/check?org=${SMALL}`);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expectSafetyLines(page, "es");
    await page.locator("#amount").fill("1000");
    await page.locator("#fee").fill("40");
    await page.locator("#fee").press("Enter");
    await expect(page).toHaveURL(/\/es\/check\?.*go=1/);
    await expect(page.getByTestId("verdict")).toBeVisible();
    await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "stop");
    await expectSafetyLines(page, "es");
    await basics(page, 375);
    await page.getByTestId("packet-link").first().click();
    await expect(page).toHaveURL(new RegExp(`/es/check/packet\\?org=${SMALL}`));
    await expect(page.getByTestId("packet-name")).toHaveText(groupName(SMALL));
    await expect(page.getByRole("button", { name: /imprimir/i })).toBeVisible();
    await expectSafetyLines(page, "es");
    await basics(page, 375);
  });

  test("es group page and research page are Spanish and carry the safety lines", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto(`/es/org/${SMALL}`);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await basics(page, 375);
    await page.goto("/es/research");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByTestId("downloads")).toBeVisible();
    await basics(page, 375);
  });

  test("es pages keep Spanish links: every internal link on /es/check stays under /es or is a file/API", async ({ page }) => {
    await page.goto("/es/check");
    const hrefs = await page.locator("main a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
    const leaks = hrefs.filter((h) => !/^\/es(\/|$|\?|#)/.test(h) && !/^\/(api|data|public-data)\//.test(h) && !/\.(csv|json|pdf)$/.test(h));
    expect(leaks).toEqual([]);
  });
});

test.describe("/check/packet on paper", () => {
  // Since Dec 19 the packet is a claim kit: page 1 = the checklist (one row per property) + the steps, and the board note
  // always starts on its own new page. So 1 property = 2 sheets; every ~8 more properties can push the checklist onto one more
  // sheet (measured Dec 22: 1 property = 2, 11 properties = 3, 37 properties = 4).
  for (const [label, org, sheets] of [["1 property", SMALL, 2], ["11 properties", MEDIUM, 3], ["37 properties", LARGE, 4]] as const) {
    test(`print ${label}: table fits the page, rows never split, print button hidden, ${sheets} sheets`, async ({ page }) => {
      // US letter minus the page's 0.45 in margins = 7.6 in = 730 CSS px.
      await page.setViewportSize({ width: 730, height: 960 });
      await page.goto(`/check/packet?org=${org}`);
      await expect(page.getByTestId("packet-table")).toBeVisible();
      await page.emulateMedia({ media: "print" });
      await expect(page.getByRole("button", { name: /print/i })).toBeHidden();
      await expect(page.getByTestId("check-safety")).toBeVisible();
      await expect(page.getByTestId("not-advice")).toBeVisible();
      const fit = await page.getByTestId("packet-table").evaluate((t) => {
        const box = t.parentElement as HTMLElement;
        return { table: t.scrollWidth, room: box.clientWidth, head: getComputedStyle(t.querySelector("thead")!).display };
      });
      expect(fit.table).toBeLessThanOrEqual(fit.room);
      expect(fit.head).toBe("table-header-group");
      const breaks = await page.getByTestId("packet-row").evaluateAll((rows) =>
        rows.map((r) => getComputedStyle(r).breakInside).filter((b) => b !== "avoid" && b !== "avoid-page"));
      expect(breaks).toEqual([]);
      const pdf = await page.pdf({ format: "Letter", preferCSSPageSize: true, printBackground: true });
      const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page(?!s)/g) ?? []).length;
      expect(pages).toBe(sheets);
      expect(await page.getByTestId("board-note").evaluate((n) => getComputedStyle(n).breakBefore)).toBe("page");
    });
  }

  test("print es: Spanish packet prints the same 3 sheets for 11 properties", async ({ page }) => {
    await page.setViewportSize({ width: 730, height: 960 });
    await page.goto(`/es/check/packet?org=${MEDIUM}`);
    await expect(page.getByTestId("packet-table")).toBeVisible();
    await page.emulateMedia({ media: "print" });
    const pdf = await page.pdf({ format: "Letter", preferCSSPageSize: true, printBackground: true });
    expect((pdf.toString("latin1").match(/\/Type\s*\/Page(?!s)/g) ?? []).length).toBe(3);
  });
});

test.describe("no JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const L of [{ lang: "en", base: "/check" }, { lang: "es", base: "/es/check" }] as const) {
    test(`${L.lang} /check: form submit and sample offers work with JS off`, async ({ page }) => {
      await page.goto(L.base);
      await page.locator("#amount").fill("2000");
      await page.locator("#fee").fill("10");
      await page.locator("#fee").press("Enter");
      await expect(page.getByTestId("verdict")).toBeVisible();
      await page.goto(L.base);
      await page.getByTestId("sample-overCap").click();
      await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "stop");
      await expectSafetyLines(page, L.lang);
    });
  }

  test("/research and /es/research: downloads are plain links with JS off", async ({ page, request }) => {
    for (const path of ["/research", "/es/research"]) {
      await page.goto(path);
      const links = page.getByTestId("downloads").locator("a[href]");
      expect(await links.count()).toBeGreaterThan(0);
      const href = await links.first().getAttribute("href");
      const res = await request.get(href!);
      expect(res.status()).toBe(200);
    }
  });

  test("/check/packet renders the full packet with JS off", async ({ page }) => {
    await page.goto(`/check/packet?org=${MEDIUM}`);
    await expect(page.getByTestId("packet-row")).toHaveCount(11);
    await expect(page.getByTestId("packet-total")).toBeVisible();
  });
});

test.describe("slow 3G", () => {
  test.slow();
  async function slow(page: Page) {
    const cdp = await page.context().newCDPSession(page);
    // Chrome DevTools "Slow 3G": 400 ms latency, ~400 kbit/s down, ~400 kbit/s up.
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 400, downloadThroughput: 50_000, uploadThroughput: 50_000 });
  }

  test("/check?amount&fee shows the verdict on slow 3G (server-rendered, no waiting on scripts)", async ({ page }) => {
    await slow(page);
    await page.goto("/check?go=1&amount=1000&fee=40&unit=pct", { waitUntil: "commit" });
    await expect(page.getByTestId("verdict")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "stop");
  });

  test("/es/research shows its downloads on slow 3G", async ({ page }) => {
    await slow(page);
    await page.goto("/es/research", { waitUntil: "commit" });
    await expect(page.getByTestId("downloads")).toBeVisible({ timeout: 60_000 });
  });
});

test.describe("404 and empty states", () => {
  for (const L of [{ lang: "en", prefix: "", h1: /couldn.t find/i, home: "/" }, { lang: "es", prefix: "/es", h1: /no encontramos/i, home: "/es" }] as const) {
    test(`${L.lang}: unknown group page is a friendly 404 with a way back`, async ({ page }) => {
      // The group page streams (partial prerender), so in a production build the browser can get 200 before
      // notFound() runs; curl gets 404. The page itself must still be the friendly not-found page.
      const res = await page.goto(`${L.prefix}/org/${MISSING_ORG}`);
      expect([200, 404]).toContain(res?.status());
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(L.h1);
      await expect(page.locator("main a[href]").filter({ hasText: /.+/ }).last()).toHaveAttribute("href", L.home);
      await basics(page, 375);
    });

    test(`${L.lang}: made-up URL is a friendly 404`, async ({ page }) => {
      const res = await page.goto(`${L.prefix}/no-such-page-here`);
      expect(res?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(L.h1);
    });

    test(`${L.lang}: packet with no group, a bad group, or an unknown group shows the missing card`, async ({ page }) => {
      for (const q of ["", "?org=", "?org=abc<script>", `?org=${MISSING_ORG}`]) {
        await page.goto(`${L.prefix}/check/packet${q}`);
        await expect(page.getByTestId("packet-missing")).toBeVisible();
        await expect(page.getByTestId("packet-missing").getByRole("link")).toHaveAttribute("href", L.home);
        await expectSafetyLines(page, L.lang);
        await basics(page, 375);
      }
    });

    test(`${L.lang}: /check with an empty or silly amount shows a friendly error, not a crash`, async ({ page }) => {
      for (const q of ["?go=1", "?go=1&amount=abc&fee=10", "?go=1&amount=-5&fee=10", "?go=1&amount=1000&fee=999999"]) {
        const res = await page.goto(`${L.prefix}/check${q}`);
        expect(res?.status()).toBe(200);
        await expect(page.getByTestId("check-errors").or(page.getByTestId("check-result"))).toBeVisible();
      }
      // An empty check asks for more instead of guessing a verdict.
      await page.goto(`${L.prefix}/check?go=1`);
      await expect(page.getByTestId("check-result")).toBeVisible();
      await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "unknown");
    });

    test(`${L.lang}: home search with no match shows the no-match message`, async ({ page }) => {
      await page.goto(L.prefix || "/");
      await page.getByRole("searchbox").first().fill("zzqx nothing like this");
      await expect(page.getByTestId("no-match-title")).toBeVisible();
      await basics(page, 375);
    });
  }
});
