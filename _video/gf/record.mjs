// Records the Global FinTech clips for video v3 (docs/gf/video.ts lists them, same order). Needs: OWED_DATA=live next start -p 3036.
// Run: node _video/gf/record.mjs   → _video/gf/clips/NN-slug.mp4 (+ .webm) and _video/gf/SHOTLIST.md   (ONLY=00,02 records some)
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { buildClips } from "../../docs/gf/video.ts";
const BASE = process.env.BASE_URL ?? "http://localhost:3036", OUT = path.resolve("_video/gf/clips");
const D = { width: 1440, height: 810 }, P = { width: 390, height: 844 }; // desktop recorded at 1440x810; make-video.mjs scales it to 1080p so text reads bigger
const OFFER = "amount=1314.20&fee=25&unit=pct";
// The home page draws a 3D check. Playwright's own Chromium (never Chrome) in new headless mode can use the Mac's GPU, so it stays smooth on a busy CPU. No sound.
const GPU = { channel: "chromium", args: ["--use-angle=metal", "--ignore-gpu-blocklist", "--mute-audio"] };
const w = (p, ms) => p.waitForTimeout(ms);
const CURSOR = `(()=>{const d=document.createElement("div");d.id="fake-cursor";d.style.cssText="position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:rgba(255,255,255,.85);border:3px solid #1c2420;z-index:2147483647;pointer-events:none";const a=()=>{if(document.body&&!d.isConnected)document.body.appendChild(d)};document.addEventListener("DOMContentLoaded",a);a();window.addEventListener("mousemove",e=>{a();d.style.left=e.clientX+"px";d.style.top=e.clientY+"px"},true)})();`;
const scrollBy = (p, dy, ms = 1600) => p.evaluate(([dist, dur]) => new Promise(r => { const s = scrollY, t0 = performance.now(); const f = n => { const t = Math.min(1, (n - t0) / dur); scrollTo(0, s + dist * (t < .5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2)); t < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }), [dy, ms]);
const scrollTo_ = async (p, sel, ms = 1600, at = .15) => { const l = p.locator(sel).first(); await l.waitFor({ state: "attached" }); const dy = await l.evaluate((e, k) => e.getBoundingClientRect().top - innerHeight * k, at); await scrollBy(p, dy, ms); };
const glide = async (p, sel, click = false, steps = 40) => { const b = await p.locator(sel).first().boundingBox(); if (!b) throw new Error("no box " + sel); await p.mouse.move(b.x + b.width/2, b.y + b.height/2, { steps }); await w(p, 300); if (click) await p.mouse.click(b.x + b.width/2, b.y + b.height/2); };
// Zoom (P3): scale the page around an element's centre with a CSS transition, so the key number fills the frame.
const zoom = (p, sel, scale, ms = 1400) => p.locator(sel).first().evaluate((e, [s, d]) => new Promise(r => { const b = e.getBoundingClientRect(), h = document.documentElement; h.style.transformOrigin = `${b.left + b.width / 2}px ${b.top + b.height / 2 + scrollY}px`; h.style.transition = `transform ${d}ms cubic-bezier(.4,0,.2,1)`; h.style.transform = `scale(${s})`; const c = document.getElementById("fake-cursor"); if (c) c.style.opacity = "0"; setTimeout(r, d); }), [scale, ms]);
const png = f => "data:image/png;base64," + readFileSync(f).toString("base64");
const pic = f => `<body style="margin:0;background:#0A4A30;height:100vh;display:flex;align-items:center;justify-content:center"><img src="${png(f)}" style="width:100%;height:100%;object-fit:contain"></body>`;
const END = `<body style="margin:0;background:#0A4A30;color:#fff;font-family:Helvetica,Arial,sans-serif;height:100vh;display:flex;align-items:center;justify-content:center"><div style="text-align:center"><p style="font-size:44px;margin:0 0 28px;color:#FBEFD3;font-weight:600">Owed</p><p style="font-size:112px;font-weight:700;margin:0;letter-spacing:-1px">owed-ashen.vercel.app</p><p style="font-size:40px;margin:36px 0 0">Free. No sign-up. English and Spanish.</p><p style="display:inline-block;margin-top:56px;font-size:34px;font-weight:600;background:#FBEFD3;color:#0A4A30;padding:16px 34px;border-radius:999px">Winner: Best Education &amp; Social Impact, BUILD 4 ALL</p></div></body>`;
const SLUGS = buildClips().map(c => c.slug);
const CLIPS = [
  // Home (Dec 23 look): type "somis" → the action card (money + claim kit ready) → "Got a finder's offer? Check it" → 25% → Stop. About 16.5 s raw; make-video speeds it up about 1.3x to fit his 12 s line (cap 2x).
  ["00-open", D, async p => {
    await p.goto(`${BASE}/`); await p.locator('form[data-ready="true"]').waitFor(); await w(p, 1300); // the total counts up first
    await glide(p, 'input[name="q"]', true, 12);
    await p.locator('input[name="q"]').first().pressSequentially("somis", { delay: 70 });
    await p.locator('[data-testid="action-card"]').waitFor(); await w(p, 150);
    await scrollTo_(p, '[data-testid="action-card"]', 700, .13); await w(p, 700);
    await glide(p, '[data-testid="packet-link"]', false, 14); await w(p, 700);
    await scrollTo_(p, '[data-testid="action-offer"]', 450, .5); await glide(p, '[data-testid="action-offer"]', true, 10);
    await p.locator("#fee").waitFor(); await w(p, 200);
    await scrollTo_(p, "#fee", 450, .35); await glide(p, "#fee", true, 8); await p.locator("#fee").fill(""); await p.locator("#fee").pressSequentially("25", { delay: 80 });
    await p.locator('input[name="unit"][value="pct"]').check();
    await scrollTo_(p, '[data-testid="check-form"] button[type="submit"]', 350, .6); await glide(p, '[data-testid="check-form"] button[type="submit"]', true, 8);
    await p.locator('[data-testid="verdict-box"]').waitFor(); await w(p, 150);
    await scrollTo_(p, '[data-testid="verdict-box"]', 500, .14); await w(p, 1700);
  }],
  ["01-verdict", D, async p => { await p.goto(`${BASE}/check?go=1&${OFFER}`); await w(p, 600); await scrollTo_(p, '[data-testid="verdict-box"]', 600, .12); await w(p, 800); await zoom(p, '[data-testid="keep-line"]', 1.45, 1800); await w(p, 6000); }],
  // Hero with the total + CONFIRMED stamp, slow scroll to "The middle group is owed $1,450. Half are owed less.", then on to "Money near you".
  ["02-home-headline", D, async p => { await p.goto(`${BASE}/`); await w(p, 7000); await scrollTo_(p, '[data-testid="half-line"]', 3000, .4); await w(p, 3600); await scrollTo_(p, "#near-you", 1600, .2); await w(p, 2500); }],
  ["03-insights", D, async p => { await p.goto(`${BASE}/insights`); await w(p, 3000); await scrollBy(p, 700, 2000); await w(p, 3500); await scrollBy(p, 700, 2000); await w(p, 3500); }],
  ["04-letter-reply", D, async p => { await p.goto(`${BASE}/check`); await w(p, 1000); await scrollTo_(p, '[data-testid="letter-scanner"]', 1000); await w(p, 500); await glide(p, '[data-testid="letter-sample-overCap"]', true); await w(p, 700); await glide(p, '[data-testid="letter-scan"]', true); await p.locator('[data-testid="letter-result"]').waitFor(); await w(p, 500); await scrollTo_(p, '[data-testid="letter-marked"]', 1000); await w(p, 3000); await glide(p, '[data-testid="letter-use"]', true); await p.locator('[data-testid="reply-text"]').waitFor({ timeout: 20000 }); await w(p, 600); await scrollTo_(p, '[data-testid="reply-writer"]', 1000); await w(p, 3500); }],
  ["05-check-phone", P, async p => { await p.goto(`${BASE}/check?go=1&${OFFER}`); await w(p, 2000); await scrollTo_(p, '[data-testid="verdict-box"]', 1500, .1); await w(p, 3500); }],
  ["06-research", D, async p => { await p.goto(`${BASE}/research`); await w(p, 2500); await scrollTo_(p, '[data-testid="checks-table"]', 2200); await w(p, 5000); await scrollTo_(p, '[data-testid="downloads"]', 2200); await w(p, 4000); }],
  ["07-oklahoma", D, async p => { await p.goto(`${BASE}/ok`); await w(p, 3000); await glide(p, '[data-testid="ok-total"]'); await w(p, 4500); await scrollBy(p, 600, 1800); await w(p, 3000); }],
  ["08-spanish", D, async p => { await p.goto(`${BASE}/es/check?go=1&${OFFER}`); await w(p, 2000); await scrollTo_(p, '[data-testid="verdict-box"]', 1500, .12); await w(p, 3500); }],
  ["09-close", D, async p => { await p.setContent(pic("docs/gf/gallery-cards/03-before-after.png")); await w(p, 17000); }],
  ["10-end", D, async p => { await p.setContent(END); await w(p, 9000); }],
];
// Same order and count as the recording script (its slugs were renamed Dec 22 to 01-…11-; these file names stay so make-video keeps matching).
if (CLIPS.length !== SLUGS.length) throw new Error(`record.mjs has ${CLIPS.length} clips, docs/gf/video.ts has ${SLUGS.length}`);
mkdirSync(OUT, { recursive: true });
const secs = f => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString()) || 0;
const only = (process.env.ONLY ?? "").split(",").filter(Boolean);
const rows = []; let total = 0;
for (const [name, size, run] of CLIPS) {
  if (only.length && !only.some(o => name.startsWith(o))) continue;
  const tmp = mkdtempSync(path.join(tmpdir(), "gf-clip-"));
  const br = await chromium.launch(GPU);
  const ctx = await br.newContext({ viewport: size, recordVideo: { dir: tmp, size }, hasTouch: size === P, isMobile: size === P });
  await ctx.addInitScript(CURSOR);
  const page = await ctx.newPage();
  console.log("recording", name);
  try { await page.mouse.move(size.width * .7, size.height * .6); await run(page); await w(page, 600); } finally {
    const v = page.video(); await ctx.close(); await br.close();
    copyFileSync(await v.path(), path.join(OUT, `${name}.webm`)); rmSync(tmp, { recursive: true, force: true });
  }
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", "0.5", "-i", path.join(OUT, `${name}.webm`), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-an", path.join(OUT, `${name}.mp4`)]);
  const s = secs(path.join(OUT, `${name}.mp4`)); total += s; rows.push(`| ${name} | ${size === P ? "phone 390x844" : "desktop 1440x810 → 1080p"} | ${s.toFixed(1)}s |`);
}
if (!only.length) writeFileSync("_video/gf/SHOTLIST.md", ["# SHOTLIST — Owed for Global FinTech, video v3 clips (gf10, Dec 22, 2026)", "", "Made by `_video/gf/record.mjs` from `OWED_DATA=live next start -p 3036` (local prod build of gf). No sound. Words per clip: docs/gf/VOICEOVER.txt (same order). `node _video/gf/make-video.mjs` cuts them to the voice.", "", "| Clip | Size | Length |", "|---|---|---|", ...rows, "", `Total raw footage: ${total.toFixed(1)}s. Final video must be 2:30 or less.`, ""].join("\n"));
console.log("done", total.toFixed(1));
