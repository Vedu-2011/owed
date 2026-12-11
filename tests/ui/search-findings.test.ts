import { describe, expect, it } from "vitest";
import { closeNames, parseEin, searchOrgs, type SearchDoc } from "@/lib/ui/search";

// Made-up groups only.
const orgs: SearchDoc[] = [
  { ein: "123456789", name: "Maple Hill Parent Teacher Association", city: "Fairview", county: "Marin", altName: null },
  { ein: "987654321", name: "Riverbend Food Pantry", city: "Oakdale", county: "Marin", altName: null },
];

describe("EIN search", () => {
  it("reads 9 digits with or without the dash", () => {
    expect(parseEin("12-3456789")).toBe("123456789");
    expect(parseEin(" 123456789 ")).toBe("123456789");
    expect(parseEin("12345678")).toBeNull();
    expect(parseEin("maple")).toBeNull();
  });
  it("finds the group straight from its EIN", () => {
    expect(searchOrgs(orgs, "12-3456789").map((o) => o.ein)).toEqual(["123456789"]);
    expect(searchOrgs(orgs, "987654321").map((o) => o.name)).toEqual(["Riverbend Food Pantry"]);
    expect(searchOrgs(orgs, "111111111")).toEqual([]);
  });
});

describe("close names", () => {
  it("main search forgives a small slip in words of 5+ letters", () => {
    expect(searchOrgs(orgs, "Rivrbend Pantri").map((o) => o.ein)).toEqual(["987654321"]);
    expect(searchOrgs(orgs, "Mapel")).toEqual([]); // 1 slip in 5 letters is too many for the main search
  });
  it("offers close names when one word matches nothing", () => {
    expect(searchOrgs(orgs, "Riverbend Bakery")).toEqual([]);
    expect(closeNames(orgs, "Riverbend Bakery").map((o) => o.ein)).toContain("987654321");
  });
  it("offers nothing for an EIN or empty text", () => {
    expect(closeNames(orgs, "111111111")).toEqual([]);
    expect(closeNames(orgs, "  ")).toEqual([]);
  });
});

describe("school parent groups (judges3 #6)", () => {
  const schools: SearchDoc[] = [
    { ein: "111111111", name: "Oak Grove Parent Teacher Organization", city: "Fairview", county: "Marin", altName: null },
    { ein: "222222222", name: "Hill Elementary PTA", city: "Oakdale", county: "Marin", altName: null },
    { ein: "333333333", name: "Lake School PTSA", city: "Oakdale", county: "Marin", altName: null },
    { ein: "444444444", name: "Teacher Supply Fund", city: "Oakdale", county: "Marin", altName: null },
  ];
  it("'PTA', 'PTO' or 'PTSA' typed alone finds every school parent group", () => {
    for (const q of ["PTA", "pto", "PTSA"]) {
      expect(searchOrgs(schools, q).map((o) => o.ein).sort()).toEqual(["111111111", "222222222", "333333333"]);
    }
  });
  it("next to other words the short form keeps its exact meaning", () => {
    expect(searchOrgs(schools, "Hill PTA").map((o) => o.ein)).toEqual(["222222222"]);
    expect(searchOrgs(schools, "Oak Grove PTA")).toEqual([]);
  });
});
