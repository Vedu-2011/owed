// Usage: BASE_URL=http://localhost:3030 node tests/ui/polish-audit.mjs  (dev server must be running)
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const base = process.env.BASE_URL ?? "http://localhost:3030";
const pages = ["/", "/check", "/check/packet", "/insights", "/research", "/explore", "/ok", "/org/FIC-001", "/es", "/es/check", "/es/insights", "/es/research", "/es/explore", "/es/org/FIC-001"];
const browser = await chromium.launch();
for (const width of [375, 1440]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" }); const page = await ctx.newPage();
  for (const p of pages) {
    await page.goto(base + p, { waitUntil: "load", timeout: 240000 });
    await page.waitForTimeout(1200);
    const info = await page.evaluate((w) => {
      const wide = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > w + 1 && !e.closest("[data-scroll],.overflow-x-auto,.overflow-auto"); }).slice(0, 4).map((e) => e.tagName + "." + String(e.className).slice(0, 60) + " " + Math.round(e.getBoundingClientRect().right));
      const tables = [...document.querySelectorAll("table")].filter((t) => !t.closest(".overflow-x-auto,.overflow-auto,[data-scroll]") && t.getBoundingClientRect().right > w).length;
      const small = [...document.querySelectorAll("a,button")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 24 && getComputedStyle(e).display !== "inline"; }).length;
      return { scrollW: document.documentElement.scrollWidth, wide, tables, small };
    }, width);
    const ax = (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.impact}:${v.id}(${v.nodes.length})`);
    console.log(width, p, JSON.stringify(info), ax.join(" "));
  }
  await page.close();
}
await browser.close();
