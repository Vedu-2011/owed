import { describe, expect, test } from "vitest";
import { plainOdds } from "../../analysis/lib/model";
import { applySuppression, type Cell } from "../../analysis/lib/tables";

describe("plain-word odds", () => {
  test("a range that excludes 1 from above reads as '1/x of the odds'", () => {
    expect(plainOdds(0.18, 0.115, 0.29)).toBe("lower odds: about 1/5.6 of the odds (range 1/3.4 to 1/8.7)");
  });
  test("a range that includes 1 says no clear difference, with two decimals under 2", () => {
    expect(plainOdds(1.04, 0.62, 1.5)).toBe("no clear difference (about 1.04 times, range 0.62 to 1.50, includes 1)");
  });
  test("a range above 1 says higher", () => {
    expect(plainOdds(22, 13, 37)).toBe("higher odds: about 22 times (range 13 to 37)");
  });
});

describe("two hidden cells", () => {
  const cell = (id: string, confirmed: number) => ({ id, label: id, orgs: 100, confirmed, rate: 0.01, dollarsPerOrg: 1, dollarsPerOrgLo: 0, dollarsPerOrgHi: 2 }) as unknown as Cell;
  test("a count of 1 to 4 is hidden and the smallest other count goes too", () => {
    const out = applySuppression([cell("a", 3), cell("b", 6), cell("c", 40)]);
    expect(out.map((c) => c.suppressed === true)).toEqual([true, true, false]);
  });
});
