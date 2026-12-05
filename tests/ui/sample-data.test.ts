import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { OrgResultSchema, type OrgResult } from "@/lib/schema";

const DIR = path.join(process.cwd(), "public-data/sample");
const invented = JSON.parse(fs.readFileSync(path.join(DIR, "invented-names.json"), "utf8"));
const allowedNames = new Set<string>([...invented.orgs, ...invented.holders]);
const allowedPlaces = new Set<string>([...invented.cities, ...invented.counties]);

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}
const files = walk(DIR);
const orgFiles = files.filter((f) => f.includes(`${path.sep}orgs${path.sep}`) && f.endsWith(".json"));
const results: OrgResult[] = orgFiles.map((f) => OrgResultSchema.parse(JSON.parse(fs.readFileSync(f, "utf8"))));

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE = /(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/;

describe("sample data (made up)", () => {
  it("has about 10 organizations", () => expect(results.length).toBeGreaterThanOrEqual(10));

  it.each(files.map((f) => [path.relative(DIR, f), f]))("%s has no email or phone number", (_n, f) => {
    const text = fs.readFileSync(f as string, "utf8");
    expect(text).not.toMatch(EMAIL);
    expect(text).not.toMatch(PHONE);
  });

  it("every org and holder name is on the invented list", () => {
    for (const r of results) {
      expect(allowedNames, r.org.name).toContain(r.org.name);
      if (r.org.altName) expect(allowedNames, r.org.altName).toContain(r.org.altName);
      for (const p of r.properties) {
        expect(allowedNames, p.ownerName).toContain(p.ownerName);
        expect(allowedNames, p.holder).toContain(p.holder);
      }
    }
  });

  it("every city and county is invented", () => {
    for (const r of results) {
      expect(allowedPlaces).toContain(r.org.city);
      if (r.org.county) expect(allowedPlaces).toContain(r.org.county);
      for (const p of r.properties) if (p.ownerCity) expect(allowedPlaces).toContain(p.ownerCity);
    }
  });

  it("uses all three tiers", () => {
    const tiers = new Set(results.flatMap((r) => r.matches.map((m) => m.tier)));
    expect([...tiers].sort()).toEqual(["cant_tell", "confirmed", "likely"]);
  });

  it("every match points at a property in the same file, and stored totals equal the sum by tier", () => {
    for (const r of results) {
      const byId = new Map(r.properties.map((p) => [p.id, p]));
      for (const m of r.matches) {
        expect(byId.has(m.propertyId)).toBe(true);
        expect(m.ein).toBe(r.org.ein);
      }
      const sum = (t: string) => Math.round(r.matches.filter((m) => m.tier === t)
        .reduce((s, m) => s + (byId.get(m.propertyId)!.amount ?? 0), 0) * 100) / 100;
      expect(r.totalConfirmed).toBe(sum("confirmed"));
      expect(r.totalLikely).toBe(sum("likely"));
    }
  });

  it("index.json lists every org file, with the same name, city, county and kind", () => {
    const index = JSON.parse(fs.readFileSync(path.join(DIR, "index.json"), "utf8"));
    expect(index.orgs.map((o: { ein: string }) => o.ein).sort()).toEqual(results.map((r) => r.org.ein).sort());
    const byEin = new Map(results.map((r) => [r.org.ein, r.org]));
    for (const o of index.orgs) {
      const org = byEin.get(o.ein)!;
      expect(o).toEqual({ ein: org.ein, name: org.name, city: org.city, county: org.county, kind: org.kind });
      expect(allowedNames).toContain(o.name);
      expect(allowedPlaces).toContain(o.city);
    }
  });
});
