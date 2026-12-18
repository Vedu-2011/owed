import { describe, expect, test } from "vitest";
import { binomialDraw, bootstrapDollarsPerOrg, median, mulberry32, percentileSorted, rateRatio, wilson } from "../../analysis/lib/stats";

// Reference values: scipy.stats.binomtest(k, n).proportion_ci(method="wilson"), scipy 1.18.1.
describe("wilson interval", () => {
  test.each([
    [81, 263, 0.2552885198782742, 0.36620957698280004],
    [15, 148, 0.06238639953073629, 0.16048724172330803],
    [0, 20, 0, 0.16112515805281935],
    [0, 10, 0, 0.27753279986288926],
    [487, 205183, 0.002172053406171971, 0.0025935614445100545],
    [1, 10, 0.017876213095072896, 0.4041500267952385],
  ])("k=%i n=%i matches scipy", (k, n, lo, hi) => {
    const w = wilson(k, n)!;
    expect(w.lo).toBeCloseTo(lo, 9);
    expect(w.hi).toBeCloseTo(hi, 9);
    expect(w.p).toBe(k / n);
  });

  test("returns null for an empty group", () => {
    expect(wilson(0, 0)).toBeNull();
  });

  test("throws when k is larger than n", () => {
    expect(() => wilson(5, 4)).toThrow();
  });

  test("the interval always contains the rate and stays inside 0 to 1", () => {
    for (const [k, n] of [[0, 3], [3, 3], [1, 1000], [999, 1000]] as const) {
      const w = wilson(k, n)!;
      expect(w.lo).toBeGreaterThanOrEqual(0);
      expect(w.hi).toBeLessThanOrEqual(1);
      expect(w.lo).toBeLessThanOrEqual(w.p);
      expect(w.hi).toBeGreaterThanOrEqual(w.p);
    }
  });
});

describe("rate ratio", () => {
  test("matches a hand calculation (Katz log interval)", () => {
    // 25/5533 against 462/198371
    const r = rateRatio(25, 5533, 462, 198371)!;
    const rr = 25 / 5533 / (462 / 198371);
    const se = Math.sqrt(1 / 25 - 1 / 5533 + 1 / 462 - 1 / 198371);
    expect(r.rr).toBeCloseTo(rr, 12);
    expect(r.lo).toBeCloseTo(Math.exp(Math.log(rr) - 1.959963984540054 * se), 12);
    expect(r.hi).toBeCloseTo(Math.exp(Math.log(rr) + 1.959963984540054 * se), 12);
    expect(r.lo).toBeLessThan(r.rr);
    expect(r.hi).toBeGreaterThan(r.rr);
  });

  test("is null when a count is zero", () => {
    expect(rateRatio(0, 10, 5, 100)).toBeNull();
    expect(rateRatio(5, 10, 0, 100)).toBeNull();
  });
});

describe("seeded random numbers", () => {
  test("same seed gives the same stream", () => {
    const a = mulberry32(20261218);
    const b = mulberry32(20261218);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  test("different seeds differ and values stay in [0, 1)", () => {
    const a = mulberry32(1);
    const b = mulberry32(2);
    expect(a()).not.toBe(b());
    const c = mulberry32(7);
    for (let i = 0; i < 1000; i++) {
      const x = c();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });

  test("binomial draws have about the right mean", () => {
    const rnd = mulberry32(42);
    let sum = 0;
    const reps = 4000;
    for (let i = 0; i < reps; i++) sum += binomialDraw(1000, 0.01, rnd);
    expect(sum / reps).toBeGreaterThan(9.7);
    expect(sum / reps).toBeLessThan(10.3);
  });

  test("binomial edge cases", () => {
    const rnd = mulberry32(1);
    expect(binomialDraw(10, 0, rnd)).toBe(0);
    expect(binomialDraw(10, 1, rnd)).toBe(10);
    expect(binomialDraw(0, 0.5, rnd)).toBe(0);
  });
});

describe("percentile, median and bootstrap", () => {
  test("percentile interpolates and median handles odd and even counts", () => {
    expect(percentileSorted([1, 2, 3, 4], 0.5)).toBe(2.5);
    expect(median([5, 1, 3])).toBe(3);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(percentileSorted([], 0.5)).toBeNaN();
  });

  test("dollars per org bootstrap is repeatable and brackets the plain average", () => {
    const amounts = [500, 800, 1200, 2500, 40000, 900, 1500];
    const n = 5000;
    const one = bootstrapDollarsPerOrg(n, amounts, 500, mulberry32(9))!;
    const two = bootstrapDollarsPerOrg(n, amounts, 500, mulberry32(9))!;
    expect(one).toEqual(two);
    const plain = amounts.reduce((s, x) => s + x, 0) / n;
    expect(one.lo).toBeLessThan(plain);
    expect(one.hi).toBeGreaterThan(plain);
  });

  test("bootstrap gives null when nobody has money", () => {
    expect(bootstrapDollarsPerOrg(100, [], 10, mulberry32(1))).toBeNull();
  });
});
