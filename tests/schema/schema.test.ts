import { describe, expect, it } from "vitest";
import { MatchSchema, OrgResultSchema, OrgSchema, PropertySchema } from "@/lib/schema";

const org = {
  ein: "FIC-001", name: "Moon Moth PTA", altName: null, street: "1 Lantern Way",
  city: "Juniper Hollow", zip: "00001", county: null, kind: "pta",
};
const property = {
  id: "SAMPLE-0001", ownerName: "The Moon Moth Parent Teacher Association", ownerStreet: null,
  ownerCity: "Juniper Hollow", ownerZip: "00001", amount: 1250.5, type: "Uncashed check",
  holder: "Made-Up Savings Bank", reportedOn: "2025-11-01", claimState: "none",
};
const match = {
  ein: "FIC-001", propertyId: "SAMPLE-0001", tier: "confirmed", nameScore: 100, addressScore: 100,
  why: ["same ZIP", "PTA short form"], aiUsed: false,
  checks: { anchor: true, notAPerson: true, orgListed: true },
};
function without(o: Record<string, unknown>, key: string) {
  const copy = { ...o };
  delete copy[key];
  return copy;
}
const result = { org, properties: [property], matches: [match], totalConfirmed: 1250.5, totalLikely: 0, fileDate: "2026-12-04" };

describe("contracts: good objects parse", () => {
  it("Org", () => expect(OrgSchema.parse(org)).toEqual(org));
  it("Property, including null amount for shares", () => {
    expect(PropertySchema.parse(property)).toEqual(property);
    expect(PropertySchema.parse({ ...property, amount: null, reportedOn: null, ownerCity: null }).amount).toBeNull();
  });
  it("Match in every tier", () => {
    for (const tier of ["confirmed", "likely", "cant_tell"]) expect(MatchSchema.parse({ ...match, tier }).tier).toBe(tier);
  });
  it("OrgResult", () => expect(OrgResultSchema.parse(result)).toEqual(result));
});

describe("contracts: bad objects are rejected", () => {
  it.each([
    ["Org with empty ein", OrgSchema, { ...org, ein: "" }],
    ["Org with unknown kind", OrgSchema, { ...org, kind: "school_district" }],
    ["Org missing altName", OrgSchema, without(org, "altName")],
    ["Property with negative amount", PropertySchema, { ...property, amount: -5 }],
    ["Property with amount as text", PropertySchema, { ...property, amount: "1250" }],
    ["Property with bad claimState", PropertySchema, { ...property, claimState: "claimed" }],
    ["Property with a non-date reportedOn", PropertySchema, { ...property, reportedOn: "last year" }],
    ["Match with unknown tier", MatchSchema, { ...match, tier: "maybe" }],
    ["Match with score over 100", MatchSchema, { ...match, nameScore: 101 }],
    ["Match missing checks", MatchSchema, without(match, "checks")],
    ["Match with why as text", MatchSchema, { ...match, why: "same ZIP" }],
    ["OrgResult with bad fileDate", OrgResultSchema, { ...result, fileDate: "Dec 4" }],
    ["OrgResult with an impossible fileDate", OrgResultSchema, { ...result, fileDate: "2026-02-30" }],
    ["Property with an impossible reportedOn", PropertySchema, { ...property, reportedOn: "2025-13-01" }],
    ["OrgResult with a bad nested property", OrgResultSchema, { ...result, properties: [{ ...property, id: "" }] }],
  ])("%s", (_name, schema, bad) => {
    expect(schema.safeParse(bad).success).toBe(false);
  });
});
