import { describe, expect, test } from "vitest";
import { applySuppression, buildPartition, type Cell, type Spec } from "../../analysis/lib/tables";
import { mulberry32 } from "../../analysis/lib/stats";
import type { OrgRow } from "../../analysis/lib/load";

function row(ein: string, band: string, dollars: number | null): OrgRow {
  return {
    ein, ntee: null, subsection: "03", status: "01", ruling: "200001", asset: band, income: band, filing: "01", taxPeriod: "202412",
    sameNameCount: 1, addressChanged: false, confirmedDollars: dollars, inConfirmedTier: dollars !== null, nearMiss: false,
  };
}

const spec: Spec = {
  id: "t",
  title: "t",
  groups: [{ id: "a", label: "A" }, { id: "b", label: "B" }, { id: "c", label: "C" }, { id: "d", label: "D" }],
  keyOf: (r) => r.income ?? "d",
};

function many(prefix: string, band: string, orgs: number, withMoney: number): OrgRow[] {
  return Array.from({ length: orgs }, (_, i) => row(`${prefix}${i}`, band, i < withMoney ? 1000 + i : null));
}

function cellOf(cells: readonly Cell[], id: string): Cell {
  return cells.find((c) => c.id === id)!;
}

describe("partitions", () => {
  test("group counts add up to the total and the dollars add up", () => {
    const rows = [...many("a", "a", 500, 20), ...many("b", "b", 300, 12), ...many("c", "c", 200, 0), ...many("d", "d", 100, 7)];
    const p = buildPartition(rows, spec, mulberry32(1));
    expect(p.cells.reduce((s, c) => s + c.orgs, 0)).toBe(rows.length);
    expect(p.cells.reduce((s, c) => s + (c.confirmed ?? 0), 0)).toBe(39);
    const total = rows.reduce((s, r) => s + (r.confirmedDollars ?? 0), 0);
    expect(p.cells.reduce((s, c) => s + (c.dollars ?? 0), 0)).toBeCloseTo(total, 2);
  });

  test("rate, interval and dollars per org are filled for a big cell", () => {
    const rows = [...many("a", "a", 500, 20), ...many("b", "b", 10, 0), ...many("c", "c", 10, 0), ...many("d", "d", 10, 0)];
    const a = cellOf(buildPartition(rows, spec, mulberry32(1)).cells, "a");
    expect(a.rate).toBeCloseTo(0.04, 12);
    expect(a.rateLo!).toBeLessThan(0.04);
    expect(a.rateHi!).toBeGreaterThan(0.04);
    expect(a.dollarsPerOrg!).toBeCloseTo((20 * 1000 + (19 * 20) / 2) / 500, 2);
    expect(a.dollarsPerOrgLo!).toBeLessThanOrEqual(a.dollarsPerOrg!);
    expect(a.dollarsPerOrgHi!).toBeGreaterThanOrEqual(a.dollarsPerOrg!);
  });

  test("the same seed gives the same partition", () => {
    const rows = [...many("a", "a", 400, 30), ...many("b", "b", 400, 9), ...many("c", "c", 50, 6), ...many("d", "d", 50, 0)];
    expect(buildPartition(rows, spec, mulberry32(5))).toEqual(buildPartition(rows, spec, mulberry32(5)));
  });

  test("a row in an unknown group is an error, not a silent drop", () => {
    expect(() => buildPartition([row("x", "zzz", null)], spec, mulberry32(1))).toThrow(/unknown group/);
  });
});

describe("small-cell suppression", () => {
  test("counts of 1 to 4 are hidden, with nothing left that could identify them", () => {
    const rows = [...many("a", "a", 500, 20), ...many("b", "b", 500, 3), ...many("c", "c", 500, 1), ...many("d", "d", 500, 12)];
    const cells = buildPartition(rows, spec, mulberry32(1)).cells;
    for (const id of ["b", "c"]) {
      const c = cellOf(cells, id);
      expect(c.suppressed).toBe(true);
      expect(c.confirmed).toBeNull();
      expect(c.rate).toBeNull();
      expect(c.dollars).toBeNull();
      expect(c.dollarsPerOrg).toBeNull();
      expect(c.medianPerConfirmedOrg).toBeNull();
      expect(c.topOrgShare).toBeNull();
      expect(c.suppressedReason).toBe("small");
    }
    expect(cellOf(cells, "a").confirmed).toBe(20);
  });

  test("a count of 5 is shown and a count of 0 is shown", () => {
    const rows = [...many("a", "a", 500, 5), ...many("b", "b", 500, 0), ...many("c", "c", 500, 9), ...many("d", "d", 500, 12)];
    const cells = buildPartition(rows, spec, mulberry32(1)).cells;
    expect(cellOf(cells, "a").confirmed).toBe(5);
    expect(cellOf(cells, "b").confirmed).toBe(0);
    expect(cellOf(cells, "b").suppressed).toBe(false);
  });

  test("when exactly one cell is hidden the next smallest is hidden too", () => {
    const rows = [...many("a", "a", 500, 2), ...many("b", "b", 500, 8), ...many("c", "c", 500, 30), ...many("d", "d", 500, 0)];
    const cells = buildPartition(rows, spec, mulberry32(1)).cells;
    expect(cellOf(cells, "a").suppressedReason).toBe("small");
    expect(cellOf(cells, "b").suppressedReason).toBe("complement");
    expect(cellOf(cells, "b").confirmed).toBeNull();
    expect(cellOf(cells, "c").confirmed).toBe(30);
    expect(cellOf(cells, "d").confirmed).toBe(0);
  });

  test("when two cells are hidden no extra cell is hidden", () => {
    const rows = [...many("a", "a", 500, 2), ...many("b", "b", 500, 8), ...many("c", "c", 500, 3), ...many("d", "d", 500, 30)];
    const cells = buildPartition(rows, spec, mulberry32(1)).cells;
    expect(cells.filter((c) => c.suppressed).map((c) => c.id).sort()).toEqual(["a", "c"]);
  });

  test("applySuppression does not change its input", () => {
    const rows = [...many("a", "a", 100, 2), ...many("b", "b", 100, 8), ...many("c", "c", 100, 30), ...many("d", "d", 100, 0)];
    const cells = buildPartition(rows, spec, mulberry32(1)).cells;
    const before = JSON.stringify(cells);
    applySuppression(cells);
    expect(JSON.stringify(cells)).toBe(before);
  });
});
