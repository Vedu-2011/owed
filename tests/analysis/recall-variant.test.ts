import { describe, expect, it } from "vitest";
import { bothSame, scoreVariant } from "../../analysis/recall-variant/stats";

describe("recall-variant scoring", () => {
  it("counts a pair as a match only when both reviewers say same", () => {
    expect(bothSame("same", "same")).toBe(true);
    expect(bothSame("same", "cant_tell")).toBe(false);
    expect(bothSame("different", "same")).toBe(false);
  });

  it("scales the population by precision and treats can't tell as not a match", () => {
    const sample = [
      { a: "same", b: "same", cash: 100 },
      { a: "same", b: "same", cash: 300 },
      { a: "same", b: "cant_tell", cash: 50 },
      { a: "different", b: "different", cash: 50 },
    ] as const;
    const r = scoreVariant({ population: { count: 40, cash: 10_000 }, sample: [...sample] });
    expect(r.bothSame).toBe(2);
    expect(r.eitherSame).toBe(3);
    expect(r.bothDifferent).toBe(1);
    expect(r.agreed).toBe(3);
    expect(r.precision).toBe(0.5);
    expect(r.extraMatches).toBe(20);
    expect(r.extraDollars).toBe(5000);
    expect(r.sampleDollarShare).toBe(0.8);
    expect(r.precisionRange.low).toBeLessThan(0.5);
    expect(r.precisionRange.high).toBeGreaterThan(0.5);
    expect(r.extraDollarsRange.low).toBeCloseTo(10_000 * r.precisionRange.low, 2);
  });

  it("refuses an empty sample", () => {
    expect(() => scoreVariant({ population: { count: 1, cash: 1 }, sample: [] })).toThrow();
  });
});

describe("dollar-weighted estimate", () => {
  it("weights by cash and keeps the point inside its bootstrap range", async () => {
    const { dollarRatioEstimate } = await import("../../analysis/recall-variant/stats");
    const { seededRandom } = await import("../../scripts/match/reservoir");
    const sample = [
      { a: "same", b: "same", cash: 10 },
      { a: "different", b: "different", cash: 90 },
      { a: "same", b: "same", cash: 10 },
      { a: "cant_tell", b: "same", cash: null },
    ] as const;
    const r = dollarRatioEstimate(1000, [...sample], seededRandom(1), 500);
    expect(r.point).toBeCloseTo(1000 * (20 / 110), 2);
    expect(r.range.low).toBeLessThanOrEqual(r.point);
    expect(r.range.high).toBeGreaterThanOrEqual(r.point);
    expect(r.range.high).toBeLessThanOrEqual(1000);
  });
});
