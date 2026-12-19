import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

/** A published group with exactly one Confirmed property. Its name is read from the public file at run time. */
export const EIN = "954651698";
export function groupName(ein = EIN): string {
  const d = JSON.parse(readFileSync(`public-data/live/orgs/${ein}.json`, "utf8"));
  return d.org.name as string;
}

/** Page-level checks every flow ends with: axe 0 serious/critical, one h1, one main, named controls, no sideways scroll. */
export async function basics(page: Page, width: number) {
  const axe = await new AxeBuilder({ page }).analyze();
  const bad = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("main")).toHaveCount(1);
  const unnamed = await page.evaluate(() =>
    [...document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea")]
      .filter((el) => {
        const e = el as HTMLElement;
        if (e.offsetParent === null && getComputedStyle(e).position !== "fixed") return false;
        const label = (e.getAttribute("aria-label") ?? "") || (e.getAttribute("aria-labelledby") ? "x" : "") || e.innerText || (e as HTMLInputElement).value ||
          ((e as HTMLInputElement).labels?.length ? "x" : "") || e.querySelector("img[alt]:not([alt=''])")?.getAttribute("alt") || e.getAttribute("title") || "";
        return !label.trim();
      })
      .map((el) => el.outerHTML.slice(0, 100)),
  );
  expect(unnamed).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  expect(await page.evaluate(() => [...document.images].filter((i) => !i.hasAttribute("alt")).length)).toBe(0);
  void width;
}

/** The element that has keyboard focus must show a visible outline or ring. */
export async function focusIsVisible(page: Page) {
  const shown = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) return false;
    const s = getComputedStyle(el);
    return (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (s.boxShadow !== "none" && s.boxShadow !== "") || !!el.closest("[class*=focus-within]");
  });
  expect(shown).toBe(true);
}
