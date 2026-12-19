// Records the Global FinTech clips (docs/gf/video.ts lists them). Needs: OWED_DATA=live next start -p 3036.
// Run: node _video/gf/record.mjs   → _video/gf/clips/NN-slug.mp4 (+ .webm) and _video/gf/SHOTLIST.md
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { findings } from "../../docs/gf/video.ts";
const BASE = "http://localhost:3036", OUT = path.resolve("_video/gf/clips");
const D = { width: 1920, height: 1080 }, P = { width: 390, height: 844 };
const EIN = "770039617";
const w = (p, ms) => p.waitForTimeout(ms);
const CURSOR = `(()=>{const d=document.createElement("div");d.style.cssText="position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:rgba(255,255,255,.85);border:3px solid #1c2420;z-index:2147483647;pointer-events:none";const a=()=>{if(document.body&&!d.isConnected)document.body.appendChild(d)};document.addEventListener("DOMContentLoaded",a);a();window.addEventListener("mousemove",e=>{a();d.style.left=e.clientX+"px";d.style.top=e.clientY+"px"},true)})();`;
const scrollBy = (p, dy, ms = 1600) => p.evaluate(([dist, dur]) => new Promise(r => { const s = scrollY, t0 = performance.now(); const f = n => { const t = Math.min(1, (n - t0) / dur); scrollTo(0, s + dist * (t < .5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2)); t < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }), [dy, ms]);
const scrollTo_ = async (p, sel, ms = 1600) => { const l = p.locator(sel).first(); await l.waitFor({ state: "attached" }); const dy = await l.evaluate(e => e.getBoundingClientRect().top - innerHeight * .15); await scrollBy(p, dy, ms); };
const glide = async (p, sel, click = false) => { const b = await p.locator(sel).first().boundingBox(); if (!b) throw new Error("no box " + sel); await p.mouse.move(b.x + b.width/2, b.y + b.height/2, { steps: 40 }); await w(p, 350); if (click) await p.mouse.click(b.x + b.width/2, b.y + b.height/2); };
const card = (title, lines, foot) => `<body style="margin:0;background:#f4efe4;font-family:Georgia,serif;color:#1c2420;display:flex;align-items:center;justify-content:center;height:100vh"><div style="max-width:1300px;padding:60px"><h1 style="font-size:74px;margin:0 0 36px">${title}</h1>${lines.map(l => `<p style="font-size:42px;line-height:1.35;margin:0 0 18px">${l}</p>`).join("")}<p style="font-size:30px;color:#4a5a50;margin-top:40px">${foot}</p></div></body>`;
const png = f => "data:image/png;base64," + readFileSync(f).toString("base64");
const pic = f => `<body style="margin:0;background:#faf8f2;height:100vh;display:flex;align-items:center;justify-content:center"><img src="${png(f)}" style="width:100%;height:100%;object-fit:contain"></body>`;
const F = findings();
const CLIPS = [
  ["00-title", D, async p => { await p.setContent(pic("docs/gf/gallery-cards/01-problem.png")); await w(p, 5000); }],
  ["01-real-group", D, async p => { await p.goto(`${BASE}/org/${EIN}`); await w(p, 3500); await glide(p, '[data-testid="org-totals"]'); await w(p, 3000); await scrollBy(p, 520); await w(p, 3000); }],
  ["02-home-headline", D, async p => { await p.goto(`${BASE}/`); await w(p, 3500); await glide(p, '[data-testid="headline"]'); await w(p, 3500); await scrollBy(p, 500, 1800); await w(p, 3500); }],
  ["03-insights", D, async p => { await p.goto(`${BASE}/insights`); await w(p, 3500); await scrollBy(p, 700, 2000); await w(p, 3500); await scrollBy(p, 700, 2000); await w(p, 3500); }],
  ["04-check-offer", D, async p => { await p.goto(`${BASE}/check`); await w(p, 1200); await scrollTo_(p, "#amount", 900); await glide(p, "#amount", true); await p.locator("#amount").fill(""); await p.locator("#amount").pressSequentially("1314.20", { delay: 90 }); await glide(p, "#fee", true); await p.locator("#fee").fill(""); await p.locator("#fee").pressSequentially("25", { delay: 100 }); await w(p, 500); await p.locator('input[name="unit"][value="pct"]').check(); await scrollTo_(p, '[data-testid="check-form"] button[type="submit"]', 1000); await w(p, 400); await glide(p, '[data-testid="check-form"] button[type="submit"]', true); await p.locator('[data-testid="check-result"]').waitFor(); await w(p, 800); await scrollTo_(p, '[data-testid="check-result"]', 1200); await w(p, 4500); }],
  ["05-letter-reply", D, async p => { await p.goto(`${BASE}/check`); await w(p, 1000); await scrollTo_(p, '[data-testid="letter-scanner"]', 1000); await w(p, 500); await glide(p, '[data-testid="letter-sample-overCap"]', true); await w(p, 700); await glide(p, '[data-testid="letter-scan"]', true); await p.locator('[data-testid="letter-result"]').waitFor(); await w(p, 500); await scrollTo_(p, '[data-testid="letter-marked"]', 1000); await w(p, 3000); await glide(p, '[data-testid="letter-use"]', true); await p.locator('[data-testid="reply-text"]').waitFor({ timeout: 20000 }); await w(p, 600); await scrollTo_(p, '[data-testid="reply-writer"]', 1000); await w(p, 3500); }],
  ["06-check-phone", P, async p => { await p.goto(`${BASE}/check?go=1&amount=1314.20&fee=25&unit=pct`); await w(p, 3000); await scrollTo_(p, '[data-testid="check-result"]', 1500); await w(p, 3500); }],
  ["07-research", D, async p => { await p.goto(`${BASE}/research`); await w(p, 2500); await scrollTo_(p, '[data-testid="checks-table"]', 2200); await w(p, 4500); await scrollTo_(p, '[data-testid="left-behind"]', 2200); await w(p, 4500); await scrollTo_(p, '[data-testid="downloads"]', 2200); await w(p, 3500); }],
  ["08-findings", D, async p => { await p.setContent(card("Two more checks", [`<b>Rural vs urban counties:</b> no clear difference. Rate ratio ${F.county.rr.toFixed(2)} (range ${F.county.lo.toFixed(2)} to ${F.county.hi.toFixed(2)}). The range crosses 1.`, `<b>Looser matching rules:</b> point to about ${F.looserMoney} more (${F.looserPct}% on top). One property is a third of it, so I do <b>not</b> add it to the headline.`], "From my reports: analysis/county and analysis/recall-variant. AI reviewers, not a person. Not added to any total.")); await w(p, 12000); }],
  ["09-oklahoma", D, async p => { await p.goto(`${BASE}/ok`); await w(p, 3500); await glide(p, '[data-testid="ok-total"]'); await w(p, 4500); await scrollBy(p, 600, 1800); await w(p, 3000); }],
  ["10-spanish", D, async p => { await p.goto(`${BASE}/es/check?go=1&amount=1314.20&fee=25&unit=pct`); await w(p, 3000); await scrollTo_(p, '[data-testid="check-result"]', 1500); await w(p, 4000); }],
  ["11-close", D, async p => { await p.setContent(pic("docs/gf/gallery-cards/06-before-after.png")); await w(p, 20000); }],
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
if (!only.length) writeFileSync("_video/gf/SHOTLIST.md", ["# SHOTLIST — Owed for Global FinTech clips (gf4, Dec 18, 2026)", "", "Made by `_video/gf/record.mjs` from `OWED_DATA=live next start -p 3036`. No sound. Words per clip: docs/gf/VOICEOVER.txt (same order). Cut each clip to its line in the editor.", "", "| Clip | Size | Length |", "|---|---|---|", ...rows, "", `Total raw footage: ${total.toFixed(1)}s. Final video must be 2:30 or less.`, ""].join("\n"));
console.log("done", total.toFixed(1));
