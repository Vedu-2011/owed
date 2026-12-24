import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ viewport: { width: 375, height: 800 } });

async function noSeriousAxe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
}

const LETTERS = {
  en: ["We will never ask for your bank password. Our fee is 8% of $2,000.", "We never ask for your bank password. Reply with your details."],
  es: ["Nunca le pediremos la contraseña de su banco. Nuestra comisión es 8% de $2,000.", "Nunca pedimos la contraseña de su banco. Responda con sus datos."],
} as const;

for (const [lang, path, privacy] of [["en", "/check", "Nothing you paste is saved or sent anywhere"], ["es", "/es/check", "Nada de lo que pegue se guarda"]] as const) {
  test.describe(`letter scanner (${lang})`, () => {
    test("says nothing is stored, and scanning makes no network call", async ({ page }) => {
      await page.goto(path);
      await expect(page.getByTestId("letter-privacy")).toContainText(privacy);
      const calls: string[] = [];
      page.on("request", (r) => calls.push(r.url()));
      await page.getByTestId("letter-sample-scam").click();
      await page.getByTestId("letter-scan").click();
      await expect(page.getByTestId("letter-result")).toBeVisible();
      expect(calls.filter((u) => !u.includes("_rsc=") && !u.includes("/_next/"))).toEqual([]);
      const store = await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length);
      expect(store).toBe(0);
    });

    test("scam letter: marks hits, fills the checker link, verdict is stop", async ({ page }) => {
      await page.goto(path);
      await page.getByTestId("letter-sample-scam").click();
      await expect(page.getByTestId("letter-marked").locator("mark").first()).toBeVisible();
      const kinds = await page.getByTestId("letter-hit").evaluateAll((els) => els.map((e) => e.getAttribute("data-kind")));
      for (const k of ["upfront", "bank", "ssn", "rush", "onlyThem", "signFirst", "saysState", "amount", "feeUsd"]) expect(kinds).toContain(k);
      await page.getByTestId("letter-use").click();
      await expect(page).toHaveURL(/go=1/);
      await expect(page).not.toHaveURL(/Social|password|contrase/i);
      await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "stop");
    });

    test("over-cap letter stops on the fee; fair letter does not stop", async ({ page }) => {
      await page.goto(path);
      await page.getByTestId("letter-sample-overCap").click();
      await page.getByTestId("letter-use").click();
      await expect(page.locator("[data-testid=finding][data-id=fee_over_cap]")).toBeVisible();
      await page.goto(path);
      await page.getByTestId("letter-sample-fair").click();
      await expect(page.getByTestId("letter-use")).toHaveCount(0);
      await page.getByTestId("letter-ask-other").getByRole("radio").last().check();
      await page.getByTestId("letter-use").click();
      await expect(page.getByTestId("verdict")).not.toHaveAttribute("data-verdict", "stop");
    });

    test("a denied sign that is asked for later: asks first, then stops on yes", async ({ page }) => {
      await page.goto(path);
      const [honest, tricky] = LETTERS[lang];
      await page.getByTestId("letter-input").fill(honest);
      await page.getByTestId("letter-scan").click();
      await page.getByTestId("letter-ask-bank").getByRole("radio").last().check();
      await expect(page.getByTestId("letter-use")).toHaveCount(0);
      await page.getByTestId("letter-ask-other").getByRole("radio").last().check();
      await expect(page.getByTestId("letter-use")).toHaveAttribute("href", /^(?!.*bank=1)/);
      await page.getByTestId("letter-input").fill(tricky);
      await page.getByTestId("letter-scan").click();
      await expect(page.getByTestId("letter-status")).toContainText("1");
      await expect(page.getByTestId("letter-ask-wait")).toBeVisible();
      await expect(page.getByTestId("letter-use")).toHaveCount(0);
      await expect(page.getByTestId("letter-ask-other")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
      await noSeriousAxe(page);
      await page.getByTestId("letter-ask-bank").getByRole("radio").first().check();
      await page.getByTestId("letter-use").click();
      await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "stop");
    });

    test("a letter with none of my words: one question, and a yes opens the rest", async ({ page }) => {
      await page.goto(path);
      await page.getByTestId("letter-input").fill("Bring the blue thing to the man by the fountain.");
      await page.getByTestId("letter-scan").click();
      await expect(page.getByTestId("letter-nothing")).toBeVisible();
      await expect(page.getByTestId("letter-use")).toHaveCount(0);
      await expect(page.getByTestId("letter-ask").locator("fieldset")).toHaveCount(1);
      await page.getByTestId("letter-ask-other").getByRole("radio").first().check();
      await expect(page.getByTestId("letter-ask").locator("fieldset")).toHaveCount(8);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
      await noSeriousAxe(page);
      await page.getByTestId("letter-ask-upfront").getByRole("radio").first().check();
      await page.getByTestId("letter-use").click();
      await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "stop");
    });

    test("the skip link shows above the header", async ({ page }) => {
      await page.goto(path);
      const skip = page.locator('a[href="#main"]');
      await skip.focus();
      const onTop = await skip.evaluate((a) => {
        const r = a.getBoundingClientRect();
        return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === a;
      });
      expect(onTop).toBe(true);
    });

    test("fits a phone and passes axe", async ({ page }) => {
      await page.goto(path);
      await page.getByTestId("letter-sample-scam").click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
      await noSeriousAxe(page);
    });
  });
}
