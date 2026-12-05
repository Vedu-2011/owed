import { describe, expect, it } from "vitest";
import { readAllOrgs, readIndex, readOrg } from "@/lib/ui/data";
import { formatDate, formatDollars, headline, tierTotal } from "@/lib/ui/money";
import { searchOrgs } from "@/lib/ui/search";

describe("money (code adds it up)", () => {
  const all = readAllOrgs();
  it("headline counts Confirmed only", () => {
    const h = headline(all);
    const expected = all.reduce((s, r) => s + r.totalConfirmed, 0);
    expect(h.dollars).toBeCloseTo(expected, 2);
    expect(h.orgCount).toBe(all.filter((r) => r.totalConfirmed > 0).length);
  });
  it("likely and can't-tell money never reaches the headline", () => {
    const onlyUnsure = all.filter((r) => r.matches.every((m) => m.tier !== "confirmed"));
    expect(onlyUnsure.length).toBeGreaterThan(0);
    expect(headline(onlyUnsure)).toEqual({ dollars: 0, orgCount: 0 });
  });
  it("tier totals match the stored totals", () => {
    for (const r of all) {
      expect(tierTotal(r, "confirmed")).toBe(r.totalConfirmed);
      expect(tierTotal(r, "likely")).toBe(r.totalLikely);
    }
  });
  it("formats", () => {
    expect(formatDollars(1234.5)).toBe("$1,235");
    expect(formatDollars(1234.5, { cents: true })).toBe("$1,234.50");
    expect(formatDate("2026-12-03")).toBe("December 3, 2026");
  });
});

describe("data + search", () => {
  it("rejects unsafe or unknown EINs", () => {
    expect(readOrg("../../etc/passwd")).toBeNull();
    expect(readOrg("FIC-999")).toBeNull();
    expect(readOrg("FIC-001")?.org.name).toBeTruthy();
  });
  it("finds by name words, by town, and ignores case and &", () => {
    const orgs = readIndex().orgs;
    expect(searchOrgs(orgs, "moon moth").map((o) => o.ein)).toEqual(["FIC-001"]);
    expect(searchOrgs(orgs, "HEARTH & HUSH").map((o) => o.ein)).toEqual(["FIC-003"]);
    expect(searchOrgs(orgs, "juniper hollow").length).toBeGreaterThan(1);
    expect(searchOrgs(orgs, "   ")).toEqual([]);
    expect(searchOrgs(orgs, "zzzz")).toEqual([]);
  });
});
