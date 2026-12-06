// /label in a real browser against a dev server whose DATA_DIR holds MADE-UP pairs (never the real bench files).
import { readFile, rename } from "node:fs/promises";
import path from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const bench = path.join(process.env.DATA_DIR ?? "", "bench");
const SHOT_DIR = process.env.SHOT_DIR;

test.beforeAll(async () => {
  test.skip(!process.env.DATA_DIR, "needs DATA_DIR (a folder with made-up bench/to-label.json)");
  const pairs = JSON.parse(await readFile(path.join(bench, "to-label.json"), "utf8"));
  if (pairs.madeUp !== true) throw new Error("Refusing to run: DATA_DIR/bench/to-label.json is not made-up data");
  await rename(path.join(bench, "labels.json"), path.join(bench, `labels.before-test.${Date.now()}.json`)).catch(() => undefined);
});

async function key(): Promise<string> {
  return (await readFile(path.join(bench, ".label-key"), "utf8")).trim();
}

test("without the key the page never shows the tool", async ({ page }) => {
  await page.goto("/label");
  await expect(page.getByRole("heading", { name: "Open your private label link" })).toBeVisible();
  await expect(page.getByTestId("pair")).toHaveCount(0);
});

test("answer with a key, click, undo, ignore held keys, resume after reload", async ({ page }) => {
  await page.goto(`/label?key=${await key()}`);
  const pair = page.getByTestId("pair");
  await expect(pair).toHaveAttribute("data-pair-id", "S001");
  await page.keyboard.press("1");
  await expect(pair).toHaveAttribute("data-pair-id", "S002");
  await expect(page.getByTestId("status")).toContainText("Next pair");
  await page.getByRole("button", { name: /Different/ }).click();
  await expect(pair).toHaveAttribute("data-pair-id", "S003");
  await page.keyboard.press("u");
  await expect(pair).toHaveAttribute("data-pair-id", "S002");
  await page.evaluate(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "1", repeat: true })));
  await page.waitForTimeout(400);
  await expect(pair).toHaveAttribute("data-pair-id", "S002");
  await page.reload();
  await expect(pair).toHaveAttribute("data-pair-id", "S002");
  await expect(page.getByTestId("progress-text")).toHaveText("2 of 30");
  const saved = JSON.parse(await readFile(path.join(bench, "labels.json"), "utf8"));
  expect(saved.labels.map((entry: { id: string; answer: string }) => [entry.id, entry.answer])).toEqual([["S001", "same"]]);
});

for (const width of [375, 1440]) {
  test(`/label @${width}: no serious axe issues`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/label?key=${await key()}`);
    await expect(page.getByTestId("pair")).toBeVisible();
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
    // The phone links carry the key: mask them so a key never ends up in a picture.
    if (SHOT_DIR) {
      await page.screenshot({ path: `${SHOT_DIR}/label-${width}.png`, fullPage: true, mask: [page.getByTestId("phone-links")] });
    }
  });
}
