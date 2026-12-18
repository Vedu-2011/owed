import { describe, expect, it } from "vitest";
import { readPlaces } from "@/components/place/data";
import { readAllOrgs } from "@/lib/ui/data";
import { groupRows } from "@/lib/ui/home-data";
import { homeData } from "@/lib/ui/home-rows";
import { nearRows } from "@/lib/ui/near-you";

describe("homeData (served at /api/home-data)", () => {
  const results = readAllOrgs();
  const places = readPlaces().places;
  const d = homeData(results, places);

  it("carries every search row and every near-you row, unchanged", () => {
    expect(d.rows).toEqual(groupRows(results));
    expect(d.near.rows).toEqual(nearRows(results));
  });

  it("lists towns with their county and every county name from the places file", () => {
    expect(d.near.towns.length).toBe(places.filter((p) => p.kind === "town").length);
    expect(d.near.counties).toEqual(places.filter((p) => p.kind === "county").map((p) => p.name));
  });
});
