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
  it("offers close names when a word is misspelled", () => {
    expect(searchOrgs(orgs, "Rivrbend Pantri")).toEqual([]);
    expect(closeNames(orgs, "Rivrbend Pantri").map((o) => o.ein)).toContain("987654321");
  });
  it("offers nothing for an EIN or empty text", () => {
    expect(closeNames(orgs, "111111111")).toEqual([]);
    expect(closeNames(orgs, "  ")).toEqual([]);
  });
});
