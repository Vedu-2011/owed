// NOT USED since Dec 24, 2026: the home page no longer shows clips. Kept (with public/clips/) in case a video or slide needs them.
// Records the short looping clips of the REAL app that the home page shows (the 3 "how" panels + the reel tiles).
// Every frame is a 2x screenshot taken at a scripted scroll position, so the clips are sharp and loop cleanly.
// Needs a running server (`next start`) and ffmpeg. Run: node scripts/record-home-clips.mjs [baseUrl]
// Output: public/clips/<name>.mp4 (H.264, no sound) + public/clips/<name>.jpg (poster = first frame).
// Pattern from ~/Hackathons/_coord/design/MOTION-SYSTEM.md (scripts/record-clips.mjs in the cosmo worktree).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.argv[2] ?? "http://localhost:3112";
const OUT = "public/clips";
const FPS = 20;
const CRF = "30";
const MAX_BYTES = 450 * 1024; // MOTION-SYSTEM rule: each clip under 450 KB
mkdirSync(OUT, { recursive: true });

// The group with the biggest Confirmed amount, read from the published file (never typed by hand).
const index = JSON.parse(readFileSync("public-data/live/index.json", "utf8"));
const top = [...index.orgs].sort((a, b) => b.totalConfirmed - a.totalConfirmed)[0];

// stops: CSS selector + index of the element to bring near the top; "top" = page top.
const PANEL = [640, 480];
const TILE = [400, 500];
const CLIPS = [
  { name: "read", path: "/how", view: PANEL, out: 640, stops: [["top"], ["h2", 0], ["h2", 1]] },
  { name: "proof", path: `/org/${top.ein}`, view: PANEL, out: 640, stops: [["top"], ["h2", 0], ["h2", 1]] },
  { name: "claim", path: "/claim", view: PANEL, out: 640, stops: [["top"], ["h2", 0], ["h2", 1]] },
  { name: "check", path: "/check", view: TILE, out: 480, stops: [["top"], ["h2", 0], ["h2", 1]] },
  { name: "insights", path: "/insights", view: TILE, out: 480, stops: [["top"], ["h2", 0], ["h2", 2]] },
  { name: "places", path: "/places", view: TILE, out: 480, stops: [["top"], ["h2", 0], ["h2", 1]] },
  { name: "research", path: "/research", view: TILE, out: 480, stops: [["top"], ["h2", 0], ["h2", 1]] },
];
const HOLD = 1.0;
const MOVE = 1.1;
const TOP_GAP = 14;
// clean frame: no floating capsule over the content, nothing mid-animation
const CLEAN_CSS = `.site-cap,nextjs-portal{display:none!important} main{padding-top:14px!important}
*{animation:none!important;transition:none!important;scroll-behavior:auto!important}`;

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const browser = await chromium.launch();
for (const clip of CLIPS) {
  const [width, height] = clip.view;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, serviceWorkers: "block", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(`${BASE}${clip.path}`);
  await page.waitForLoadState("networkidle");
  await page.addStyleTag({ content: CLEAN_CSS });
  await page.evaluate(() => document.fonts.ready);
  const ys = await page.evaluate(({ stops, gap }) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return stops.map(([sel, i]) => {
      if (sel === "top") return 0;
      const all = document.querySelectorAll(`main ${sel}`);
      const el = all[Math.min(i ?? 0, all.length - 1)];
      if (!el) return 0;
      return Math.max(0, Math.min(max, Math.round(el.getBoundingClientRect().top + window.scrollY - gap)));
    });
  }, { stops: clip.stops, gap: TOP_GAP });
  const loop = [...ys, ys[0]]; // ends where it starts
  const dir = mkdtempSync(join(tmpdir(), `clip-${clip.name}-`));
  let frame = 0;
  const shot = async (y) => {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.screenshot({ path: join(dir, `${String(frame++).padStart(4, "0")}.jpg`), type: "jpeg", quality: 90 });
  };
  for (let s = 0; s < loop.length - 1; s++) {
    for (let f = 0; f < HOLD * FPS; f++) await shot(loop[s]);
    for (let f = 0; f < MOVE * FPS; f++) await shot(loop[s] + (loop[s + 1] - loop[s]) * ease((f + 1) / (MOVE * FPS)));
  }
  await ctx.close();
  const outH = Math.round((clip.out * height) / width / 2) * 2;
  const mp4 = join(OUT, `${clip.name}.mp4`);
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-framerate", String(FPS), "-i", join(dir, "%04d.jpg"),
    "-vf", `scale=${clip.out}:${outH}:flags=lanczos`, "-c:v", "libx264", "-preset", "slow", "-crf", CRF, "-pix_fmt", "yuv420p",
    "-movflags", "+faststart", "-an", mp4]);
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", join(dir, "0000.jpg"), "-vf", `scale=${clip.out}:${outH}:flags=lanczos`, "-q:v", "5", join(OUT, `${clip.name}.jpg`)]);
  const kb = Math.round(statSync(mp4).size / 1024);
  console.log(`${clip.name}: ${frame} frames, ${kb} KB${kb * 1024 > MAX_BYTES ? "  (OVER 450 KB)" : ""}, stops ${ys.join(" → ")}`);
}
await browser.close();
