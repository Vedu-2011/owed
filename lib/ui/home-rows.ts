// The browser-side data for the home search box and "Money near you", built once on the server.
// Served as JSON from /api/home-data so the home HTML does not carry it.
import type { Place } from "@/components/place/data";
import type { OrgResult } from "@/lib/schema";
import { groupRows, type GroupRow } from "@/lib/ui/home-data";
import { nearRows, type NearData } from "@/lib/ui/near-you";

export const HOME_DATA_URL = "/api/home-data";

export interface HomeData { rows: GroupRow[]; near: NearData }

export function nearData(results: readonly OrgResult[], places: readonly Place[]): NearData {
  return {
    rows: nearRows(results),
    towns: places.filter((p) => p.kind === "town").map((p) => ({ name: p.name, county: p.county })),
    counties: places.filter((p) => p.kind === "county").map((p) => p.name),
  };
}

export function homeData(results: readonly OrgResult[], places: readonly Place[]): HomeData {
  return { rows: groupRows(results), near: nearData(results, places) };
}
