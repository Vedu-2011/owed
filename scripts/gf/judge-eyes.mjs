// Judge-eyes sweep: open every link in docs/gf/DEVPOST-FINAL-PACK.md logged out, at 390x844 and 1440x900.
// Records status, a first-screen screenshot and simple checks. Run: node scripts/gf/judge-eyes.mjs [outDir]
// No sound: speechSynthesis is replaced with a no-op before any page script runs.
import { chromium } from "playwright";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";

const OUT = process.argv[2] ?? "_shots/judge-eyes";
const PACK = readFileSync("docs/gf/DEVPOST-FINAL-PACK.md", "utf8");
const SIZES = [
  { name: "phone", width: 390, height: 844, mobile: true },
  { name: "laptop", width: 1440, height: 900, mobile: false },
];
const SETTLE_MS = 3000;

const links = [
  ...new Set(
    [...PACK.matchAll(/https?:\/\/[^\s)<>"`\]]+/g)].map((m) => m[0].replace(/[.,;:]+$/, "")),
  ),
];

const slug = (u) =>
  u.replace(/^https?:\/\//, "").replace(/[^a-z0-9]+/gi, "-").replace(/-+$/, "").slice(0, 90);

async function checkPage(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const overflowX = doc.scrollWidth - window.innerWidth;
    const text = document.body?.innerText ?? "";
    const placeholders = (text.match(/\[[^\]\n]{0,40}\]|\{\{[^}]*\}\}|TODO|TBD|lorem/gi) ?? []).slice(0, 5);
    const loading = (text.match(/\b(loading|cargando)\b[.…]*/gi) ?? []).slice(0, 3);
    const nan = (text.match(/\bNaN\b|\bundefined\b|\$-?0\.00\b|\bnull\b/g) ?? []).slice(0, 5);
    const clipped = [];
    for (const el of document.querySelectorAll("h1,h2,h3,p,a,button,li,td,th,span,label")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const cs = getComputedStyle(el);
      if (r.right > window.innerWidth + 1 && cs.position !== "fixed") {
        // ignore elements inside a horizontally scrolling container
        let p = el.parentElement, scroller = false;
        while (p) { const s = getComputedStyle(p); if (/(auto|scroll|hidden)/.test(s.overflowX)) { scroller = true; break; } p = p.parentElement; }
        if (!scroller) clipped.push((el.textContent ?? "").trim().slice(0, 50));
      }
      if (clipped.length >= 5) break;
    }
    const h1 = [...document.querySelectorAll("h1")].map((h) => h.textContent?.trim().slice(0, 80));
    return { overflowX, placeholders, loading, nan, clipped, h1, title: document.title, lang: doc.lang };
  });
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ headless: true });
const rows = [];
for (const url of links) {
  for (const size of SIZES) {
    const ctx = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.mobile,
      hasTouch: size.mobile,
      deviceScaleFactor: 1,
    });
    await ctx.addInitScript(() => {
      try {
        Object.defineProperty(window, "speechSynthesis", {
          value: { speak() {}, cancel() {}, pause() {}, resume() {}, getVoices: () => [], speaking: false, pending: false, paused: false, addEventListener() {}, removeEventListener() {} },
          configurable: true,
        });
      } catch {}
    });
    const page = await ctx.newPage();
    page.on("dialog", (d) => d.dismiss().catch(() => {}));
    const row = { url, size: size.name };
    const t0 = Date.now();
    try {
      const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
      row.status = res?.status() ?? 0;
      row.finalUrl = page.url();
      const ct = res?.headers()["content-type"] ?? "";
      row.contentType = ct.split(";")[0];
      await page.waitForTimeout(SETTLE_MS);
      row.ms = Date.now() - t0;
      if (ct.includes("text/html")) Object.assign(row, await checkPage(page));
      const file = `${OUT}/${slug(url)}--${size.name}.png`;
      await page.screenshot({ path: file, fullPage: false });
      row.shot = file;
    } catch (e) {
      row.error = String(e).slice(0, 200);
    }
    rows.push(row);
    console.log(JSON.stringify(row));
    await ctx.close();
  }
}
await browser.close();
writeFileSync(`${OUT}/results.json`, JSON.stringify(rows, null, 2));
