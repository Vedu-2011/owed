// Checks the Devpost gallery: 12 cards + thumbnail, numbers from the data files, captions match GALLERY-CARDS.md, no hairline borders.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { cardData, cards, thumbnail } from "../../scripts/gallery-cards/render";

const read = (p: string) => readFileSync(path.join(process.cwd(), p), "utf8");
const BORDER = /border(-(top|right|bottom|left|width|style|color))?\s*:/;

describe("gallery cards", () => {
  const list = cards();
  const thumb = thumbnail();
  const { v, ask, feePct, ok, wholeDollars } = cardData();
  it("makes 12 numbered cards and GALLERY-CARDS.md lists each caption (re-run: node scripts/gallery-cards/render.ts)", () => {
    expect(list).toHaveLength(12);
    list.forEach((c, i) => expect(c.file.startsWith(String(i + 1).padStart(2, "0") + "-")).toBe(true));
    const md = read("docs/gf/GALLERY-CARDS.md");
    for (const c of list) expect(md).toContain(`| gallery-cards/${c.file} | ${c.caption} |`);
  });
  it("card 01 is the hook: whole dollars, exact cents and the group count", () => {
    expect(wholeDollars).toBe("$" + v["totals.confirmed.cents"].replace(/\.\d\d$/, ""));
    expect(list[0].html).toContain(wholeDollars);
    expect(list[0].html).toContain(v["totals.confirmed.cents"]);
    expect(list[0].html).toContain(v["totals.confirmed.orgsWithCash"]);
  });
  it("shows the disclaimer on every card and uses no borders", () => {
    for (const c of list) {
      expect(c.html).toContain("Not financial or legal advice");
      expect(c.html).not.toMatch(BORDER);
    }
    expect(thumb.html).not.toMatch(BORDER);
  });
  it("thumbnail shows the name and the dollar result", () => {
    expect(thumb.html).toContain("Owed");
    expect(thumb.html).toContain(wholeDollars);
    expect(thumb.html).toContain(v["totals.confirmed.orgsWithCash"]);
  });
  it("offer math is done in cents from the example group", () => {
    const cash = Math.round(Number(v["example.cash"].replace(/[$,]/g, "")) * 100);
    const want = (Math.round((cash * feePct) / 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 });
    expect(ask).toBe(`$${want}`);
    expect(list[2].html).toContain(v["example.cap"]);
  });
  it("card 12 uses the test count from run-facts and lists the letter scanner", () => {
    expect(list[11].html).toContain(`${v.tests} automated tests`);
    expect(list[11].html).toContain("letter scanner");
  });
  it("every dollar figure on a card comes from the data values", () => {
    const known = new Set([...Object.values(v), ask, ok.cash].flatMap((s) => s.match(/[\d,]+\.\d\d/g) ?? []));
    const disclosure = read("docs/gf/DISCLOSURE.md");
    for (const c of [...list, { file: "thumbnail.png", html: thumb.html }]) {
      for (const m of c.html.match(/\$[\d,]+\.\d\d/g) ?? []) {
        expect(known.has(m.slice(1)) || disclosure.includes(m), `${c.file}: ${m}`).toBe(true);
      }
    }
  });
});
