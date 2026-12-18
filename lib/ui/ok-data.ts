// Oklahoma's published files (public-data/live/ok). Same contract as California's, read from a fixed folder
// so /ok works whatever OWED_DATA says. Every Oklahoma row has claimState "unknown": no claim wording on /ok.
import fs from "node:fs";
import path from "node:path";
import { OrgResultSchema, type OrgResult } from "@/lib/schema";
import { groupRows, type GroupRow } from "@/lib/ui/home-data";
import { tierTotal } from "@/lib/ui/money";

const OK_DIR = path.join(process.cwd(), "public-data", "live", "ok");
const EIN_SAFE = /^[A-Za-z0-9-]{1,20}$/;

/** Oklahoma's own site, where anyone can look up and claim for free (docs/DATA-NOTES.md "Oklahoma"). */
export const OK_CLAIM_URL = "https://yourmoney.ok.gov/";
export const OK_BLIND_CHECK = { right: 99, wrong: 0, of: 100 } as const;

export interface OkIndex {
  fileDate: string;
  irsDate: string;
  totals: { confirmed: { dollars: number; properties: number; orgs: number } };
}

let cachedIndex: OkIndex | null = null;
export function readOkIndex(): OkIndex {
  cachedIndex ??= JSON.parse(fs.readFileSync(path.join(OK_DIR, "index.json"), "utf8")) as OkIndex;
  return cachedIndex;
}

export function readOkOrg(ein: string): OrgResult | null {
  if (!EIN_SAFE.test(ein)) return null;
  const file = path.join(OK_DIR, "orgs", `${ein}.json`);
  if (!fs.existsSync(file)) return null;
  return OrgResultSchema.parse(JSON.parse(fs.readFileSync(file, "utf8")));
}

let cachedAll: OrgResult[] | null = null;
export function readAllOkOrgs(): OrgResult[] {
  cachedAll ??= fs.readdirSync(path.join(OK_DIR, "orgs")).filter((f) => f.endsWith(".json"))
    .map((f) => readOkOrg(f.replace(/\.json$/, ""))).filter((r): r is OrgResult => r !== null);
  return cachedAll;
}

export function okGroupRows(): GroupRow[] {
  return groupRows(readAllOkOrgs());
}

/** Groups in a county, from the org files (not from the places file, so the two can never disagree). */
export function okCounties(): { name: string; groups: number; dollars: number }[] {
  const byCounty = new Map<string, { groups: number; cents: number }>();
  for (const r of readAllOkOrgs()) {
    const cents = Math.round(tierTotal(r, "confirmed") * 100);
    if (cents <= 0 || !r.org.county) continue;
    const row = byCounty.get(r.org.county) ?? { groups: 0, cents: 0 };
    byCounty.set(r.org.county, { groups: row.groups + 1, cents: row.cents + cents });
  }
  return [...byCounty].map(([name, v]) => ({ name, groups: v.groups, dollars: v.cents / 100 }))
    .sort((a, b) => b.dollars - a.dollars || a.name.localeCompare(b.name));
}
