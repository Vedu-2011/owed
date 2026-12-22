// Checks the Devpost gallery: 13 cards + thumbnail, numbers from the data files, captions match GALLERY-CARDS.md, no hairline borders.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { cardData, cards, thumbnail, THUMB_W, THUMB_H } from "../../scripts/gallery-cards/render";

const read = (p: string) => readFileSync(path.join(process.cwd(), p), "utf8");
const BORDER = /border(-(top|right|bottom|left|width|style|color))?\s*:/;

describe("gallery cards", () => {
  const list = cards();
  const thumb = thumbnail();
  const { v, ask, feePct, ok, wholeDollars, then, blind, stateProps, stop } = cardData();
  it("makes 13 numbered cards and GALLERY-CARDS.md lists each caption (re-run: node scripts/gallery-cards/render.ts)", () => {
    expect(list).toHaveLength(13);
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
    expect(list[3].html).toContain(v["example.cap"]);
  });
  it("card 03 (what is new) uses the test count from run-facts and lists the letter scanner", () => {
    expect(list[2].html).toContain(`${v.tests} automated tests`);
    expect(list[2].html).toContain("letter scanner");
  });
  it("upload order puts what is new at 3 and the extension at 5 (MOCK-JUDGES-5 #14)", () => {
    expect(list[2].file).toBe("03-before-after.png");
    expect(list[4].file).toBe("05-extension.png");
  });
  it("the accuracy card explains 287 = 147 + 100 + 40 and the can't-tell pairs (MOCK-JUDGES-5 #2)", () => {
    const card = list.find((c) => c.file.includes("accuracy"))!;
    expect(`${blind.a}+${blind.b}+${blind.c}`).toBe("147+100+40");
    expect(Number(blind.a) + Number(blind.b) + Number(blind.c)).toBe(Number(blind.total));
    expect(blind.total).toBe(v["blind.pairs"]);
    expect(card.html).toContain(`${blind.total} = ${blind.a} + ${blind.b} + ${blind.c}`);
    expect(card.html).toContain(`${blind.unsure} of 150 not counted were "Can't tell", not wrong`);
  });
  it("names rows vs properties and both file dates (MOCK-JUDGES-5 #7)", () => {
    expect(list[1].html).toContain(`${v.stateRows} rows`);
    expect(list[1].html).toContain(`${stateProps} distinct properties`);
    expect(list[2].html).toContain(`file of ${then.fileDate}`);
    expect(list[2].html).toContain(`file of ${v.fileDate}`);
  });
  it("the offer card shows the verdict the live checker shows for an over-cap fee", () => {
    expect(stop).toMatch(/10% limit/);
    expect(list[3].html).toContain(stop);
  });
  it("thumbnail is 1500x1000 with the tilted live screenshot (THUMBNAIL-STANDARD)", () => {
    expect([THUMB_W, THUMB_H]).toEqual([1500, 1000]);
    expect(thumb.html).toContain("rotate(-3deg)");
    expect(thumb.html).toContain("data:image/png;base64,");
    expect(thumb.html).toContain("Confirmed matches only");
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
