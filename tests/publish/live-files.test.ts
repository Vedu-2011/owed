// Checks the committed public-data/live files (made by scripts/publish/build-public-data.ts). Counts only, never a name.
import fs from "node:fs";
import path from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import { OrgResultSchema } from "@/lib/schema";
import { PlacesFileSchema } from "@/components/place/data";
import { headline, tierTotal } from "@/lib/ui/money";
import { toCents } from "@/scripts/publish/build";
import { auditResults } from "@/pipeline/audit/people.mjs";

const LIVE = path.join(process.cwd(), "public-data", "live");
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(LIVE, f), "utf8"));
const hasLive = fs.existsSync(path.join(LIVE, "index.json"));
const statsFile = process.env.DATA_DIR ? path.join(process.env.DATA_DIR, "match", "stats.json") : "";

afterAll(() => { delete process.env.OWED_DATA_DIR; delete process.env.OWED_DATA; });

describe.skipIf(!hasLive)("public-data/live", () => {
  const index = hasLive ? read("index.json") : null;
  const orgs = hasLive ? fs.readdirSync(path.join(LIVE, "orgs")).map((f) => read(path.join("orgs", f))) : [];

  it("every org file parses with lib/schema, has both dates, and no owner street", () => {
    expect(orgs.length).toBe(index.orgs.length);
    for (const f of orgs) {
      expect(() => OrgResultSchema.parse(f)).not.toThrow();
      expect(f.fileDate).toBe(index.fileDate);
      expect(f.irsDate).toBe(index.irsDate);
      expect(f.matches.every((m: { tier: string }) => m.tier === "confirmed" || m.tier === "likely")).toBe(true);
      expect(f.properties.every((p: { ownerStreet: unknown }) => p.ownerStreet === null)).toBe(true);
    }
  });

  it("the site's reader loads every file, and its adder gives the index totals to the cent", async () => {
    process.env.OWED_DATA_DIR = LIVE;
    process.env.OWED_DATA = "live";
    vi.resetModules();
    const data = await import("@/lib/ui/data");
    const all = data.readAllOrgs();
    expect(all.length).toBe(index.orgs.length);
    const h = headline(all);
    expect(Math.round(h.dollars * 100)).toBe(toCents(index.totals.confirmed.cents));
    expect(h.orgCount).toBe(index.totals.confirmed.orgsWithCash);
    const likelyCents = all.reduce((s, r) => s + Math.round(tierTotal(r, "likely") * 100), 0);
    expect(likelyCents).toBe(toCents(index.totals.likely.cents));
  });

  it("places, search and index carry both dates; places parse; county totals add up to the orgs that have a county", () => {
    const places = read("places/index.json");
    const search = read("search.json");
    expect(() => PlacesFileSchema.parse(places)).not.toThrow();
    for (const f of [index, places, search]) expect([f.fileDate, f.irsDate]).toEqual([index.fileDate, index.irsDate]);
    expect(search.rows.length).toBe(index.orgs.length);
    const countyCents = places.places.filter((p: { kind: string }) => p.kind === "county")
      .reduce((s: number, p: { confirmedDollars: number }) => s + Math.round(p.confirmedDollars * 100), 0);
    const withCounty = index.orgs.filter((o: { county: string | null }) => o.county)
      .reduce((s: number, o: { totalConfirmed: number }) => s + Math.round(o.totalConfirmed * 100), 0);
    expect(countyCents).toBe(withCounty);
  });

  it("passes the people check (property ids blanked: they are 10-digit numbers its phone pattern misreads)", () => {
    const r = auditResults(orgs.map((f) => ({ ...f, properties: f.properties.map((p: object) => ({ ...p, id: "" })) })));
    expect(r.failures).toEqual({ email: 0, phone: 0, representative: 0, person: 0, missingEin: 0, badFile: 0 });
  });

  it.skipIf(!statsFile || !fs.existsSync(statsFile))("published + withheld Confirmed equals the match job's stats.json to the cent", () => {
    const stats = JSON.parse(fs.readFileSync(statsFile, "utf8"));
    const report = JSON.parse(fs.readFileSync(path.join(process.env.DATA_DIR ?? "", "publish", "report.json"), "utf8"));
    expect([index.fileDate, index.irsDate]).toEqual([stats.fileDate, stats.irsDate]);
    expect(report.confirmed.cents).toBe(index.totals.confirmed.cents);
    expect(toCents(index.totals.confirmed.cents) + report.withheld.cents.confirmed).toBe(toCents(stats.confirmedHeadline));
  });
});
