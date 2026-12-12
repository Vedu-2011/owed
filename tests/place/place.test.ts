import { describe, expect, it } from "vitest";
import { MAP_COUNTIES, PlacesFileSchema, SHADE_FILLS, biggestFirst, readPlaces, shadeStep, slugify } from "@/components/place/data";

describe("places data", () => {
  it("map has all 58 California counties with a path", () => {
    expect(MAP_COUNTIES).toHaveLength(58);
    expect(MAP_COUNTIES.every((c) => c.d.startsWith("M") && c.slug.endsWith("-county"))).toBe(true);
  });
  it("practice file parses and every county slug exists on the map", () => {
    const file = PlacesFileSchema.parse(readPlaces());
    const slugs = new Set(MAP_COUNTIES.map((c) => c.slug));
    for (const p of file.places.filter((x) => x.kind === "county")) expect(slugs.has(p.slug)).toBe(true);
  });
  it("sorts biggest first, ties by name", () => {
    const base = { kind: "town" as const, county: null, confirmedOrgCount: 0, likelyOrgCount: 0 };
    const out = biggestFirst([
      { ...base, slug: "b", name: "B", confirmedDollars: 5 },
      { ...base, slug: "a", name: "A", confirmedDollars: 5 },
      { ...base, slug: "c", name: "C", confirmedDollars: 9 },
    ]);
    expect(out.map((p) => p.name)).toEqual(["C", "A", "B"]);
  });
  it("shades: nothing is step 0, the most is step 4, and bad input is step 0", () => {
    expect(shadeStep(0, 100)).toBe(0);
    expect(shadeStep(100, 100)).toBe(4);
    expect(shadeStep(1, 100)).toBe(1);
    expect(shadeStep(5, 0)).toBe(0);
    expect(shadeStep(Number.NaN, 100)).toBe(0);
    expect(SHADE_FILLS).toHaveLength(5);
  });
  it("makes safe slugs", () => {
    expect(slugify("  San José / Test! ")).toBe("san-jose-test");
  });
});

describe("groups with no county", () => {
  it("counts only groups with Confirmed money and no county, from the data", async () => {
    const { leftOutNoCounty } = await import("@/components/place/data");
    const out = leftOutNoCounty({ orgs: [
      { county: null, totalConfirmed: 100.5 }, { county: null, totalConfirmed: 0 },
      { county: "Alameda County", totalConfirmed: 900 }, { county: null, totalConfirmed: 50 },
    ] });
    expect(out).toEqual({ groups: 2, dollars: 150.5 });
    expect(leftOutNoCounty("junk")).toEqual({ groups: 0, dollars: 0 });
  });
});
