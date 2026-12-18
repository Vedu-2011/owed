import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
import {
  DEFAULT_VIEW, VIEW_IDS, csvCell, defaultSort, exploreHref, loadTable, nextSort, parseSort, parseView, sortRows, tableToCsv, type ExploreRow,
} from "@/components/explore/model";
import { localize } from "@/components/explore/localize";
import { EXPLORE_EN, EXPLORE_ES } from "@/components/explore/strings";
import { DATA_DIR } from "@/lib/ui/data";

// Made-up groups only.
function row(id: string, over: Partial<ExploreRow> = {}): ExploreRow {
  return { id, label: `Row ${id}`, base: 100, count: 5, dollars: 1000, measure: 5, lo: 3, hi: 8, hidden: false, oneProperty: null, ...over };
}

function fakeDir(): string {
  const dir = mkdtempSync(path.join(os.tmpdir(), "explore-"));
  mkdirSync(path.join(dir, "research"), { recursive: true });
  mkdirSync(path.join(dir, "places"), { recursive: true });
  const cell = (id: string, orgs: number, confirmed: number | null, suppressed = false) => ({
    id, label: `Band ${id}`, orgs, confirmed, dollars: confirmed === null ? null : confirmed * 100, rate: confirmed === null ? null : confirmed / orgs,
    rateLo: confirmed === null ? null : 0.01, rateHi: confirmed === null ? null : 0.2, suppressed,
  });
  writeFileSync(path.join(dir, "research", "left-behind.json"), JSON.stringify({
    dataDates: { controllerFile: "2026-12-16" },
    partitions: [{ id: "size-income", cells: [cell("a", 1000, 10), cell("b", 500, 2), cell("c", 400, null, true)] }, { id: "age", cells: [] }, { id: "field", cells: [] }],
  }));
  const g = (id: string, orgs: number | null, cash: number | null, suppressed: boolean) => ({
    id, label: id, orgs, cash, suppressed, shareOfCash: cash === null ? null : 0.25, shareOfCashRange: cash === null ? null : { lo: 0.1, hi: 0.4 },
    largestPropertyShare: cash === null ? null : 0.7, largestPropertyCash: cash === null ? null : 700, oneProperty: cash === null ? null : true,
  });
  writeFileSync(path.join(dir, "research", "holders.json"), JSON.stringify({
    dataDates: { controllerFile: "2026-12-16" }, reproduce: { bootstrapResamples: 2000 },
    byKind: [g("bank", 20, 1000, false), g("government", null, null, true)],
    byType: [g("T1", 20, 1000, false), g("T2", null, null, true), g("T3", null, null, true)],
  }));
  writeFileSync(path.join(dir, "places", "index.json"), JSON.stringify({
    fileDate: "2026-12-16",
    places: [
      { slug: "x-county", name: "X County", kind: "county", confirmedDollars: 500, confirmedOrgCount: 6 },
      { slug: "small-county", name: "Small County", kind: "county", confirmedDollars: 77, confirmedOrgCount: 3 },
      { slug: "empty-county", name: "Empty County", kind: "county", confirmedDollars: 0, confirmedOrgCount: 0 },
      { slug: "y-town", name: "Y Town", kind: "town", confirmedDollars: 90, confirmedOrgCount: 5 },
    ],
  }));
  return dir;
}

describe("address parsing", () => {
  test("an unknown view falls back to the default, a known one is kept", () => {
    expect(parseView("nope")).toBe(DEFAULT_VIEW);
    expect(parseView(undefined)).toBe(DEFAULT_VIEW);
    expect(parseView(["county", "age"])).toBe("county");
    for (const v of VIEW_IDS) expect(parseView(v)).toBe(v);
  });
  test("a bad sort key falls back to the view's default order", () => {
    expect(parseSort("county", "__proto__", "asc")).toEqual(defaultSort("county"));
    expect(parseSort("size", "dollars", "sideways")).toEqual({ key: "dollars", dir: "desc" });
    expect(parseSort("size", "label", "asc")).toEqual({ key: "label", dir: "asc" });
  });
  test("size and age open in their natural order, the rest by dollars", () => {
    expect(defaultSort("size").key).toBeNull();
    expect(defaultSort("age").key).toBeNull();
    expect(defaultSort("holder")).toEqual({ key: "dollars", dir: "desc" });
  });
  test("a second click flips the order, a new column starts biggest first (text A to Z)", () => {
    expect(nextSort({ key: "dollars", dir: "desc" }, "dollars")).toEqual({ key: "dollars", dir: "asc" });
    expect(nextSort({ key: "dollars", dir: "desc" }, "count")).toEqual({ key: "count", dir: "desc" });
    expect(nextSort({ key: "dollars", dir: "desc" }, "label")).toEqual({ key: "label", dir: "asc" });
  });
  test("links carry the view and the sort", () => {
    expect(exploreHref("/explore", "age", null)).toBe("/explore?view=age");
    expect(exploreHref("/es/explore/csv", "county", { key: "dollars", dir: "asc" })).toBe("/es/explore/csv?view=county&sort=dollars&dir=asc");
  });
});

describe("sortRows", () => {
  const rows = [row("a", { dollars: 10 }), row("b", { dollars: 30 }), row("c", { hidden: true, dollars: null }), row("d", { dollars: 20 })];
  test("biggest first, hidden rows always last", () => {
    expect(sortRows(rows, { key: "dollars", dir: "desc" }).map((r) => r.id)).toEqual(["b", "d", "a", "c"]);
    expect(sortRows(rows, { key: "dollars", dir: "asc" }).map((r) => r.id)).toEqual(["a", "d", "b", "c"]);
  });
  test("no key keeps the file's order, and the input list is not changed", () => {
    const copy = [...rows];
    expect(sortRows(rows, { key: null, dir: "asc" }).map((r) => r.id)).toEqual(["a", "b", "c", "d"]);
    sortRows(rows, { key: "dollars", dir: "desc" });
    expect(rows).toEqual(copy);
  });
  test("text sorts A to Z and ties keep the file's order", () => {
    const t = [row("1", { label: "Beta" }), row("2", { label: "alpha" }), row("3", { label: "Beta" })];
    expect(sortRows(t, { key: "label", dir: "asc" }).map((r) => r.id)).toEqual(["2", "1", "3"]);
  });
});

describe("loadTable", () => {
  const dir = fakeDir();
  test("size view turns the rate into 'per 1,000' and keeps the range, and hides a hidden cell", () => {
    const t = loadTable(dir, "size")!;
    expect(t.unit).toBe("per1000");
    expect(t.rows[0]).toMatchObject({ base: 1000, count: 10, dollars: 1000, measure: 10, lo: 10, hi: 200, hidden: false });
    const hidden = t.rows[2];
    expect(hidden).toMatchObject({ hidden: true, count: null, dollars: null, measure: null, base: 400 });
  });
  test("holder view keeps a hidden kind as a hidden row, type view counts hidden types instead", () => {
    const kinds = loadTable(dir, "holder")!;
    expect(kinds.unit).toBe("percent");
    expect(kinds.rows.map((r) => [r.id, r.hidden])).toEqual([["bank", false], ["government", true]]);
    expect(kinds.rows[0]).toMatchObject({ measure: 25, lo: 10, hi: 40, oneProperty: { share: 0.7, dollars: 700 } });
    expect(kinds.resamples).toBe(2000);
    const types = loadTable(dir, "type")!;
    expect(types.rows.map((r) => r.id)).toEqual(["T1"]);
    expect(types.hiddenLeftOut).toBe(2);
  });
  test("county view lists counties only and has no range", () => {
    const t = loadTable(dir, "county")!;
    expect(t.rows.map((r) => r.id)).toEqual(["x-county", "small-county", "empty-county"]);
    expect(t.unit).toBeNull();
    expect(t.rows[0]).toMatchObject({ measure: null, lo: null, hi: null, count: 6, dollars: 500 });
  });
  test("a county with 1 to 4 organizations is hidden; one with none is shown", () => {
    const t = loadTable(dir, "county")!;
    expect(t.rows.find((r) => r.id === "small-county")).toMatchObject({ hidden: true, count: null, dollars: null });
    expect(t.rows.find((r) => r.id === "empty-county")).toMatchObject({ hidden: false, count: 0 });
  });
  test("only a column the view really has can be sorted", () => {
    expect(parseSort("county", "measure", "asc")).toEqual(defaultSort("county"));
    expect(parseSort("county", "base", "asc")).toEqual(defaultSort("county"));
    expect(parseSort("holder", "base", "asc")).toEqual(defaultSort("holder"));
    expect(parseSort("size", "base", "asc")).toEqual({ key: "base", dir: "asc" });
  });
  test("Spanish labels are sorted as Spanish words, the same on the page and in the CSV", () => {
    const es = localize(loadTable(dir, "size")!, EXPLORE_ES);
    const raw = loadTable(dir, "size")!;
    expect(es.rows.map((r) => r.id)).toEqual(raw.rows.map((r) => r.id));
    const sorted = sortRows(es.rows, { key: "label", dir: "asc" }).map((r) => r.label);
    expect(sorted).toEqual([...sorted].sort((a, b) => a.localeCompare(b)));
  });
  test("a missing or broken file gives null, not a crash", () => {
    expect(loadTable(path.join(os.tmpdir(), "no-such-explore-dir"), "size")).toBeNull();
    const bad = mkdtempSync(path.join(os.tmpdir(), "explore-bad-"));
    mkdirSync(path.join(bad, "research"));
    writeFileSync(path.join(bad, "research", "left-behind.json"), "{ not json");
    expect(loadTable(bad, "size")).toBeNull();
  });
});

describe("csv", () => {
  test("cells that a spreadsheet would run as a formula get an apostrophe, and quotes are escaped", () => {
    expect(csvCell("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(csvCell("@x")).toBe("'@x");
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell(null)).toBe("");
    expect(csvCell(12.5)).toBe("12.5");
    expect(csvCell(-3)).toBe("-3");
  });
  test("the file has a header, one line per row, keeps the sort and shows hidden rows as hidden", () => {
    const t = loadTable(fakeDir(), "size")!;
    const csv = tableToCsv(t, sortRows(t.rows, { key: "dollars", dir: "asc" }));
    const lines = csv.trimEnd().split("\r\n");
    expect(lines[0]).toBe("view,label,organizations_on_irs_list,organizations_with_confirmed_money,dollars,measure,range_low,range_high,measure_unit,hidden");
    expect(lines).toHaveLength(4);
    expect(lines[1]).toContain("Band b");
    expect(lines[3]).toBe("size,Band c,400,,,,,,,true");
  });
});

describe("strings", () => {
  test("every view has words in both languages and the two safety lines", () => {
    for (const t of [EXPLORE_EN, EXPLORE_ES]) {
      for (const v of VIEW_IDS) {
        expect(t.views[v].title.length).toBeGreaterThan(3);
        expect(t.views[v].about.length).toBeGreaterThan(20);
        expect(t.views[v].care.length).toBeGreaterThan(20);
      }
    }
    expect(EXPLORE_EN.safetyLine).toBe("Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.");
    expect(EXPLORE_EN.learningLine).toBe("For learning and checking only. Not financial or legal advice.");
    expect(EXPLORE_ES.safetyLine).toMatch(/Nunca le pague a nadie/);
    expect(EXPLORE_ES.learningLine).toMatch(/No es consejo financiero ni legal/);
  });
  test("Spanish labels exist for every size, age and field row in the real file", () => {
    for (const view of ["size", "age", "field"] as const) {
      const t = loadTable(DATA_DIR.replace(/sample$/, "live"), view);
      if (!t) continue;
      for (const r of t.rows) expect(EXPLORE_ES.labelFor(view, r.id, "FALLBACK"), `${view}/${r.id}`).not.toBe("FALLBACK");
    }
  });
  test("every holder kind has a Spanish name and an English name", () => {
    for (const k of ["bank", "insurance", "health_plan", "payments", "payroll_vendor", "government", "other"]) {
      expect(EXPLORE_ES.holderKind(k, "FALLBACK")).not.toBe("FALLBACK");
      expect(EXPLORE_EN.holderKind(k, "FALLBACK")).not.toBe("FALLBACK");
    }
  });
});
