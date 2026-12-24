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
  it("card 01 puts the skew next to the big number, from the org files (MOCK-JUDGES-6 #4)", () => {
    const { skew } = cardData();
    const orgs: { totalConfirmed: number }[] = JSON.parse(read("public-data/live/index.json")).orgs.filter((o: { totalConfirmed: number }) => o.totalConfirmed > 0);
    const cents = orgs.map((o) => Math.round(o.totalConfirmed * 100));
    const max = Math.max(...cents);
    const sum = cents.reduce((a, b) => a + b, 0);
    const whole = (c: number) => "$" + Math.round(c / 100).toLocaleString("en-US");
    expect(skew).toEqual({ biggest: whole(max), pct: `${Math.round((max / sum) * 1000) / 10}%`, rest: whole(sum - max), restGroups: (cents.length - 1).toLocaleString("en-US") });
    const line = `One group holds ${skew.biggest} (${skew.pct}). Without it: ${skew.rest} for ${skew.restGroups} groups.`;
    expect(list[0].html).toContain(line);
    expect(list[0].caption).toContain(line);
  });
  it("card 10 calls the biggest share one payment to one group and names the common case (MOCK-JUDGES-6 #3)", () => {
    const { common } = cardData();
    expect(list[9].html).toContain("one single commission payment");
    expect(list[9].html).toContain("to one group");
    expect(list[9].caption).toContain("One single commission payment");
    expect(list[9].html).toContain(`${common.label}, ${common.payments} payments`);
    expect(list[9].html).not.toContain("A few kinds of payment");
  });
  it("thumbnail chip names the prize, not a plain \"Winner\" (MOCK-JUDGES-6 #5)", () => {
    expect(thumb.html).toContain("Best Education &amp; Social Impact, BUILD 4 ALL");
    expect(thumb.html).not.toContain("Winner, BUILD 4 ALL");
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
    expect(list[2].html).toContain(`The State files I used: ${then.fileDate} (BUILD 4 ALL) and ${v.fileDate} (now).`);
  });
  it("says \"the State file I used\" next to the State date and the posted date for the IRS list, never \"small\" or \"churches\"", () => {
    for (const html of [list[0].html, list[1].html, list[9].html]) expect(html.replace(/<\/?span[^>]*>/g, "")).toContain(`The State file I used, ${v.fileDate}`);
    expect(thumb.html).toContain("The State file I used,");
    expect(list[1].html).toContain(`List posted ${v.irsPosted}`);
    for (const t of [...list.flatMap((c) => [c.html, c.caption]), thumb.html, thumb.text]) {
      expect(t).not.toContain(v.irsDate);
      expect(t).not.toMatch(/\bfile (of|dated) [A-Z]/);
      expect(t.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/data:[^"]+/g, "")).not.toMatch(/\bsmall groups?\b|\bchurch(es)?\b/i);
    }
  });
  it("the accuracy card shows the newer 300-pair check apart from the 287, and the Oklahoma card names its biggest holder's share", () => {
    const newer = `${v["a300.right"]} right, ${v["a300.wrong"]} wrong, ${v["a300.unsure"]} unsure`;
    expect(list[11].html).toContain(newer);
    expect(list[11].caption).toContain(newer);
    expect(list[12].html).toContain(`One hospital holds ${v["ok.topShare"]}`);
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
