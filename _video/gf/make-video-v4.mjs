// Cuts video v5 (Dec 23: new home clips, opener caption is now a one-line bar at the top, so it never meets the subtitle at the bottom): each clip + Vedhanth's OWN recorded line (_video/gf/his/NN.wav, cut from owed-voice-raw.m4a; no AI voice, rule Dec 22) + burned-in captions
// + top bars -> _video/gf/owed-gf-v5.mp4
// Run: node _video/gf/make-video-v4.mjs   (needs clips from record.mjs; ffmpeg has no drawtext, so captions are PNGs). No music bed (none licensed).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { bigCaption } from "../../docs/gf/video.ts";
// FIT = clips sped up to fit their voice line, so the whole action shows (max speed per clip); MINS = a longer floor for a segment.
const FIT = { "00-open": 2.0, "04-letter-reply": 1.6 }, MINS = {};
// BARS = one-line bars at the top (over the site menu), in seconds of the RAW clip (before the speed-up); to: null = until the end.
// "total": the home hero already shows the big number, so the bar carries it only while the group's card fills the screen.
// "example": the State's $1,314.20 is real, the 25% offer is made up, and the screen says so.
const BARS = { "00-open": [{ bar: "total", from: 6.4, to: 8.7 }, { bar: "example", from: 10.6, to: null }], "01-verdict": [{ bar: "example", from: 0, to: null }] };
const DIR = "_video/gf", TMP = path.join(DIR, "build-v5"), PAD = 0.5, MIN = 3.5, MAX_TOTAL = 150, OPENER_MAX = 14;
const OUT = path.join(DIR, "owed-gf-v5.mp4");
mkdirSync(TMP, { recursive: true }); mkdirSync(path.join(DIR, "audio"), { recursive: true });
const dur = f => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
const lines = readFileSync(path.join(DIR, "his/VOICEOVER-HIS.txt"), "utf8").trim().split("\n");
const clips = readdirSync(path.join(DIR, "clips")).filter(f => f.endsWith(".mp4")).sort();
if (lines.length !== clips.length) throw new Error(`${lines.length} lines but ${clips.length} clips`);
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const chunks = t => { const parts = t.match(/[^]*?[.?!]+(?=\s|$)|[^]+$/g).map(s => s.trim()).filter(Boolean); /* a sentence ends at . ? ! followed by a space or the end, so "$3,977,248.02" stays whole (gf10 170) */ const out = []; for (const p of parts) { if (p.length <= 95) { out.push(p); continue; } const w = p.split(" "); let cur = ""; for (const x of w) { if ((cur + " " + x).length > 90 && cur) { out.push(cur); cur = x; } else cur = cur ? cur + " " + x : x; } if (cur) out.push(cur); } return out; };
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 1920, height: 1080 } });
const shot = async (html, f) => { await pg.setContent(`<body style="margin:0;background:transparent;width:1920px;height:1080px;position:relative">${html}</body>`); await pg.screenshot({ path: f, omitBackground: true }); return f; };
const big = bigCaption();
const bar = (html, bg, fg, f) => shot(`<div style="position:absolute;left:0;right:0;top:14px;text-align:center"><div style="display:inline-block;white-space:nowrap;background:${bg};color:${fg};padding:12px 34px;border-radius:18px;box-shadow:0 10px 30px rgb(0 0 0/.28);font:600 32px/1.35 Helvetica,Arial,sans-serif">${html}</div></div>`, path.join(TMP, f));
const cash = "$" + JSON.parse(readFileSync("public-data/live/orgs/770039617.json", "utf8")).properties[0].amount.toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ",");
const BAR_PNG = {
  total: await bar(`<b style="font-size:44px">${esc(big.big)}</b> &nbsp;${esc(big.small)}`, "#F2B95C", "#1c2420", "bar-total.png"),
  example: await bar(`Example: the 25% offer is made up. The State's ${cash} is real.`, "#F2B95C", "#1c2420", "bar-example.png"),
};
const segs = []; let total = 0;
for (let i = 0; i < lines.length; i++) {
  const n = String(i + 1).padStart(2, "0"), slug = clips[i].replace(".mp4", "");
  const audio = path.join(DIR, "his", `${n}.wav`), clip = path.join(DIR, "clips", clips[i]);
  const d = dur(audio), D = Math.max(d + PAD, MINS[slug] ?? MIN);
  const fit = FIT[slug] ? Math.min(FIT[slug], Math.max(1, dur(clip) / D)) : 1;
  if (slug === "00-open" && D > OPENER_MAX) throw new Error(`Opener is ${D.toFixed(1)}s, over ${OPENER_MAX}s`);
  const cs = chunks(lines[i]), chars = cs.reduce((a, c) => a + c.length, 0);
  let t = 0; const timed = cs.map((c, k) => { const len = (c.length / chars) * d; const a = t; t += len; return { c, a, b: k === cs.length - 1 ? D : t }; });
  const pngs = [];
  for (let k = 0; k < timed.length; k++) pngs.push(await shot(`<div style="position:absolute;left:160px;right:160px;bottom:56px;text-align:center"><span style="display:inline-block;background:rgba(18,24,20,.84);color:#fff;font:600 46px/1.3 Helvetica,Arial,sans-serif;padding:16px 30px;border-radius:14px">${esc(timed[k].c)}</span></div>`, path.join(TMP, `cap-${n}-${k}.png`)));
  const over = [...timed.map(s => ({ a: s.a, b: s.b }))];
  for (const x of BARS[slug] ?? []) { pngs.push(BAR_PNG[x.bar]); over.push({ a: x.from / fit, b: x.to === null ? D : Math.min(x.to / fit, D) }); }
  const out = path.join(TMP, `seg-${n}.mp4`);
  const args = ["-y", "-loglevel", "error", "-i", clip, "-i", audio, ...pngs.flatMap(p => ["-i", p])];
  let fc = `[0:v]setpts=PTS/${fit.toFixed(3)},fps=30,scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0x0A4A30,tpad=stop_mode=clone:stop_duration=${D.toFixed(2)},trim=duration=${D.toFixed(2)},setpts=PTS-STARTPTS[v0]`;
  over.forEach((s, k) => { fc += `;[v${k}][${k + 2}:v]overlay=0:0:enable='between(t,${s.a.toFixed(2)},${s.b.toFixed(2)})'[v${k + 1}]`; });
  fc += `;[1:a]apad=whole_dur=${D.toFixed(2)},aresample=44100,aformat=channel_layouts=stereo[a]`;
  args.push("-filter_complex", fc, "-map", `[v${over.length}]`, "-map", "[a]", "-t", D.toFixed(2), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-c:a", "aac", "-b:a", "160k", out);
  execFileSync("ffmpeg", args); segs.push(out); console.log(n, slug, `starts ${total.toFixed(1)}s voice ${d.toFixed(1)}s segment ${D.toFixed(1)}s speed ${fit.toFixed(2)}x`); total += D;
}
await br.close();
if (total > MAX_TOTAL) throw new Error(`Total ${total.toFixed(1)}s is over ${MAX_TOTAL}s`);
writeFileSync(path.join(TMP, "list.txt"), segs.map(s => `file '${path.resolve(s)}'`).join("\n") + "\n");
// Join, then level the voice to about -16 LUFS (speech) in one pass.
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", path.join(TMP, "list.txt"), "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "160k", OUT]);
console.log(path.basename(OUT), dur(OUT).toFixed(1) + "s");
