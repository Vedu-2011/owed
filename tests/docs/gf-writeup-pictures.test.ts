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
    expect(list[1].caption).toContain(v["example.cash"]);
    expect(list[1].caption).toContain(keep);
  });

  it("each caption carries its own picture's data, and the shooter checks those numbers show inside the cut", () => {
    const want: Record<string, string[]> = {
      "01-home.png": [v["totals.confirmed.cents"], v["totals.confirmed.orgsWithCash"], v.fileDate],
      "02-check-verdict.png": [v["example.cash"], keep, `${feePct}%`],
      "03-claim-packet.png": [v["example.cash"], v["example.cap"]],
      "04-insights.png": [v["topType.share"], v["topProperty.dollars"]],
      "05-proof.png": [v["acc.right"], v["acc.low"], `about ${v["recall.pct"]} of the real matches I can find in my first recall check`, `a bigger second check found about ${v["recall2.pct"]}`, v["recall2.lo"], v["recall2.hi"]],
    };
    for (const p of list) {
      for (const s of want[p.file]) expect(p.caption, `${p.file}: ${s}`).toContain(s);
      expect(p.mustShow.length, p.file).toBeGreaterThanOrEqual(2);
    }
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
