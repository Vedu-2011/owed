// Town and county totals for /places and /place/[slug].
// Live: public-data/live/places/index.json (Owed 6 publishes it). Until then: a made-up practice file below.
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { isoDate } from "@/lib/schema";
import { DATA_SOURCE } from "@/lib/ui/data";
import countyMap from "./ca-counties.json";

const PlaceSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{1,80}$/),
  name: z.string().min(1),
  kind: z.enum(["town", "county"]),
  county: z.string().nullable(), // county name (for a town)
  confirmedDollars: z.number().nonnegative().finite(), // Confirmed only, paid claims left out (day2-decisions #1)
  confirmedOrgCount: z.number().int().nonnegative(),
  likelyOrgCount: z.number().int().nonnegative(),
});
export const PlacesFileSchema = z.object({ fileDate: isoDate, places: z.array(PlaceSchema) });
export type Place = z.infer<typeof PlaceSchema>;
export type PlacesFile = z.infer<typeof PlacesFileSchema>;

export const slugify = (name: string) =>
  name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** County names that have a shape on the map, with the slug the map uses. */
export const MAP_COUNTIES = countyMap.counties.map((c) => ({ name: c.name, slug: c.slug, d: c.d }));
export const MAP_VIEWBOX = countyMap.viewBox;

// Made-up practice numbers: real county names (geography), invented towns. Never shown as real.
const PRACTICE_COUNTY_DOLLARS: Record<string, number> = {
  "Los Angeles": 412000, "San Diego": 188000, Orange: 164000, Alameda: 121000, "Santa Clara": 117000,
  Sacramento: 93000, "San Francisco": 88000, Riverside: 61000, Fresno: 42000, Kern: 28000,
  Humboldt: 12500, Mono: 3200, Inyo: 0,
};
const PRACTICE_TOWNS: [string, string, number, number][] = [
  ["Juniper Hollow", "Los Angeles", 61000, 7], ["Larkspur Vale", "Alameda", 38000, 5],
  ["Moss Lantern", "San Diego", 24500, 4], ["Bramble Ferry", "Humboldt", 9800, 2], ["Pine Kettle", "Fresno", 7400, 2],
];

function practiceFile(): PlacesFile {
  const counties = Object.entries(PRACTICE_COUNTY_DOLLARS).map(([name, dollars]): Place => ({
    slug: `${slugify(name)}-county`, name: `${name} County`, kind: "county", county: null,
    confirmedDollars: dollars, confirmedOrgCount: dollars === 0 ? 0 : Math.max(1, Math.round(dollars / 9000)), likelyOrgCount: Math.round(dollars / 20000),
  }));
  const towns = PRACTICE_TOWNS.map(([name, county, dollars, orgs]): Place => ({
    slug: slugify(name), name, kind: "town", county: `${county} County`,
    confirmedDollars: dollars, confirmedOrgCount: orgs, likelyOrgCount: Math.ceil(orgs / 2),
  }));
  return { fileDate: "2026-12-03", places: [...counties, ...towns] };
}

export function readPlaces(): PlacesFile {
  const file = path.join(process.cwd(), "public-data", DATA_SOURCE, "places", "index.json");
  if (fs.existsSync(file)) return PlacesFileSchema.parse(JSON.parse(fs.readFileSync(file, "utf8")));
  return practiceFile();
}

/** Biggest Confirmed dollars first; ties by name so the order never jumps. */
export function biggestFirst(places: readonly Place[]): Place[] {
  return [...places].sort((a, b) => b.confirmedDollars - a.confirmedDollars || a.name.localeCompare(b.name));
}

/** Shade 0 (nothing) … 4 (most). Square-root scale so one huge county doesn't wash out the rest. */
export function shadeStep(dollars: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (!(dollars > 0) || !(max > 0)) return 0;
  const ratio = Math.sqrt(Math.min(dollars, max) / max);
  return (ratio > 0.75 ? 4 : ratio > 0.5 ? 3 : ratio > 0.25 ? 2 : 1) as 1 | 2 | 3 | 4;
}

export const SHADE_FILLS = ["#ECEAE4", "#DDEFE4", "#A9D6BC", "#4FA074", "#0E5A3A"] as const;

const NoCountyIndexSchema = z.object({
  orgs: z.array(z.object({ county: z.string().nullable(), totalConfirmed: z.number().nonnegative().finite().optional() })),
});

/** Groups with Confirmed money but no county on file: they are in the home-page total but on no county row. Pure, from data. */
export function leftOutNoCounty(index: unknown): { groups: number; dollars: number } {
  const parsed = NoCountyIndexSchema.safeParse(index);
  if (!parsed.success) return { groups: 0, dollars: 0 };
  const rows = parsed.data.orgs.filter((o) => o.county === null && (o.totalConfirmed ?? 0) > 0);
  return { groups: rows.length, dollars: rows.reduce((s, o) => s + (o.totalConfirmed ?? 0), 0) };
}

export function readLeftOutNoCounty(): { groups: number; dollars: number } {
  const file = path.join(process.cwd(), "public-data", DATA_SOURCE, "index.json");
  if (!fs.existsSync(file)) return { groups: 0, dollars: 0 };
  try {
    return leftOutNoCounty(JSON.parse(fs.readFileSync(file, "utf8")));
  } catch {
    return { groups: 0, dollars: 0 };
  }
}
