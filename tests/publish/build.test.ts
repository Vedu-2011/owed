// Publisher rules on made-up rows only (no real names).
import { describe, expect, it } from "vitest";
import { buildPublicData, centsText, countyLabel, stripCareOf, titleCase, toCents, type JoinedRow } from "@/scripts/publish/build";
import { OrgResultSchema } from "@/lib/schema";
import { PlacesFileSchema } from "@/components/place/data";
import { tierTotal } from "@/lib/ui/money";
import { problemWithName } from "@/pipeline/audit/people.mjs";

const org = (ein: string, name: string, over: Partial<JoinedRow["org"]> = {}): JoinedRow["org"] => ({
  ein, name, altName: null, street: "1 Pretend Way", city: "JUNIPER HOLLOW", zip: "00001", county: "ALAMEDA", kind: "pta", ...over,
});

let n = 0;
const row = (o: JoinedRow["org"], over: Partial<JoinedRow> = {}): JoinedRow => {
  const id = over.propertyId ?? `P-${++n}`;
  return {
    propertyId: id, ownerRowPropertyId: id, ein: o.ein, tier: "confirmed", nameScore: 100, addressScore: 100, anchor: true,
    why: ["Same name", "Same ZIP code (00001)"], ownerName: o.name, ownerCity: "JUNIPER HOLLOW", ownerZip: "00001",
    amount: "10.10", type: "Refund", holder: "Made-Up Savings Bank", reportedOn: "2024-01-02", claimState: "none", org: o, ...over,
  };
};

const base = { cantTell: { properties: 3, orgs: 2 }, fileDate: "2026-12-02", irsDate: "2026-11-10", nameProblem: problemWithName };
const moon = org("FIC-1", "Moon Moth PTA");
const comet = org("FIC-2", "Copper Comet Foundation", { city: "LARKSPUR VALE", county: "LOS ANGELES", kind: "other" });

describe("money", () => {
  it("adds in cents, skips paid claims, counts shares as $0, and matches the site's own adder", () => {
    const d = buildPublicData({ ...base, rows: [
      row(moon, { amount: "0.10" }), row(moon, { amount: "0.20" }), row(moon, { amount: "99.99", claimState: "paid" }),
      row(moon, { amount: null }), row(moon, { amount: "5.00", tier: "likely" }), row(comet, { amount: "1234.5" }),
    ] });
    expect(d.index.totals.confirmed.cents).toBe("1234.80");
    expect(d.index.totals.confirmed).toMatchObject({ properties: 5, orgs: 2, orgsWithCash: 2 });
    expect(d.index.totals.likely).toMatchObject({ cents: "5.00", properties: 1, orgs: 1 });
    expect(d.index.totals.cantTell).toEqual({ properties: 3, orgs: 2 });
    for (const f of d.orgs) {
      expect(tierTotal(f, "confirmed")).toBe(f.totalConfirmed);
      expect(tierTotal(f, "likely")).toBe(f.totalLikely);
    }
    expect(d.orgs.find((f) => f.org.ein === "FIC-1")?.totalConfirmed).toBe(0.3);
  });
  it("parses money text exactly", () => {
    expect(toCents("12")).toBe(1200);
    expect(toCents("0.5")).toBe(50);
    expect(toCents(null)).toBe(0);
    expect(() => toCents("-1.00")).toThrow();
    expect(centsText(305)).toBe("3.05");
  });
});

describe("what is published", () => {
  const d = buildPublicData({ ...base, rows: [
    row(moon, { ownerName: "Moon Moth PTA C/O Treasurer Office" }), row(moon, { ownerName: "Moon Moth PTA ATTN: front desk" }),
    row(comet, { tier: "likely", ownerName: "Copper Comet Foundation % Pretend Office" }),
  ] });

  it("never publishes an owner street or care-of text", () => {
    for (const f of d.orgs) for (const p of f.properties) {
      expect(p.ownerStreet).toBeNull();
      expect(p.ownerName).not.toMatch(/c\/o|attn|%/i);
    }
    expect(stripCareOf("Lantern Club, c/o Pretend Office")).toBe("Lantern Club");
    expect(stripCareOf("C/O Pretend Office")).toBe("");
    expect(stripCareOf("Lantern Club IN CARE OF Pretend Office")).toBe("Lantern Club");
    expect(stripCareOf("Lantern Hospice Care of Pretend Valley")).toBe("Lantern Hospice Care of Pretend Valley");
    expect(stripCareOf("Lantern Club FAO Pretend Office")).toBe("Lantern Club");
    expect(stripCareOf("Lantern Club Attn. Pretend Office")).toBe("Lantern Club");
    expect(stripCareOf("100% Kids Lantern Club")).toBe("100% Kids Lantern Club");
    expect(stripCareOf("Attic Theater Guild")).toBe("Attic Theater Guild");
  });
  it("every file parses with lib/schema and carries both dates", () => {
    for (const f of d.orgs) {
      expect(() => OrgResultSchema.parse(f)).not.toThrow();
      expect(f).toMatchObject({ fileDate: "2026-12-02", irsDate: "2026-11-10" });
    }
    expect(() => PlacesFileSchema.parse(d.places)).not.toThrow();
    for (const file of [d.index, d.places, d.search]) expect(file).toMatchObject({ fileDate: "2026-12-02", irsDate: "2026-11-10" });
  });
  it("lists every map county, then towns, with Confirmed and Likely money", () => {
    const county = d.places.places.find((p) => p.slug === "alameda-county");
    expect(county).toMatchObject({ name: "Alameda County", kind: "county", confirmedDollars: 20.2, confirmedOrgCount: 1 });
    expect(d.places.places.filter((p) => p.kind === "county")).toHaveLength(58);
    const town = d.places.places.find((p) => p.slug === "larkspur-vale");
    expect(town).toMatchObject({ name: "Larkspur Vale", county: "Los Angeles County", confirmedDollars: 0, likelyDollars: 10.1, likelyOrgCount: 1 });
  });
  it("makes a small search file with one row per published org", () => {
    expect(d.search.rows).toEqual([
      ["FIC-1", "Moon Moth PTA", null, "Juniper Hollow", "Alameda County", "pta"],
      ["FIC-2", "Copper Comet Foundation", null, "Larkspur Vale", "Los Angeles County", "other"],
    ]);
  });
});

describe("safety stops", () => {
  it("refuses a row joined to another property's owner row, a Can't tell row, or a property twice", () => {
    expect(() => buildPublicData({ ...base, rows: [row(moon, { ownerRowPropertyId: "OTHER" })] })).toThrow(/different property/);
    expect(() => buildPublicData({ ...base, rows: [row(moon, { tier: "cant_tell" })] })).toThrow(/not Confirmed or Likely/);
    expect(() => buildPublicData({ ...base, rows: [row(moon, { propertyId: "X" }), row(moon, { propertyId: "X" })] })).toThrow(/twice/);
  });
  it("withholds person-looking names and keeps published + withheld equal to the full total", () => {
    const personLike = org("FIC-3", "Ada Quill"); // made-up two-word name with no org word
    const d = buildPublicData({ ...base, rows: [
      row(moon, { amount: "1.00" }), row(personLike, { amount: "2.00" }),
      row(moon, { amount: "4.00", ownerName: "Ada Quill" }),
      row(comet, { amount: "8.00", org: { ...comet, altName: "Ada Quill" } }),
    ] });
    expect(d.orgs.map((f) => f.org.ein)).toEqual(["FIC-1", "FIC-2"]);
    expect(d.orgs[1].org.altName).toBeNull();
    expect(d.withheld).toMatchObject({ orgs: 1, properties: { confirmed: 2, likely: 0 }, cents: { confirmed: 600, likely: 0 }, altNamesDropped: 1 });
    expect(toCents(d.index.totals.confirmed.cents) + d.withheld.cents.confirmed).toBe(1500);
    expect(JSON.stringify([d.index, d.orgs, d.search, d.places])).not.toContain("Ada Quill");
  });
});

describe("names and places", () => {
  it("title-cases towns and uses the map's county spelling", () => {
    expect(titleCase("SAN LUIS OBISPO")).toBe("San Luis Obispo");
    expect(countyLabel("LOS ANGELES")).toBe("Los Angeles County");
    expect(countyLabel("NOT A COUNTY")).toBeNull();
    expect(countyLabel(null)).toBeNull();
  });
});
