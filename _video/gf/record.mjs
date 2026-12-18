// Records the Global FinTech clips (docs/gf/video.ts lists them). Needs: OWED_DATA=live next start -p 3034.
// Run: node _video/gf/record.mjs   → _video/gf/clips/NN-slug.mp4 (+ .webm) and _video/gf/SHOTLIST.md
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
const BASE = "http://localhost:3034", OUT = path.resolve("_video/gf/clips");
const D = { width: 1920, height: 1080 }, P = { width: 390, height: 844 };
const EIN = "770039617";
const w = (p, ms) => p.waitForTimeout(ms);
const CURSOR = `(()=>{const d=document.createElement("div");d.style.cssText="position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:rgba(255,255,255,.85);border:3px solid #1c2420;z-index:2147483647;pointer-events:none";const a=()=>{if(document.body&&!d.isConnected)document.body.appendChild(d)};document.addEventListener("DOMContentLoaded",a);a();window.addEventListener("mousemove",e=>{a();d.style.left=e.clientX+"px";d.style.top=e.clientY+"px"},true)})();`;
const scrollBy = (p, dy, ms = 1600) => p.evaluate(([dist, dur]) => new Promise(r => { const s = scrollY, t0 = performance.now(); const f = n => { const t = Math.min(1, (n - t0) / dur); scrollTo(0, s + dist * (t < .5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2)); t < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }), [dy, ms]);
const scrollTo_ = async (p, sel, ms = 1600) => { const l = p.locator(sel).first(); await l.waitFor({ state: "attached" }); const dy = await l.evaluate(e => e.getBoundingClientRect().top - innerHeight * .15); await scrollBy(p, dy, ms); };
const glide = async (p, sel, click = false) => { const b = await p.locator(sel).first().boundingBox(); if (!b) throw new Error("no box " + sel); await p.mouse.move(b.x + b.width/2, b.y + b.height/2, { steps: 40 }); await w(p, 350); if (click) await p.mouse.click(b.x + b.width/2, b.y + b.height/2); };
const card = (title, lines, foot) => `<body style="margin:0;background:#f4efe4;font-family:Georgia,serif;color:#1c2420;display:flex;align-items:center;justify-content:center;height:100vh"><div style="max-width:1300px;padding:60px"><h1 style="font-size:74px;margin:0 0 36px">${title}</h1>${lines.map(l => `<p style="font-size:42px;line-height:1.35;margin:0 0 18px">${l}</p>`).join("")}<p style="font-size:30px;color:#4a5a50;margin-top:40px">${foot}</p></div></body>`;
const ok = JSON.parse(readFileSync("public-data/live/ok/index.json", "utf8")).totals.confirmed;
const usd = n => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2 });
const CLIPS = [
  ["01-real-group", D, async p => { await p.goto(`${BASE}/org/${EIN}`); await w(p, 3500); await glide(p, '[data-testid="org-totals"]'); await w(p, 3000); await scrollBy(p, 520); await w(p, 3500); await scrollBy(p, 520); await w(p, 3000); }],
  ["02-home-headline", D, async p => { await p.goto(`${BASE}/`); await w(p, 3500); await glide(p, '[data-testid="headline"]'); await w(p, 3500); await scrollBy(p, 500, 1800); await w(p, 3500); }],
  ["03-insights", D, async p => { await p.goto(`${BASE}/insights`); await w(p, 3500); await scrollBy(p, 700, 2000); await w(p, 3500); await scrollBy(p, 700, 2000); await w(p, 3500); await scrollBy(p, 700, 2000); await w(p, 3500); }],
  ["04-check-offer", D, async p => { await p.goto(`${BASE}/check`); await w(p, 2500); await glide(p, "#amount", true); await p.locator("#amount").fill(""); await p.locator("#amount").pressSequentially("1314.20", { delay: 140 }); await glide(p, "#fee", true); await p.locator("#fee").fill(""); await p.locator("#fee").pressSequentially("25", { delay: 160 }); await w(p, 800); await p.locator('input[name="unit"][value="pct"]').check(); await scrollTo_(p, 'button[type="submit"]', 1400); await w(p, 600); await glide(p, 'button[type="submit"]', true); await p.locator('[data-testid="check-result"]').waitFor(); await w(p, 1500); await scrollTo_(p, '[data-testid="check-result"]', 1500); await w(p, 5000); await scrollBy(p, 500, 1600); await w(p, 3500); }],
  ["05-check-phone", P, async p => { await p.goto(`${BASE}/check?go=1&amount=1314.20&fee=25&unit=pct`); await w(p, 3000); await scrollTo_(p, '[data-testid="check-result"]', 1500); await w(p, 4500); await scrollBy(p, 500, 1600); await w(p, 3000); }],
  ["06-research", D, async p => { await p.goto(`${BASE}/method`); await w(p, 2500); await scrollTo_(p, '[data-testid="fresh-test"]', 2200); await w(p, 5000); await p.getByRole("heading", { name: "Limits" }).scrollIntoViewIfNeeded(); await w(p, 5000); }],
  ["07-oklahoma", D, async p => { await p.setContent(card("Oklahoma: a second state", [`${usd(ok.dollars)} reported for ${ok.orgs} groups (${ok.properties} properties)`, "99 of 100 checked pairs right, none wrong (two AI reviewers, not a person)", "Every property size, and no claim status in the file: \u201Creported,\u201D not \u201Cunclaimed\u201D", "In my data only. Not on the site yet."], "State file Oct 29, 2026 \u00B7 IRS list Dec 7, 2026 \u00B7 docs/DATA-NOTES.md")); await w(p, 14000); }],
  ["08-spanish", D, async p => { await p.goto(`${BASE}/es/check?go=1&amount=1314.20&fee=25&unit=pct`); await w(p, 3000); await scrollTo_(p, '[data-testid="check-result"]', 1500); await w(p, 5000); }],
  ["09-close", D, async p => { await p.setContent(card("Built for this competition", ["Owed began at BUILD 4 ALL (Dec 5\u201312). New here, from Dec 17: the offer checker, the where-money-gets-lost page, the research checks.", "AI helped me write the code. The matching and the money math are plain code. The voice is AI.", "For learning only. Not legal or financial advice."], "Check the group. Check the offer. Keep what\u2019s yours.")); await w(p, 12000); }],
];
mkdirSync(OUT, { recursive: true });
const secs = f => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString()) || 0;
const only = (process.env.ONLY ?? "").split(",").filter(Boolean);
const rows = []; let total = 0;
for (const [name, size, run] of CLIPS) {
  if (only.length && !only.some(o => name.startsWith(o))) continue;
  const tmp = mkdtempSync(path.join(tmpdir(), "gf-clip-"));
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: size, recordVideo: { dir: tmp, size }, hasTouch: size === P, isMobile: size === P });
  await ctx.addInitScript(CURSOR);
  const page = await ctx.newPage();
  console.log("recording", name);
  try { await page.mouse.move(size.width * .7, size.height * .6); await run(page); await w(page, 600); } finally {
    const v = page.video(); await ctx.close(); await br.close();
    copyFileSync(await v.path(), path.join(OUT, `${name}.webm`)); rmSync(tmp, { recursive: true, force: true });
  }
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", "0.5", "-i", path.join(OUT, `${name}.webm`), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-an", path.join(OUT, `${name}.mp4`)]);
  const s = secs(path.join(OUT, `${name}.mp4`)); total += s; rows.push(`| ${name} | ${size === P ? "phone 390x844" : "desktop 1920x1080"} | ${s.toFixed(1)}s |`);
}
if (!only.length) writeFileSync("_video/gf/SHOTLIST.md", ["# SHOTLIST — Owed for Global FinTech clips (gf4, Dec 18, 2026)", "", "Made by `_video/gf/record.mjs` from `OWED_DATA=live next start -p 3034`. No sound. Words per clip: docs/gf/VOICEOVER.txt (same order). Cut each clip to its line in the editor.", "", "| Clip | Size | Length |", "|---|---|---|", ...rows, "", `Total raw footage: ${total.toFixed(1)}s. Final video must be 2:30 or less.`, ""].join("\n"));
console.log("done", total.toFixed(1));
