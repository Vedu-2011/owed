import { describe, expect, it } from "vitest";
import { areaOf, assertNoDifferencing, countyKey, observedOverExpected, parseRucc } from "../../analysis/county/lib";
import { differs } from "../../analysis/county/report";

const CSV = [
  "FIPS,State,County_Name,Attribute,Value",
  "06001,CA,Alameda County,Population_2020,1682353",
  "06001,CA,Alameda County,RUCC_2023,1",
  '06001,CA,Alameda County,Description,"Metro - Counties in metro areas of 1 million population or more"',
  "06003,CA,Alpine County,RUCC_2023,8",
  "06079,CA,San Luis Obispo County,RUCC_2023,2",
  "01001,AL,Autauga County,RUCC_2023,2",
].join("\n");

describe("county study helpers", () => {
  it("countyKey matches the IRS file's county names", () => {
    expect(countyKey("San Luis Obispo County")).toBe("SAN LUIS OBISPO");
    expect(countyKey("Alpine")).toBe("ALPINE");
  });

  it("parseRucc keeps one state, reads code and population, handles quoted commas", () => {
    const rows = parseRucc(CSV, "CA");
    expect(rows.map((r) => r.county)).toEqual(["ALAMEDA", "ALPINE", "SAN LUIS OBISPO"]);
    expect(rows[0]).toEqual({ fips: "06001", county: "ALAMEDA", rucc: 1, population2020: 1682353 });
    expect(rows[1].population2020).toBeNull();
  });

  it("parseRucc throws on a missing code", () => {
    expect(() => parseRucc("FIPS,State,County_Name,Attribute,Value\n06001,CA,Alameda County,Population_2020,5", "CA")).toThrow();
  });

  it("areaOf: 1 to 3 metro, 4 to 9 nonmetro, missing unknown", () => {
    expect([1, 3, 4, 9].map(areaOf)).toEqual(["metro", "metro", "nonmetro", "nonmetro"]);
    expect(areaOf(undefined)).toBe("unknown");
    expect(areaOf(null)).toBe("unknown");
  });

  it("observedOverExpected adds the band rates and brackets the ratio", () => {
    const rates = new Map([["0", 0.01], ["9", 0.1]]);
    const group = [
      ...Array.from({ length: 100 }, (_, i) => ({ band: "0", hit: i < 2 })),
      ...Array.from({ length: 10 }, (_, i) => ({ band: "9", hit: i < 1 })),
    ];
    const r = observedOverExpected(group, rates)!;
    expect(r.observed).toBe(3);
    expect(r.expected).toBeCloseTo(2, 10);
    expect(r.ratio).toBeCloseTo(1.5, 10);
    expect(r.lo).toBeLessThan(1.5);
    expect(r.hi).toBeGreaterThan(1.5);
    expect(observedOverExpected([{ band: "0", hit: false }], rates)!.lo).toBe(0);
    expect(() => observedOverExpected([{ band: "5", hit: false }], rates)).toThrow();
  });

  it("differs reads an interval in plain words", () => {
    expect(differs(1.1, 2)).toBe("higher");
    expect(differs(0.5, 0.9)).toBe("lower");
    expect(differs(0.8, 1.2)).toBe("no clear difference");
  });
});

describe("assertNoDifferencing", () => {
  const shown = (k: number) => ({ confirmed: k, suppressed: false });
  const hid = { confirmed: null, suppressed: true, suppressedReason: "small" };
  it("throws when one hidden cell is the remainder", () => {
    expect(() => assertNoDifferencing("g", 10, [shown(7), hid])).toThrow();
  });
  it("throws when hidden cells must all be 1 or all be 4 (the Lake/Tehama case)", () => {
    expect(() => assertNoDifferencing("g", 9, [shown(7), shown(0), hid, hid])).toThrow();
    expect(() => assertNoDifferencing("g", 15, [shown(7), hid, hid])).toThrow();
  });
  it("passes when the hidden sum cannot be split one way only, or the total is hidden", () => {
    expect(() => assertNoDifferencing("g", 12, [shown(7), hid, hid])).not.toThrow();
    expect(() => assertNoDifferencing("g", null, [shown(7), hid])).not.toThrow();
  });
});
