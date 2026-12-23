import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PHONE = { width: 375, height: 800 };

async function noSeriousAxe(page: import("@playwright/test").Page) {
  const r = await new AxeBuilder({ page }).analyze();
  const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
}

test.describe("/check (English)", () => {
  test.use({ viewport: PHONE });

  test("fill, submit, see a stop with the law cited and what you keep", async ({ page }) => {
    await page.goto("/check");
    await expect(page.getByRole("heading", { level: 1, name: "Is this offer fair?" })).toBeVisible();
    await page.getByLabel("How much money is it?").fill("2,000");
    await page.getByLabel("What fee do they want?").fill("15");
    await page.getByLabel("Asked for money up front, before you get paid").check();
    await page.getByRole("button", { name: "Check this offer" }).click();
    await expect(page).toHaveURL(/go=1/);
    await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "stop");
    await expect(page.locator('[data-testid=finding][data-id=fee_over_cap]')).toContainText("no more than 10%");
    await expect(page.locator('[data-testid=finding][data-id=fee_over_cap]')).toContainText("§1582");
    await expect(page.locator('[data-testid=finding][data-id=upfront]')).toBeVisible();
    await expect(page.getByTestId("keep-yourself")).toHaveText("$2,000.00");
    await expect(page.getByTestId("keep-finder")).toHaveText("$1,700.00");
    await expect(page.getByTestId("keep-cap")).toHaveText("$1,800.00");
    await expect(page.getByTestId("claim-link")).toHaveAttribute("href", "/claim");
    await expect(page.getByTestId("check-safety")).toHaveText("Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.");
    await expect(page.getByTestId("not-advice")).toHaveText("For learning and checking only. Not financial or legal advice.");
    // the form remembers what was typed
    await expect(page.getByLabel("What fee do they want?")).toHaveValue("15");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    await noSeriousAxe(page);
  });

  test("keyboard only: tab to fields, tick a box with space, submit with Enter", async ({ page }) => {
    await page.goto("/check");
    await page.getByLabel("How much money is it?").focus();
    await page.keyboard.type("1000");
    await page.keyboard.press("Tab");
    await page.keyboard.type("10");
    await page.getByLabel("Said only they can claim the money").focus();
    await page.keyboard.press("Space");
    await page.getByLabel("What fee do they want?").press("Enter");
    await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "stop");
    await expect(page.locator('[data-testid=finding][data-id=onlyThem]')).toBeVisible();
    await expect(page.locator('[data-testid=finding][data-id=fee_at_cap]')).toBeVisible();
  });

  test("?amount= prefills without showing results; bad input shows a friendly fix", async ({ page }) => {
    await page.goto("/check?amount=1234.56");
    await expect(page.getByLabel("How much money is it?")).toHaveValue("1234.56");
    await expect(page.getByTestId("check-result")).toHaveCount(0);
    await noSeriousAxe(page);
    await page.goto("/check?go=1&amount=lots&fee=5");
    await expect(page.getByTestId("check-errors")).toContainText("The amount should be a number");
  });
});

test.describe("/es/check (Spanish)", () => {
  test.use({ viewport: PHONE });

  test("llenar, enviar, ver resultados en español", async ({ page }) => {
    await page.goto("/es/check");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByRole("heading", { level: 1, name: "¿Es justa esta oferta?" })).toBeVisible();
    await page.getByLabel("¿Cuánto dinero es?").fill("500");
    await page.getByLabel("¿Qué comisión piden?").fill("100");
    await page.getByLabel("monto en dólares ($)").check();
    await page.getByLabel("Pidieron su usuario o contraseña del banco").check();
    await page.getByRole("button", { name: "Revisar esta oferta" }).click();
    await expect(page).toHaveURL(/\/es\/check\?go=1/);
    await expect(page.getByTestId("verdict")).toHaveText("Alto. Esta comisión pasa del límite del 10% de California.");
    await expect(page.locator('[data-testid=finding][data-id=fee_over_cap]')).toContainText("Piden 20%");
    await expect(page.locator('[data-testid=finding][data-id=bank]')).toContainText("Nunca se los dé");
    await expect(page.getByTestId("keep-finder")).toHaveText("$400.00");
    await expect(page.getByTestId("claim-link")).toHaveAttribute("href", "/es/claim");
    await expect(page.getByTestId("not-advice")).toHaveText("Solo para aprender y revisar. No es consejo financiero ni legal.");
    await noSeriousAxe(page);
  });
});

test("desktop 1440: no sideways scroll and axe clean on a result", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/check?go=1&amount=2000&fee=8&rush=1&ssn=1");
  await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "careful");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
  await noSeriousAxe(page);
});

test.describe("verdict is in the first HTML (no JavaScript, no button)", () => {
  test.use({ javaScriptEnabled: false });
  test("EN: link with amount + fee shows the verdict, caveat and cap wording", async ({ page }) => {
    await page.goto("/check?amount=2000&fee=15");
    await expect(page.getByTestId("verdict")).toHaveText("Stop. This fee is over California's 10% limit.");
    await expect(page.getByTestId("verdict-caveat")).toContainText("probate");
    await expect(page.getByTestId("check-finder-note")).toContainText("up to 10%");
    await expect(page.getByLabel("What fee do they want?")).toHaveValue("15");
  });
  test("EN: org= is kept in the form on resubmit", async ({ page }) => {
    await page.goto("/check?amount=2000&fee=5&org=954651698");
    await expect(page.locator("input[name=org]")).toHaveValue("954651698");
  });
  test("ES: verdict in first HTML and the safety line appears once", async ({ page }) => {
    await page.goto("/es/check?amount=500&fee=10&bank=1");
    await expect(page.getByTestId("verdict")).toBeVisible();
    await expect(page.getByText("Nunca le pague a nadie para reclamar.")).toHaveCount(1);
  });
});
