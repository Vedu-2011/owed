import { describe, expect, it } from "vitest";
import { searchOrgs } from "@/lib/ui/search";
import type { OrgSummary } from "@/lib/ui/data";

// 10,000 made-up groups (no real names).
const WORDS = ["Moon", "Moth", "River", "Cedar", "Maple", "Fable", "Juniper", "Harbor", "Lantern", "Pebble", "Orchard", "Meadow"];
const KINDS = ["PTA", "Booster Club", "Food Bank", "Arts Foundation", "Little League"];
const TOWNS = ["Juniper Hollow", "Cobble Creek", "Lantern Bay", "Fable Falls", "Pebble Run"];
const orgs: OrgSummary[] = Array.from({ length: 10_000 }, (_, i) => ({
  ein: `T-${i}`,
  name: `${WORDS[i % 12]} ${WORDS[(i * 7 + 3) % 12]} ${KINDS[i % 5]} ${i}`,
  altName: i % 50 === 0 ? `Nickname ${i}` : null,
  city: TOWNS[i % 5], county: i % 3 ? "Fable County" : null, kind: "pta",
}));

describe("search on 10k made-up groups", () => {
  it("answers in under 100 ms after the first (index-building) search", () => {
    searchOrgs(orgs, "moon"); // builds the index
    const t = performance.now();
    for (const q of ["river cedar", "pta lantern bay", "food bank fable", "nickname 50", "parent teacher"]) searchOrgs(orgs, q);
    expect((performance.now() - t) / 5).toBeLessThan(100);
  });
  it("first search including the index build is also fast enough", () => {
    const fresh = orgs.map((o) => ({ ...o }));
    const t = performance.now();
    searchOrgs(fresh, "harbor maple");
    expect(performance.now() - t).toBeLessThan(1500);
  });
  it("finds by other name and by short form, and needs every word", () => {
    expect(searchOrgs(orgs, "nickname 100").map((o) => o.ein)).toContain("T-100");
    expect(searchOrgs(orgs, "pta").length).toBeGreaterThan(0);
    expect(searchOrgs(orgs, "moon zzzz")).toEqual([]);
  });
});
