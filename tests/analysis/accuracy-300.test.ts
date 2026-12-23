import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { bandOf } from "@/analysis/accuracy-300/bands";
import { assertBlind, drawPairs } from "@/analysis/accuracy-300/draw";
import type { Candidate } from "@/analysis/accuracy-300/draw";
import { finalAnswer, precision, scoreAll, withNeutral } from "@/analysis/accuracy-300/tally";
import type { LabelRow } from "@/analysis/accuracy-300/tally";

const row = (over: Partial<LabelRow>): LabelRow => ({
  id: "A1", fresh: true, band: "under $1,000", rows: 1, dollars: 100, a: "same", b: "same", c: null, ...over,
});

describe("bandOf", () => {
  it("puts amounts on the right side of each threshold", () => {
    expect(bandOf(999.99)).toBe("under $1,000");
    expect(bandOf(1000)).toBe("$1,000 to $4,999");
    expect(bandOf(5000)).toBe("$5,000 to $24,999");
    expect(bandOf(25000)).toBe("$25,000 and up");
  });
});

describe("finalAnswer", () => {
  it("keeps the answer when reviewers 1 and 2 agree", () => {
    expect(finalAnswer(row({ a: "different", b: "different" }), "main")).toBe("different");
  });
  it("uses reviewer 3 under the main rule and can't tell under the strict rule", () => {
    const r = row({ a: "same", b: "cant_tell", c: "same" });
    expect(finalAnswer(r, "main")).toBe("same");
    expect(finalAnswer(r, "strict")).toBe("cant_tell");
  });
  it("throws when a disagreement has no tie-break", () => {
    expect(() => finalAnswer(row({ a: "same", b: "different" }), "main")).toThrow();
  });
});

describe("withNeutral", () => {
  it("leaves rows without a neutral re-run alone", () => {
    const r = row({ a: "same", b: "cant_tell", c: "same" });
    expect(withNeutral(r)).toEqual(r);
  });
  it("drops the tie-break when the re-run agrees with reviewer 1", () => {
    const r = withNeutral({ ...row({ a: "same", b: "cant_tell", c: "same" }), neutral: { b: "same", c: null } });
    expect(r.c).toBeNull();
    expect(finalAnswer(r, "strict")).toBe("same");
  });
  it("uses the neutral tie-break for a new disagreement", () => {
    const r = withNeutral({ ...row({ a: "same", b: "same" }), neutral: { b: "cant_tell", c: "different" } });
    expect(finalAnswer(r, "main")).toBe("different");
    expect(finalAnswer(r, "strict")).toBe("cant_tell");
  });
  it("keeps the original tie-break when the re-run repeats reviewer 2", () => {
    const r = withNeutral({ ...row({ a: "same", b: "cant_tell", c: "different" }), neutral: { b: "cant_tell", c: null } });
    expect(finalAnswer(r, "main")).toBe("different");
  });
});

describe("precision", () => {
  it("scores can't tell both ways with Wilson ranges", () => {
    const p = precision(["same", "same", "same", "different", "cant_tell"]);
    expect(p).toMatchObject({ pairs: 5, same: 3, different: 1, cantTell: 1 });
    expect(p.excluded.value).toBe(0.75);
    expect(p.asWrong.value).toBe(0.6);
    expect(p.excluded.low!).toBeLessThan(0.75);
    expect(p.excluded.high!).toBeGreaterThan(0.75);
  });
  it("gives the known Wilson range for 100 of 100", () => {
    const p = precision(Array(100).fill("same"));
    expect(p.excluded.low).toBe(0.963);
    expect(p.excluded.high).toBe(1);
  });
  it("returns nulls when nothing is decided", () => {
    expect(precision(["cant_tell"]).excluded.value).toBeNull();
  });
});

describe("scoreAll", () => {
  it("splits fresh and re-checked pairs and weights by dollars", () => {
    const rows = [
      row({ id: "A1", dollars: 900 }),
      row({ id: "A2", fresh: false, a: "different", b: "different", dollars: 100 }),
    ];
    const s = scoreAll(rows);
    expect(s.main.fresh.same).toBe(1);
    expect(s.main.rechecked.different).toBe(1);
    expect(s.weighted.dollarsShareSame).toBe(0.9);
    expect(s.byBand[0].pairs).toBe(2);
  });
});

describe("drawPairs", () => {
  const cand = (id: string, ein: string, tier = "confirmed"): Candidate => ({
    propertyId: id, ownerRow: Number(id), ein, tier, nameScore: 100, addressScore: 100, why: [], reasonCodes: [],
  });
  const keysOf = (c: Candidate) => ({ visible: `v${c.ein}`, nameEin: `n${c.ein}` });

  it("takes every never-shown pair first, then fills with earlier-shown pairs, one per name + EIN", () => {
    const pool = [cand("1", "a"), cand("2", "a"), cand("3", "b"), cand("4", "c"), cand("5", "d"), cand("6", "e", "likely")];
    const picked = drawPairs(pool, keysOf, new Set(["vc"]), new Set(["nd"]), 3);
    expect(picked).toHaveLength(3);
    expect(picked.slice(0, 2).every((p) => p.fresh)).toBe(true);
    expect(new Set(picked.slice(0, 2).map((p) => p.ein))).toEqual(new Set(["a", "b"]));
    expect(picked[2].fresh).toBe(false);
    expect(picked.some((p) => p.ein === "e")).toBe(false);
  });
  it("gives the same draw every time", () => {
    const pool = Array.from({ length: 20 }, (_, i) => cand(String(i), `e${i}`));
    const ids = () => drawPairs(pool, keysOf, new Set(), new Set(), 5).map((p) => p.propertyId);
    expect(ids()).toEqual(ids());
  });
});

describe("assertBlind", () => {
  it("rejects a score or amount key and accepts names and addresses", () => {
    expect(() => assertBlind([{ id: "A1", nameScore: 100 }])).toThrow();
    expect(() => assertBlind([{ id: "A1", amount: 5 }])).toThrow();
    expect(() => assertBlind([{ id: "A1", owner: { name: "X", street: "1 MAIN" } }])).not.toThrow();
  });
});

describe("committed labels.json", () => {
  it("has 300 pairs, a tie-break for every disagreement and a reason for every non-same pair", () => {
    type Row = LabelRow & { reasons?: unknown; neutral?: { b: "same" | "different" | "cant_tell"; c: null } };
    const file = JSON.parse(readFileSync(join(__dirname, "../../analysis/accuracy-300/labels.json"), "utf8")) as { pairs: Row[] };
    expect(file.pairs).toHaveLength(300);
    expect(file.pairs.filter((r) => r.neutral)).toHaveLength(150);
    for (const r of file.pairs) {
      if (r.a !== r.b) expect(r.c).not.toBeNull();
      expect(() => finalAnswer(withNeutral(r), "main")).not.toThrow();
      if (finalAnswer(r, "strict") !== "same" || finalAnswer(withNeutral(r), "strict") !== "same") expect(r.reasons).toBeTruthy();
    }
  });
});
