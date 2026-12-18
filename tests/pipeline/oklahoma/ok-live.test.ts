import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { InsightsSchema, insightsSumProblems } from "../../../lib/schema/insights";
import { auditResults, readOrgFiles } from "../../../pipeline/audit/people.mjs";

// The published Oklahoma files (public-data/live/ok). California's files in public-data/live stay as they were.
const ok = path.join(__dirname, "../../../public-data/live/ok");
const ca = path.join(__dirname, "../../../public-data/live");
const read = (dir: string, name: string) => JSON.parse(readFileSync(path.join(dir, name), "utf8"));
const cents = (n: number) => Math.round(n * 100);

interface OrgFile {
  org: { ein: string }; fileDate: string; irsDate: string; totalConfirmed: { cents: string; properties: number };
  properties: { id: string; amount: number | null; claimState: string }[]; matches: { propertyId: string; tier: string }[];
}

describe.skipIf(!existsSync(path.join(ok, "index.json")))("Oklahoma live data (public-data/live/ok)", () => {
  const index = read(ok, "index.json");
  const insights = read(ok, "insights.json");
  const stats = read(ok, "stats.json");
  const orgs = readOrgFiles(path.join(ok, "orgs")) as OrgFile[];

  it("the people check passes on every organization and EVERY property row (not just a sample)", () => {
    const result = auditResults(orgs, { sampleSize: 1_000_000 });
    expect(result.failures).toEqual({ email: 0, phone: 0, representative: 0, person: 0, missingEin: 0, badFile: 0 });
    expect(result.sampled).toBe(result.rows);
    expect(result.ok).toBe(true);
  });

  it("insights.json follows the same contract as California's and its parts add up", () => {
    const parsed = InsightsSchema.parse(insights);
    expect(insightsSumProblems(parsed)).toEqual([]);
    expect(parsed.stats).toBeDefined();
    expect(parsed.finderFee.maxFeesAvoided).toBe(Math.round(cents(parsed.totals.cash) / 10) / 100);
  });

  it("Confirmed totals agree across index, insights and the org files, to the cent", () => {
    expect(insights.totals.cash.toFixed(2)).toBe(index.totals.confirmed.cents);
    expect(insights.totals.properties).toBe(index.totals.confirmed.properties);
    expect(insights.totals.groups).toBe(index.totals.confirmed.orgsWithCash);
    let sumCents = 0;
    let properties = 0;
    for (const file of orgs) {
      const confirmed = new Set(file.matches.filter((m) => m.tier === "confirmed").map((m) => m.propertyId));
      const rows = file.properties.filter((p) => confirmed.has(p.id) && p.claimState !== "paid");
      sumCents += rows.reduce((s, p) => s + cents(p.amount ?? 0), 0);
      properties += rows.length;
    }
    expect(sumCents).toBe(cents(index.totals.confirmed.dollars));
    expect(properties).toBe(index.totals.confirmed.properties);
  });

  it("is dated from the Oklahoma file and never shows a claim state (the file has no claim counts)", () => {
    expect(index.fileDate).toBe("2026-10-29");
    expect(insights.fileDate).toBe("2026-10-29");
    expect(stats.fileDate).toBe("2026-10-29");
    for (const file of orgs) for (const p of file.properties) expect(p.claimState).toBe("unknown");
  });

  it("places are Oklahoma counties only: every county place is the county of an Oklahoma organization", () => {
    const places = read(ok, "places/index.json").places as { slug: string; name: string; kind: string }[];
    const counties = new Set(orgs.map((f) => (f.org as unknown as { county: string | null }).county).filter(Boolean));
    expect(counties.size).toBeGreaterThan(0);
    const countyPlaces = places.filter((p) => p.kind === "county");
    expect(countyPlaces.length).toBeGreaterThan(0);
    for (const place of countyPlaces) expect(counties.has(place.name), place.name).toBe(true);
    for (const file of orgs) expect(file.org.ein).toMatch(/^\d{9}$/);
  });

  it("California's files are separate: no organization is in both states, and California is still dated from its own file", () => {
    const caOrgs = readOrgFiles(path.join(ca, "orgs")) as OrgFile[];
    expect(caOrgs.length).toBeGreaterThan(0);
    const caEins = new Set(caOrgs.map((f) => f.org.ein));
    for (const file of orgs) expect(caEins.has(file.org.ein)).toBe(false);
    expect(read(ca, "index.json").fileDate).not.toBe(index.fileDate);
  });
});
