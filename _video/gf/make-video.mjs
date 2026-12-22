// Cuts the draft video: each clip + its AI voice line (_video/gf/audio/NN.aiff) + burned-in captions -> _video/gf/owed-gf-v2.mp4
// Run: node _video/gf/make-video.mjs   (needs clips from record.mjs and audio from `say -v Samantha`; ffmpeg has no drawtext, so captions are PNGs)
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
// FIT = clips sped up (never past 1.6x) to fit their voice line, so the whole action shows; MINS = a longer floor for a segment.
const FIT = ["04-check-offer", "05-letter-reply"], MINS = { "04-check-offer": 13 };
const DIR = "_video/gf", TMP = path.join(DIR, "build"), PAD = 0.5, MIN = 3.5, MAX_TOTAL = 150;
mkdirSync(TMP, { recursive: true });
const dur = f => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
const lines = readFileSync("docs/gf/VOICEOVER.txt", "utf8").trim().split("\n");
const clips = readdirSync(path.join(DIR, "clips")).filter(f => f.endsWith(".mp4")).sort();
if (lines.length !== clips.length) throw new Error(`${lines.length} lines but ${clips.length} clips`);
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const chunks = t => { const parts = t.match(/[^]*?[.?!]+(?=\s|$)|[^]+$/g).map(s => s.trim()).filter(Boolean); /* a sentence ends at . ? ! followed by a space or the end, so "$3,977,248.02" stays whole (gf10 170) */ const out = []; for (const p of parts) { if (p.length <= 95) { out.push(p); continue; } const w = p.split(" "); let cur = ""; for (const x of w) { if ((cur + " " + x).length > 90 && cur) { out.push(cur); cur = x; } else cur = cur ? cur + " " + x : x; } if (cur) out.push(cur); } return out; };
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 1920, height: 1080 } });
const segs = []; let total = 0;
for (let i = 0; i < lines.length; i++) {
  const n = String(i + 1).padStart(2, "0");
  const audio = path.join(DIR, "audio", `${n}.aiff`), clip = path.join(DIR, "clips", clips[i]);
  const d = dur(audio), D = Math.max(d + PAD, MINS[clips[i].replace(".mp4", "")] ?? MIN);
  const fit = FIT.includes(clips[i].replace(".mp4", "")) ? Math.min(1.6, Math.max(1, dur(clip) / D)) : 1;
  const cs = chunks(lines[i]), chars = cs.reduce((a, c) => a + c.length, 0);
  let t = 0; const timed = cs.map((c, k) => { const len = (c.length / chars) * d; const a = t; t += len; return { c, a, b: k === cs.length - 1 ? D : t }; });
  const pngs = [];
  for (let k = 0; k < timed.length; k++) {
    await pg.setContent(`<body style="margin:0;background:transparent;width:1920px;height:1080px;position:relative"><div style="position:absolute;left:160px;right:160px;bottom:56px;text-align:center"><span style="display:inline-block;background:rgba(18,24,20,.84);color:#fff;font:600 46px/1.3 Helvetica,Arial,sans-serif;padding:16px 30px;border-radius:14px">${esc(timed[k].c)}</span></div></body>`);
    const f = path.join(TMP, `cap-${n}-${k}.png`); await pg.screenshot({ path: f, omitBackground: true }); pngs.push(f);
  }
  const out = path.join(TMP, `seg-${n}.mp4`);
  const args = ["-y", "-loglevel", "error", "-i", clip, "-i", audio, ...pngs.flatMap(p => ["-i", p])];
  let fc = `[0:v]setpts=PTS/${fit.toFixed(3)},fps=30,scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0xf4efe4,tpad=stop_mode=clone:stop_duration=${D.toFixed(2)},trim=duration=${D.toFixed(2)},setpts=PTS-STARTPTS[v0]`;
  timed.forEach((s, k) => { fc += `;[v${k}][${k + 2}:v]overlay=0:0:enable='between(t,${s.a.toFixed(2)},${s.b.toFixed(2)})'[v${k + 1}]`; });
  fc += `;[1:a]apad=whole_dur=${D.toFixed(2)},aresample=44100,aformat=channel_layouts=stereo[a]`;
  args.push("-filter_complex", fc, "-map", `[v${timed.length}]`, "-map", "[a]", "-t", D.toFixed(2), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-c:a", "aac", "-b:a", "160k", out);
  execFileSync("ffmpeg", args); segs.push(out); total += D; console.log(n, `voice ${d.toFixed(1)}s segment ${D.toFixed(1)}s`);
}
await br.close();
if (total > MAX_TOTAL) throw new Error(`Total ${total.toFixed(1)}s is over ${MAX_TOTAL}s`);
writeFileSync(path.join(TMP, "list.txt"), segs.map(s => `file '${path.resolve(s)}'`).join("\n") + "\n");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", path.join(TMP, "list.txt"), "-c", "copy", path.join(DIR, "owed-gf-v2.mp4")]);
console.log("owed-gf-v2.mp4", dur(path.join(DIR, "owed-gf-v2.mp4")).toFixed(1) + "s");
