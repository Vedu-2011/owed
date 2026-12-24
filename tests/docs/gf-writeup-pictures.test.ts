// Checks the write-up pictures: 6 PNG cuts + 1 GIF, captions built from the data files, listed in WRITEUP-PICTURES.md,
// files on disk, the GIF inside its limits (960 px wide, 6 s or less, under 3 MB), and no borders drawn.
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GIF_CAPTION, GIF_FILE, pictureData, pictures } from "../../scripts/writeup-pictures/shoot";

const ROOT = process.cwd();
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");
const MAX_GIF_BYTES = 3 * 1024 * 1024;

/** Width, height and frame delays (in 1/100 s) read from a GIF file's own bytes. */
function gifInfo(buf: Buffer) {
  const width = buf.readUInt16LE(6);
  const height = buf.readUInt16LE(8);
  const delays: number[] = [];
  for (let i = 13; i < buf.length - 8; i++) {
    // Graphic Control Extension: 0x21 0xF9 0x04 <packed> <delay lo> <delay hi> <transparent> 0x00
    if (buf[i] === 0x21 && buf[i + 1] === 0xf9 && buf[i + 2] === 0x04 && buf[i + 7] === 0x00) delays.push(buf.readUInt16LE(i + 4));
  }
  return { width, height, delays };
}

describe("write-up pictures", () => {
  const list = pictures();
  const { v, keep, feePct } = pictureData();

  it("has the 6 pictures the job asks for, each PNG saved and listed with its caption (re-run: node scripts/writeup-pictures/shoot.ts)", () => {
    expect(list.map((p) => p.file)).toEqual(["01-home.png", "06-found-money.png", "02-check-verdict.png", "03-claim-packet.png", "04-insights.png", "05-proof.png"]);
    const md = read("docs/gf/WRITEUP-PICTURES.md");
    for (const p of list) {
      expect(existsSync(path.join(ROOT, "docs/gf/writeup", p.file)), p.file).toBe(true);
      expect(md).toContain(`| writeup/${p.file} |`);
      expect(md).toContain(p.caption);
    }
    expect(md).toContain(`| writeup/${GIF_FILE} |`);
    expect(md).toContain(GIF_CAPTION);
  });

  it("the GIF of the core action is 960 px wide, 6 s or less and under 3 MB (re-run: node scripts/writeup-pictures/gif.ts)", () => {
    const file = path.join(ROOT, "docs/gf/writeup", GIF_FILE);
    const buf = readFileSync(file);
    expect(buf.subarray(0, 6).toString("ascii")).toBe("GIF89a");
    expect(statSync(file).size).toBeLessThan(MAX_GIF_BYTES);
    const { width, delays } = gifInfo(buf);
    expect(width).toBe(960);
    expect(delays.length).toBeGreaterThan(10);
    expect(delays.reduce((a, b) => a + b, 0) / 100).toBeLessThanOrEqual(6);
  });

  it("offer math is done in cents from the example group", () => {
    const cash = Math.round(Number(v["example.cash"].replace(/[$,]/g, "")) * 100);
    const kept = cash - Math.round((cash * feePct) / 100);
    expect(keep).toBe(`$${(kept / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`);
    const verdict = list.find((p) => p.file === "02-check-verdict.png")!;
    expect(verdict.caption).toContain(v["example.cash"]);
    expect(verdict.mustShow).toContain(keep);
  });

  it("each caption carries its own picture's data, and the shooter checks those numbers show inside the cut", () => {
    const whole = (s: string) => s.replace(/\.\d\d$/, "");
    const want: Record<string, string[]> = {
      "01-home.png": [whole(v["totals.confirmed.cents"]), v["totals.confirmed.orgsWithCash"]],
      "06-found-money.png": [v["example.cash"], "claim kit", "next step"],
      "02-check-verdict.png": [v["example.cash"], `${feePct}%`, "Stop"],
      "03-claim-packet.png": [v["example.cash"], "Claiming is free"],
      "04-insights.png": [v["topType.share"], v["topProperty.dollars"]],
      "05-proof.png": ["CSV", "codebook"],
    };
    for (const p of list) {
      for (const s of want[p.file]) expect(p.caption, `${p.file}: ${s}`).toContain(s);
      expect(p.mustShow.length, p.file).toBeGreaterThanOrEqual(2);
    }
  });

  it("every dollar figure and percent in a caption comes from the data values", () => {
    const known = new Set([...Object.values(v), keep].flatMap((s) => s.match(/[\d,]+(\.\d+)?%?/g) ?? []));
    const wholes = new Set([...known].map((k) => k.replace(/\.\d+$/, "")));
    const fixed = new Set([`${feePct}%`, "10%", "95%", "100%"]); // the sample fee, the legal cap, the confidence level, a ceiling
    for (const p of list) {
      for (const m of p.caption.match(/\$[\d,]+(\.\d\d)?|\d+(\.\d+)?%/g) ?? []) {
        const n = m.replace(/^\$/, "");
        const ok = known.has(n) || fixed.has(n) || wholes.has(n); // the app shows big sums in whole dollars
        expect(ok, `${p.file}: ${m}`).toBe(true);
      }
    }
  });

  it("the write-ups use 2 to 8 pictures, every picture file exists, and every picture has a caption line under it", () => {
    for (const file of ["docs/gf/DEVPOST.md", "docs/gf/DEVPOST-LONG.md"]) {
      const lines = read(file).split("\n");
      const pics = lines.map((l, i) => [l, i] as const).filter(([l]) => /^!\[[^\]]*\]\(docs\/gf\/writeup\//.test(l));
      expect(pics.length, file).toBeGreaterThanOrEqual(2);
      expect(pics.length, file).toBeLessThanOrEqual(8);
      for (const [l, i] of pics) {
        const src = l.match(/\((docs\/gf\/writeup\/[^)]+)\)/)![1];
        expect(existsSync(path.join(ROOT, src)), src).toBe(true);
        expect(lines[i + 1], `caption under ${src} in ${file}`).toMatch(/^\*[^*].*\*$/);
      }
    }
    const top = read("docs/gf/DEVPOST.md");
    expect(top.indexOf(`docs/gf/writeup/${GIF_FILE}`) - top.indexOf("### Try it in 60 seconds")).toBeLessThan(40);
  });

  it("the picture scripts draw no border lines", () => {
    for (const f of ["scripts/writeup-pictures/shoot.ts", "scripts/writeup-pictures/gif.ts"]) {
      expect(read(f)).not.toMatch(/border(-(top|right|bottom|left|width|style|color))?\s*:/);
    }
  });
});
