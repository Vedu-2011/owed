// Every computed number on the redesigned home page. Made-up groups only (no real names in tests).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { OrgKind, OrgResult, Tier } from "@/lib/schema";
import { readPlaces } from "@/components/place/data";
import { DATA_DIR, readAllOrgs } from "@/lib/ui/data";
import {
  biggestStandsOut, countyTotals, findPool, groupRows, kindGroupOf, kindTotals, placeSlug, plainType, shareFacts, topGroups,
} from "@/lib/ui/home-data";
import { HOME_STRINGS } from "@/lib/ui/home-strings";
import { homeFacts, tierTotal } from "@/lib/ui/money";
import { readStats } from "@/lib/ui/stats";

type P = { amount: number | null; tier: Tier; paid?: boolean };
let seq = 0;
function org(name: string, kind: OrgKind, county: string | null, props: P[]): OrgResult {
  const ein = `T-${++seq}`;
  const properties = props.map((p, i) => ({
    id: `${ein}-${i}`, ownerName: name.toUpperCase(), ownerStreet: null, ownerCity: "Pebble Town", ownerZip: "90000",
    amount: p.amount, type: "AC01: CHECKING ACCOUNTS", holder: "Sample Bank", reportedOn: null,
    claimState: p.paid ? ("paid" as const) : ("none" as const),
  }));
  const matches = props.map((p, i) => ({
    ein, propertyId: `${ein}-${i}`, tier: p.tier, nameScore: 100, addressScore: 100, why: ["Same ZIP"], aiUsed: false,
    checks: { anchor: true, notAPerson: true, orgListed: true },
  }));
  return {
    org: { ein, name, altName: null, street: "", city: "Pebble Town", zip: "90000", county, kind },
    properties, matches, totalConfirmed: 0, totalLikely: 0, fileDate: "2026-12-02",
  };
}

const A = org("Acorn Lantern PTA", "pta", "Fable County", [{ amount: 100.1, tier: "confirmed" }, { amount: 50, tier: "likely" }]);
const B = org("Bramble Food Pantry", "food", "Fable County", [{ amount: 1000, tier: "confirmed" }, { amount: 999, tier: "confirmed", paid: true }]);
const C = org("Cobble Youth Club", "youth", null, [{ amount: 10.2, tier: "confirmed" }, { amount: null, tier: "confirmed" }]);
const D = org("Dapple School Friends", "school_support", "Moss County", [{ amount: 20, tier: "confirmed" }]);
const E = org("Ember Chapel", "faith", "Moss County", [{ amount: 5, tier: "likely" }]);
const ALL = [A, B, C, D, E];

describe("top groups", () => {
  it("lists Confirmed cash only, biggest first, never a $0 group", () => {
    const top = topGroups(ALL);
    expect(top.map((g) => g.name)).toEqual(["Bramble Food Pantry", "Acorn Lantern PTA", "Dapple School Friends", "Cobble Youth Club"]);
    expect(top[0].dollars).toBe(1000); // the paid $999 is left out
    expect(top[3].confirmedProperties).toBe(2); // the not-cash property still counts as a property
    expect(topGroups(ALL, 2)).toHaveLength(2);
  });
  it("search rows carry every group, including ones with no Confirmed cash", () => {
    expect(groupRows(ALL)).toHaveLength(5);
    expect(groupRows(ALL).at(-1)?.dollars).toBe(0);
  });
});

describe("share facts (the honest line)", () => {
  it("biggest share, the total without it and the median", () => {
    const f = shareFacts(ALL)!;
    expect(f.total).toEqual({ dollars: 1130.3, orgCount: 4 });
    expect(f.biggest).toEqual({ dollars: 1000, percent: 88.5 });
    expect(f.withoutBiggest).toEqual({ dollars: 130.3, orgCount: 3 });
    expect(f.median).toBe(20); // middle of 10.20, 20, 100.10 (the biggest, 1000, is left out like the sentence says)
  });
  it("even count averages the two middle ones; one group gives 0; no money gives null", () => {
    expect(shareFacts([A, B, D])!.median).toBe(60.05); // 20 and 100.10 once 1000 is left out
    expect(shareFacts([B])!.median).toBe(0);
    expect(shareFacts([E])).toBeNull();
  });
  it("agrees with the existing home headline", () => {
    const f = shareFacts(ALL)!;
    const h = homeFacts(ALL);
    expect(f.total).toEqual(h.headline);
    expect(f.biggest).toEqual(h.biggest);
  });
});

describe("kind totals", () => {
  it("PTAs and school support share one bar; all kinds listed; biggest first", () => {
    const k = kindTotals(ALL);
    expect(k.map((x) => x.group)).toEqual(["food", "schools", "youth", "health", "faith", "other"]);
    expect(k.find((x) => x.group === "schools")).toEqual({ group: "schools", dollars: 120.1, orgCount: 2 });
    expect(k.find((x) => x.group === "faith")).toEqual({ group: "faith", dollars: 0, orgCount: 0 }); // Likely only
    expect(kindGroupOf("pta")).toBe("schools");
  });
  it("adds up to the headline", () => {
    const sum = kindTotals(ALL).reduce((s, k) => s + Math.round(k.dollars * 100), 0) / 100;
    expect(sum).toBe(homeFacts(ALL).headline.dollars);
  });
});

describe("county totals", () => {
  it("sums by county, keeps no-county groups aside, slugs match the map", () => {
    const c = countyTotals(ALL);
    expect(c.counties).toEqual([
      { slug: "fable-county", name: "Fable County", dollars: 1100.1, orgCount: 2 },
      { slug: "moss-county", name: "Moss County", dollars: 20, orgCount: 1 },
    ]);
    expect(c.noCounty).toEqual({ dollars: 10.2, orgCount: 1 });
    expect(placeSlug("San Luis Obispo County")).toBe("san-luis-obispo-county");
  });
  it("counts a group with only non-cash Confirmed records, like the /places file does (no dollars added)", () => {
    const F = org("Fern Reading Circle", "other", "Moss County", [{ amount: null, tier: "confirmed" }]);
    const G = org("Gorse Garden Club", "other", "Moss County", [{ amount: 7, tier: "likely" }]);
    const c = countyTotals([D, F, G]);
    expect(c.counties).toEqual([{ slug: "moss-county", name: "Moss County", dollars: 20, orgCount: 2 }]);
    expect(c.noAmount).toBe(1); // F: counted in its county, but not in the headline group count
  });
  it("map counties + no-county = headline", () => {
    const c = countyTotals(ALL);
    const cents = c.counties.reduce((s, x) => s + Math.round(x.dollars * 100), 0) + Math.round(c.noCounty.dollars * 100);
    expect(cents / 100).toBe(homeFacts(ALL).headline.dollars);
  });
});

describe("biggest group line under the headline", () => {
  it("shows only when one group is at least a fifth of the total and there are others", () => {
    expect(biggestStandsOut(shareFacts(ALL))).toBe(true); // Bramble holds 1000 of 1130.3
    const even = [org("Hazel One", "other", null, [{ amount: 10, tier: "confirmed" }]), org("Hazel Two", "other", null, [{ amount: 10, tier: "confirmed" }]),
      org("Hazel Three", "other", null, [{ amount: 10, tier: "confirmed" }]), org("Hazel Four", "other", null, [{ amount: 10, tier: "confirmed" }]),
      org("Hazel Five", "other", null, [{ amount: 10, tier: "confirmed" }]), org("Hazel Six", "other", null, [{ amount: 10, tier: "confirmed" }])];
    expect(biggestStandsOut(shareFacts(even))).toBe(false); // each is 16.7%
    expect(biggestStandsOut(shareFacts([A]))).toBe(false); // only one group
    expect(biggestStandsOut(null)).toBe(false);
  });
  it("reads the same numbers in English and Spanish", () => {
    expect(HOME_STRINGS.en.biggestUpTop("$1,000", "88.5", "$130", "3 groups")).toBe("One group holds $1,000 of this (88.5%). Without it, the total is $130 for 3 groups.");
    expect(HOME_STRINGS.es.biggestUpTop("$1,000", "88.5", "$130", "3 grupos")).toBe("Un solo grupo tiene $1,000 de esto (88.5%). Sin él, el total es $130 para 3 grupos.");
  });
});

describe("random find pool", () => {
  it("one card per group with Confirmed cash, its biggest unpaid cash property, plain type words", () => {
    const pool = findPool(ALL);
    expect(pool.map((c) => c.name).sort()).toEqual(["Acorn Lantern PTA", "Bramble Food Pantry", "Cobble Youth Club", "Dapple School Friends"]);
    const b = pool.find((c) => c.name === "Bramble Food Pantry")!;
    expect(b.amount).toBe(1000);
    expect(b.type).toBe("Checking accounts");
    expect(b.why).toEqual(["Same ZIP"]);
  });
  it("caps the pool and spreads it", () => {
    expect(findPool(ALL, 2)).toHaveLength(2);
    expect(new Set(findPool(ALL, 2).map((c) => c.ein)).size).toBe(2);
  });
  it("plain type words", () => {
    expect(plainType("AC01: CHECKING ACCOUNTS")).toBe("Checking accounts");
    expect(plainType("MS16 - MISC CHECKS")).toBe("Misc checks");
    expect(plainType("Uncashed check")).toBe("Uncashed check");
  });
});

describe("active data set (sample or live)", () => {
  const all = readAllOrgs();
  it("top 10 never exceeds the headline and is sorted", () => {
    const top = topGroups(all);
    const head = homeFacts(all).headline.dollars;
    expect(top.reduce((s, g) => s + g.dollars, 0)).toBeLessThanOrEqual(head + 0.001);
    for (let i = 1; i < top.length; i++) expect(top[i - 1].dollars).toBeGreaterThanOrEqual(top[i].dollars);
    expect(top[0]?.dollars ?? 0).toBeCloseTo(Math.max(0, ...all.map((r) => tierTotal(r, "confirmed"))), 2);
  });
  it.skipIf(!fs.existsSync(path.join(DATA_DIR, "places", "index.json")))("each county's dollars and group count are the same on the home page and /places", () => {
    const home = new Map(countyTotals(all).counties.map((c) => [c.slug, c]));
    for (const p of readPlaces().places.filter((x) => x.kind === "county")) {
      const h = home.get(p.slug);
      expect({ slug: p.slug, cents: Math.round((h?.dollars ?? 0) * 100), groups: h?.orgCount ?? 0 })
        .toEqual({ slug: p.slug, cents: Math.round(p.confirmedDollars * 100), groups: p.confirmedOrgCount });
    }
    // County counts + no-county groups = the headline count + the groups with no dollar amount (what the home note says).
    const c = countyTotals(all);
    expect(c.counties.reduce((s, x) => s + x.orgCount, 0) + c.noCounty.orgCount).toBe(homeFacts(all).headline.orgCount + c.noAmount);
  });
  it("stats file is readable and has whole numbers", () => {
    const s = readStats();
    expect(s).not.toBeNull();
    expect(s!.propertiesScanned).toBeGreaterThan(0);
    expect(s!.pairsCompared).toBeGreaterThanOrEqual(s!.propertiesScanned);
  });
});

describe("stats reader", () => {
  it("missing or broken file → null (the strip hides)", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "owed-stats-"));
    expect(readStats(dir)).toBeNull();
    fs.writeFileSync(path.join(dir, "stats.json"), JSON.stringify({ fileDate: "2026-12-02", propertiesScanned: -1 }));
    expect(readStats(dir)).toBeNull();
    fs.writeFileSync(path.join(dir, "stats.json"), "{ not json");
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(readStats(dir)).toBeNull();
    quiet.mockRestore();
  });
});
