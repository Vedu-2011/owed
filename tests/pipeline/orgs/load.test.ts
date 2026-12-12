import { describe, expect, it } from "vitest";
import { OrgSchema } from "@/lib/schema";
import { classifyOrg, mapOrg, parseHudCounties, zip5 } from "../../../pipeline/orgs/load.mjs";

describe("EO BMF row mapping", () => {
  const row = {
    EIN: "012345678",
    NAME: " Lantern Creek Learning Fund ",
    STATE: "CA",
    SORT_NAME: " Lantern Creek Elementary Foundation ",
    STREET: " 99 Test Oak Way ",
    CITY: " Lantern Creek ",
    ZIP: "09012-0042",
    SUBSECTION: "03",
    STATUS: "01",
    CLASSIFICATION: "1000",
    NTEE_CD: " b11z ",
  };
  const counties = new Map([["09012", "TEST COUNTY"]]);

  it("uses organization fields and preserves raw text codes without reading ICO", () => {
    const raw = {
      ...row,
      get ICO(): string {
        throw new Error("ICO must be ignored");
      },
    };
    const org = mapOrg(raw, counties);
    expect(OrgSchema.parse(org)).toEqual({
      ein: "012345678",
      name: "Lantern Creek Learning Fund",
      altName: "Lantern Creek Elementary Foundation",
      street: "99 Test Oak Way",
      city: "Lantern Creek",
      zip: "09012",
      county: "TEST COUNTY",
      kind: "school_support",
    });
    expect(org).toMatchObject({
      STATE: "CA",
      zip_raw: "09012-0042",
      SUBSECTION: "03",
      STATUS: "01",
      CLASSIFICATION: "1000",
      NTEE_CD: " b11z ",
      ACTIVITY: null,
    });
    expect(org).not.toHaveProperty("ICO");
  });

  it("removes explicitly marked contact suffixes and accepts missing mailing fields", () => {
    expect(mapOrg({
      ...row,
      NAME: "Lantern Creek Learning Fund C/OSYNTHETIC CONTACT",
      STREET: "99 Test Oak Way,ATTN: SYNTHETIC CONTACT",
      SORT_NAME: "C/O SYNTHETIC CONTACT",
      CITY: null,
      ZIP: "UNKNOWN",
    }, counties)).toMatchObject({
      name: "Lantern Creek Learning Fund",
      street: "99 Test Oak Way",
      altName: null,
      city: "",
      zip: "",
      zip_raw: "UNKNOWN",
      county: null,
    });
  });

  it("retains organization names with ordinary care-of phrasing", () => {
    expect(mapOrg({ ...row, NAME: "Lantern Creek Group for Care of Wildlife" }, counties).name)
      .toBe("Lantern Creek Group for Care of Wildlife");
  });

  it.each([{ STATE: "NV" }, { EIN: "12345678" }, { NAME: "  " }])(
    "rejects an invalid registry row %o",
    (fields) => expect(() => mapOrg({ ...row, ...fields }, counties)).toThrow(/California IRS row/),
  );

  it.each([
    [" 09012-0042 ", "09012"],
    ["090120042", "09012"],
    ["09012", "09012"],
    ["09012-0042x", ""],
    ["9.012e4", ""],
    ["", ""],
  ])("normalizes ZIP %j to %j", (input, expected) => expect(zip5(input)).toBe(expected));
});

describe("kind rules", () => {
  it.each([
    ["Cedar Lantern Circle", null, " b94z ", "pta"],
    ["Cedar Lantern P.T.S.A.", null, null, "pta"],
    ["Lantern Creek School PTO", null, "B99", "pta"],
    ["Lantern Creek PTO Fabricators", null, null, "other"],
    ["Lantern Creek Aptara Guild", null, "B99", "other"],
    ["Lantern Creek Elementary Friends", "Friends of Lantern Creek School", null, "school_support"],
    ["Lantern Creek Emergency Foundation", null, "B11", "other"],
    ["Lantern Creek High School", null, "B25", "other"],
    ["Lantern Creek Farm Collective", null, "K20", "other"],
    ["Lantern Creek Food Pantry", null, "Z99", "food"],
    ["Lantern Creek Circle", null, "K31", "food"],
    ["Lantern Creek Circle", null, "H99", "health"],
    ["Lantern Creek Soup Kitchens", null, "O50", "youth"],
    ["Lantern Creek Health Clinic", null, "X20", "faith"],
    ["Lantern Creek Circle", "Lantern Creek Mosque", null, "faith"],
    ["Lantern Creek Circle", "Lantern Creek Youth Center", "???", "youth"],
    ["Lantern Creek Sports Circle", null, "N60", "other"],
    ["Lantern Creek Community Health Clinic", null, "F", "health"],
  ])("classifies %j, %j, %j as %j", (name, altName, ntee, expected) => {
    expect(classifyOrg(name, altName, ntee)).toBe(expected);
  });
});

describe("HUD county lookup", () => {
  function hud(zip: string, state: string, countyCode: string, county: string) {
    return "0000" + zip + "0000" + "TEST TOWN".padEnd(17) + state + countyCode + county.padEnd(15) + "N ";
  }

  it("uses a county only when every source row for that ZIP agrees", () => {
    const input = [
      hud("09012", "CA", "111", "TEST COUNTY"),
      hud("09012", "CA", "111", "TEST COUNTY"),
      hud("09013", "CA", "111", "TEST COUNTY"),
      hud("09013", "CA", "113", "ELM COUNTY"),
      hud("09014", "CA", "111", "TEST COUNTY"),
      hud("09014", "NV", "111", "TEST COUNTY"),
      hud("09015", "NV", "111", "TEST COUNTY"),
    ].join("\r\n");
    const counties = parseHudCounties(input);
    expect([...counties]).toEqual([["09012", "TEST COUNTY"]]);
    expect(counties.get("09016")).toBeUndefined();
  });

  it("rejects a malformed extract", () => {
    expect(() => parseHudCounties("not a ZIP file")).toThrow(/fixed-width HUD ZIP/);
  });
});
