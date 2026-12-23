// Walks the "Try it in 60 seconds" path like a judge, timed, EN and ES, phone and laptop, logged out:
// home → type the example name → pick it → see the money → open the claim kit → open the board note → next step (ClaimIt link).
// Then the pack's own Try-it links: offer check → claim packet → insights → extension.
// Run: node scripts/gf/judge-eyes-walk.mjs [baseUrl] [outDir]. No sound (speechSynthesis stubbed).
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = (process.argv[2] ?? "https://owed-ashen.vercel.app").replace(/\/$/, "");
const OUT = process.argv[3] ?? "_shots/judge-eyes/walk";
const NAME = "somis";
const SIZES = [
  { name: "phone", width: 390, height: 844, mobile: true },
  { name: "laptop", width: 1440, height: 900, mobile: false },
];
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const results = [];
for (const lang of ["en", "es"]) {
  for (const size of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, isMobile: size.mobile, hasTouch: size.mobile });
    await ctx.addInitScript(() => {
      try { Object.defineProperty(window, "speechSynthesis", { value: { speak() {}, cancel() {}, getVoices: () => [] }, configurable: true }); } catch {}
    });
    const page = await ctx.newPage();
    const tag = `${lang}-${size.name}`;
    const steps = [];
    const t0 = Date.now();
    const mark = async (step, fn) => {
      const s = Date.now();
      try {
        const note = await fn();
        steps.push({ step, ok: true, ms: Date.now() - s, note });
      } catch (e) {
        steps.push({ step, ok: false, ms: Date.now() - s, note: String(e).split("\n")[0].slice(0, 200) });
        throw e;
      } finally {
        await page.screenshot({ path: `${OUT}/${tag}-${String(steps.length).padStart(2, "0")}-${step}.png` }).catch(() => {});
      }
    };
    try {
      await mark("home", async () => { await page.goto(`${BASE}${lang === "es" ? "/es" : "/"}`); return page.title(); });
      await mark("type-name", async () => {
        const box = page.getByRole("searchbox").or(page.locator("form[role=search] input")).first();
        await box.click();
        await box.pressSequentially(NAME, { delay: 60 });
        const hit = page.getByTestId("search-results").getByText(/SOMIS CHRISTIAN COMMUNITY CHURCH/).first();
        await hit.waitFor({ timeout: 8000 });
        await hit.click();
        return "picked";
      });
      await mark("found-money", async () => {
        const m = page.getByTestId("action-money").first();
        await m.waitFor({ timeout: 8000 });
        await m.scrollIntoViewIfNeeded();
        return (await page.getByTestId("action-card").first().innerText()).split("\n")[0];
      });
      const kitHref = await page.getByTestId("packet-link").first().getAttribute("href");
      const noteHref = await page.getByTestId("action-note").first().getAttribute("href");
      const claimHref = await page.getByTestId("action-claimit").first().getAttribute("href");
      await mark("claim-kit", async () => {
        await page.getByTestId("packet-link").first().click();
        await page.waitForURL(/\/check\/packet/, { timeout: 10000 });
        await page.waitForLoadState("domcontentloaded");
        return `${kitHref} · h1=${await page.locator("h1").first().innerText()}`;
      });
      await mark("board-note", async () => {
        await page.goBack();
        await page.getByTestId("action-note").first().waitFor({ timeout: 8000 }).catch(() => {});
        // After going back the search card may be gone; open the note link directly if so.
        if (await page.getByTestId("action-note").count()) await page.getByTestId("action-note").first().click();
        else await page.goto(`${BASE}${noteHref}`);
        await page.waitForURL(/#board-note/, { timeout: 10000 });
        const note = page.locator("#board-note");
        await note.waitFor({ timeout: 8000 });
        const box = await note.boundingBox();
        const inView = box && box.y < size.height && box.y + box.height > 0;
        return `${noteHref} · in view=${inView} · ${(await note.innerText()).split("\n")[0].slice(0, 80)}`;
      });
      await mark("next-step", async () => {
        const r = await ctx.request.head(claimHref).catch(() => null);
        return `${claimHref} · ${r ? r.status() : "no answer"}`;
      });
    } catch {}
    results.push({ tag, totalMs: Date.now() - t0, steps });
    console.log(JSON.stringify({ tag, totalMs: Date.now() - t0, steps }));
    await ctx.close();
  }
}
await browser.close();
writeFileSync(`${OUT}/walk.json`, JSON.stringify(results, null, 2));
