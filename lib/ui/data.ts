// Reads the published JSON the site shows. Today: the made-up files in public-data/sample.
// Later the live files (public-data/live, made by the engine lane) plug in here via OWED_DATA=live.
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { isoDate, OrgResultSchema, ORG_KINDS, type OrgResult } from "@/lib/schema";

export const DATA_SOURCE = process.env.OWED_DATA === "live" ? "live" : "sample";
// OWED_DATA_DIR lets tests point at a made-up copy; production uses public-data/<sample|live>.
export const DATA_DIR = process.env.OWED_DATA_DIR ?? path.join(process.cwd(), "public-data", DATA_SOURCE);
const DIR = DATA_DIR;

const IndexSchema = z.object({
  source: z.string(),
  fileDate: isoDate,
  irsDate: isoDate.optional(),
  orgs: z.array(z.object({
    ein: z.string().min(1), name: z.string().min(1), altName: z.string().nullable().optional(), city: z.string(),
    county: z.string().nullable(), kind: z.enum(ORG_KINDS),
  })),
});
export type OrgIndex = z.infer<typeof IndexSchema>;
export type OrgSummary = OrgIndex["orgs"][number];

const EIN_SAFE = /^[A-Za-z0-9-]{1,20}$/;

// The index is read and checked once per server process (live has thousands of rows), not on every request.
let cachedIndex: OrgIndex | null = null;
export function readIndex(): OrgIndex {
  cachedIndex ??= IndexSchema.parse(JSON.parse(fs.readFileSync(path.join(DIR, "index.json"), "utf8")));
  return cachedIndex;
}

/** One organization's file, or null if there is none (bad or unknown EIN). */
export function readOrg(ein: string): OrgResult | null {
  if (!EIN_SAFE.test(ein)) return null;
  const file = path.join(DIR, "orgs", `${ein}.json`);
  if (!fs.existsSync(file)) return null;
  return OrgResultSchema.parse(JSON.parse(fs.readFileSync(file, "utf8")));
}

// Every org file, read once per server process (the home page adds them all up on each visit).
let cachedAll: OrgResult[] | null = null;
export function readAllOrgs(): OrgResult[] {
  cachedAll ??= readIndex().orgs.map((o) => readOrg(o.ein)).filter((r): r is OrgResult => r !== null);
  return cachedAll;
}
