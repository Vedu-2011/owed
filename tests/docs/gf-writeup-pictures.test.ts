// Checks the write-up pictures: 5 pictures, captions built from the data files, listed in WRITEUP-PICTURES.md, PNGs on disk, no borders.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { pictureData, pictures } from "../../scripts/writeup-pictures/shoot";

const read = (p: string) => readFileSync(path.join(process.cwd(), p), "utf8");

describe("write-up pictures", () => {
  const list = pictures();
  const { v, keep, feePct } = pictureData();

  it("has the 5 pictures the job asks for, each PNG saved and listed with its caption (re-run: node scripts/writeup-pictures/shoot.ts)", () => {
    expect(list.map((p) => p.file)).toEqual(["01-home.png", "02-check-verdict.png", "03-claim-packet.png", "04-insights.png", "05-proof.png"]);
    const md = read("docs/gf/WRITEUP-PICTURES.md");
    for (const p of list) {
      expect(existsSync(path.join(process.cwd(), "docs/gf/writeup", p.file)), p.file).toBe(true);
      expect(md).toContain(`| writeup/${p.file} |`);
      expect(md).toContain(p.caption);
    }
  });

  it("offer math is done in cents from the example group", () => {
    const cash = Math.round(Number(v["example.cash"].replace(/[$,]/g, "")) * 100);
    const kept = cash - Math.round((cash * feePct) / 100);
    expect(keep).toBe(`$${(kept / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`);
    expect(list[1].caption).toContain(v["example.cap"]);
    expect(list[1].caption).toContain(keep);
  });

  it("every dollar figure and percent in a caption comes from the data values", () => {
    const known = new Set([...Object.values(v), keep].flatMap((s) => s.match(/[\d,]+(\.\d+)?%?/g) ?? []));
    const fixed = new Set([`${feePct}%`, "10%", "95%", "100%"]); // the sample fee, the legal cap, the confidence level, a ceiling
    for (const p of list) {
      for (const m of p.caption.match(/\$[\d,]+\.\d\d|\d+(\.\d+)?%/g) ?? []) {
        const n = m.replace(/^\$/, "");
        expect(known.has(n) || fixed.has(n), `${p.file}: ${m}`).toBe(true);
      }
    }
  });

  it("the shooter draws no border lines", () => {
    expect(read("scripts/writeup-pictures/shoot.ts")).not.toMatch(/border(-(top|right|bottom|left|width|style|color))?\s*:/);
  });
});
