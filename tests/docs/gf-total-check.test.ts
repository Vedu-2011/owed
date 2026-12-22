import { describe, expect, it } from "vitest";
import { checkPlace, figures, strayTotals } from "../../scripts/gf/total-check.mjs";

const f = figures({ totals: { confirmed: { dollars: 3977248.02, orgsWithCash: 487 } } });

describe("total-check", () => {
  it("formats the live total three ways", () => {
    expect(f).toEqual({ exact: "$3,977,248.02", whole: "$3,977,248", millions: "$3.98M", groups: "487" });
  });

  it("passes a place with the money and the group count", () => {
    expect(checkPlace("x", "Owed found $3,977,248.02 for 487 groups.", f, ["exact"]).pass).toBe(true);
  });

  it("fails a place with an old total", () => {
    const r = checkPlace("x", "Owed found $3,912,000 for 487 groups.", f, ["exact", "whole"]);
    expect(r.pass).toBe(false);
    expect(r.why).toContain("missing");
  });

  it("flags a stray total next to the right one", () => {
    expect(strayTotals("$3,977,248 here, $3,901,111 there", f)).toEqual(["$3,901,111"]);
  });

  it("allows the BUILD 4 ALL total and a 'no claim yet' part", () => {
    expect(strayTotals("Before: $3,674,775.50. Now $3,224,237 has no claim yet.", f)).toEqual([]);
  });

  it("fails when the group count is wrong", () => {
    expect(checkPlace("x", "$3,977,248 for 486 groups", f, ["whole"]).pass).toBe(false);
  });
});
