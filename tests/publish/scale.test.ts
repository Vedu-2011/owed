// @vitest-environment node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
// @ts-expect-error plain .mjs module
import { buildScale } from "@/scripts/site-stats/scale.mjs";
import { makeParquet } from "./scale-fixture";

const made: string[] = [];
const parquet = (rows: Parameters<typeof makeParquet>[1]) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "owed-scale-"));
  made.push(dir);
  const file = path.join(dir, "controller_orgs.parquet");
  makeParquet(file, rows);
  return file;
};
afterEach(() => { for (const d of made.splice(0)) fs.rmSync(d, { recursive: true, force: true }); });

const confirmed = (cents: string, properties: number) => ({ cents, properties });

describe("buildScale", () => {
  const rows: Parameters<typeof makeParquet>[1] = [
    ["1", "SAMPLE ELEMENTARY SCHOOL PTA", "100.00"],
    ["2", "TESTVILLE FOOD BANK", "50.25"],
    ["3", "FIRST MADE-UP CHURCH OF NOWHERE", "200.00"],
    ["4", "MADE UP WIDGETS LLC", "1000.00"],
    ["5", "FICTION SCHOOL SUPPLY INC", "10.00"], // school kind AND ends like a company
    ["6", "SECURITIES ONLY FOUNDATION", null], // no cash number
    ["7", "TWO OWNER ROWS FOUNDATION", "40.00"], // same property listed twice
    ["7", "TESTVILLE FOOD BANK", "40.00"],
  ];

  it("counts each property once and sorts it into one kind by rule order", () => {
    const s = buildScale(parquet(rows), confirmed("100.00", 1));
    expect(s.orgLooking).toMatchObject({ properties: 7, propertiesWithCash: 6, cents: "1400.25" });
    expect(s.kinds.school).toMatchObject({ properties: 2, cents: "110.00" });
    expect(s.kinds.church).toMatchObject({ properties: 1, cents: "200.00" });
    expect(s.kinds.foodBank).toMatchObject({ properties: 2, cents: "90.25" });
    expect(s.kinds.other).toMatchObject({ properties: 2, propertiesWithCash: 1, cents: "1000.00" });
    expect(s.endsLikeCompany).toMatchObject({ properties: 2, cents: "1010.00" });
  });

  it("says how much of the org-looking cash is proven, in exact basis points", () => {
    const s = buildScale(parquet(rows), confirmed("100.00", 1));
    expect(s.proven).toEqual({ properties: 1, dollars: 100, cents: "100.00", shareOfDollarsPercent: "7.14" });
  });

  it("never puts a name in the output", () => {
    const text = JSON.stringify(buildScale(parquet(rows), confirmed("100.00", 1)));
    for (const word of ["PTA", "FOOD BANK", "WIDGETS", "TESTVILLE", "NOWHERE"]) expect(text).not.toContain(word);
  });

  it("refuses a Confirmed total bigger than everything org-looking", () => {
    expect(() => buildScale(parquet(rows), confirmed("999999.00", 5))).toThrow(/bigger than all organization-looking/);
  });

  it("fails clearly when the parquet is missing", () => {
    expect(() => buildScale("/nonexistent/controller_orgs.parquet", confirmed("1.00", 1))).toThrow(/missing/);
  });
});
