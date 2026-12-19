// Checks the Devpost gallery cards: 6 cards, numbers from the data files, captions match GALLERY-CARDS.md, no hairline borders.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { cardData, cards } from "../../scripts/gallery-cards/render";

const read = (p: string) => readFileSync(path.join(process.cwd(), p), "utf8");

describe("gallery cards", () => {
  const list = cards();
  const { v, ask, feePct } = cardData();
  it("makes 6 cards and GALLERY-CARDS.md lists each caption (re-run: node scripts/gallery-cards/render.ts)", () => {
    expect(list).toHaveLength(6);
    const md = read("docs/gf/GALLERY-CARDS.md");
    for (const c of list) expect(md).toContain(`| gallery-cards/${c.file} | ${c.caption} |`);
  });
  it("shows the headline and the disclaimer on every card, and no borders", () => {
    expect(list[0].html).toContain(v["totals.confirmed.cents"]);
    for (const c of list) {
      expect(c.html).toContain("Not financial or legal advice");
      expect(c.html).not.toMatch(/border(-(top|right|bottom|left|width|style|color))?\s*:/);
    }
  });
  it("offer math is done in cents from the example group", () => {
    const cash = Math.round(Number(v["example.cash"].replace(/[$,]/g, "")) * 100);
    const want = (Math.round((cash * feePct) / 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 });
    expect(ask).toBe(`$${want}`);
    expect(list[1].html).toContain(v["example.cap"]);
  });
  it("every dollar figure on a card comes from the data values", () => {
    const known = new Set([...Object.values(v), ask].flatMap((s) => s.match(/[\d,]+\.\d\d/g) ?? []));
    const disclosure = read("docs/gf/DISCLOSURE.md");
    for (const c of list) {
      for (const m of c.html.match(/\$[\d,]+\.\d\d/g) ?? []) {
        expect(known.has(m.slice(1)) || disclosure.includes(m), `${c.file}: ${m}`).toBe(true);
      }
    }
  });
});
