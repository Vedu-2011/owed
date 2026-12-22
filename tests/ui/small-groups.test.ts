// The "most groups are small" numbers: median line, buckets, small-group picks, claim-started, most records.
// Made-up groups only (no real names in tests).
import { describe, expect, it } from "vitest";
import type { ClaimState, OrgKind, OrgResult, Tier } from "@/lib/schema";
import { readAllOrgs } from "@/lib/ui/data";
import { headline } from "@/lib/ui/money";
import {
  amountBuckets, bucketSummary, claimStarted, groupsBelow, halfBelow, hasRecordDates, mostRecords, namedKinds, newestRecords, otherKindCount, owedUnder, smallFirstPicks, smallGroupPicks,
} from "@/lib/ui/small-groups";

type P = { amount: number | null; tier?: Tier; claim?: ClaimState; date?: string };
let seq = 0;
function org(kind: OrgKind, city: string, props: P[]): OrgResult {
  const ein = `S-${String(++seq).padStart(3, "0")}`;
  const name = `Made Up Group ${seq}`;
  const properties = props.map((p, i) => ({
    id: `${ein}-${i}`, ownerName: name.toUpperCase(), ownerStreet: null, ownerCity: city, ownerZip: "90000",
    amount: p.amount, type: "AC01: CHECKING ACCOUNTS", holder: "Sample Bank", reportedOn: p.date ?? null,
    claimState: p.claim ?? ("none" as const),
  }));
  const matches = props.map((p, i) => ({
    ein, propertyId: `${ein}-${i}`, tier: p.tier ?? ("confirmed" as const), nameScore: 100, addressScore: 100, why: [],
    aiUsed: false, checks: { anchor: true, notAPerson: true, orgListed: true },
  }));
  return {
    org: { ein, name, altName: null, street: "", city, zip: "90000", county: "Fable County", kind },
    properties, matches, totalConfirmed: 0, totalLikely: 0, fileDate: "2026-12-02",
  };
}

describe("halfBelow", () => {
  it("is the smallest whole dollar that at least half the groups are below", () => {
    const rs = [100, 200, 300.5, 400, 500].map((a) => org("other", "A", [{ amount: a }]));
    // 5 groups: the 3rd smallest is $300.50, so 3 of 5 are under $301.
    expect(halfBelow(rs)).toBe(301);
    expect(groupsBelow(rs, 301)).toEqual({ below: 3, of: 5 });
  });
  it("works for an even count and a whole-dollar middle", () => {
    const rs = [10, 20, 30, 40].map((a) => org("other", "A", [{ amount: a }]));
    expect(halfBelow(rs)).toBe(21);
    expect(groupsBelow(rs, 21).below).toBeGreaterThanOrEqual(2);
  });
  it("leaves out $0, Likely-only and paid money; null with no money", () => {
    const rs = [
      org("other", "A", [{ amount: 50 }]),
      org("other", "A", [{ amount: 9000, tier: "likely" }]),
      org("other", "A", [{ amount: 9000, claim: "paid" }]),
      org("other", "A", [{ amount: null }]),
    ];
    expect(halfBelow(rs)).toBe(51);
    expect(halfBelow([])).toBeNull();
  });
});

describe("amountBuckets", () => {
  it("puts each group's total in one bucket and adds the bucket's dollars in cents", () => {
    const rs = [
      org("other", "A", [{ amount: 499.99 }]),
      org("other", "A", [{ amount: 300 }, { amount: 200 }]), // 500 → second bucket
      org("other", "A", [{ amount: 1999.99 }]),
      org("other", "A", [{ amount: 2000 }]),
      org("other", "A", [{ amount: 60_000 }]),
      org("other", "A", [{ amount: 70, tier: "likely" }]),
    ];
    const b = amountBuckets(rs);
    expect(b.map((x) => [x.low, x.high])).toEqual([[0, 500], [500, 2000], [2000, 10000], [10000, 50000], [50000, null]]);
    expect(b.map((x) => x.orgCount)).toEqual([1, 2, 1, 0, 1]);
    expect(b[1].dollars).toBe(2499.99);
    const sum = b.reduce((s, x) => s + Math.round(x.dollars * 100), 0) / 100;
    expect(sum).toBe(headline(rs).dollars);
    expect(b.reduce((s, x) => s + x.orgCount, 0)).toBe(headline(rs).orgCount);
    // 2 groups under $500 + 2 under $2,000 → 3 of 5 below $2,000; the $50k+ group holds 60,000 / 64,999.98 ≈ 92%.
    expect(bucketSummary(b)).toEqual({ below: 3, of: 5, edge: 2000, top: { orgCount: 1, low: 50000, percent: 92 } });
    expect(bucketSummary(amountBuckets([]))).toBeNull();
  });
});

describe("owedUnder", () => {
  it("keeps only groups that show as less than the edge, so $2,000 never sits under 'less than $2,000'", () => {
    const rs = [
      org("food", "A", [{ amount: 2000 }]),
      org("food", "B", [{ amount: 1999.6 }]),
      org("food", "C", [{ amount: 1999 }]),
      org("food", "D", [{ amount: 50 }]),
    ];
    expect(owedUnder(rs, 2000).map((r) => r.org.city).sort()).toEqual(["C", "D"]);
  });
});

describe("smallGroupPicks", () => {
  it("picks groups near the middle with mixed kinds and towns, biggest first", () => {
    const rs = [
      org("health", "Alder", [{ amount: 1000 }]),
      org("health", "Alder", [{ amount: 1010 }]),
      org("faith", "Birch", [{ amount: 990 }]),
      org("youth", "Cedar", [{ amount: 1200 }]),
      org("pta", "Alder", [{ amount: 1020 }]),
      org("food", "Dune", [{ amount: 800 }]),
      org("other", "Elm", [{ amount: 500_000 }]),
      org("other", "Fern", [{ amount: 1 }]),
    ];
    const picks = smallGroupPicks(rs, 4);
    expect(picks).toHaveLength(4);
    expect(picks.map((p) => p.dollars)).toEqual([...picks.map((p) => p.dollars)].sort((a, b) => b - a));
    expect(new Set(picks.map((p) => p.city)).size).toBe(4);
    expect(picks.some((p) => p.dollars === 500_000)).toBe(false);
  });
  it("still fills up when there are few kinds or towns, and never repeats a group", () => {
    const rs = [1, 2, 3, 4, 5].map((a) => org("other", "Same", [{ amount: a }]));
    const picks = smallGroupPicks(rs, 6);
    expect(picks).toHaveLength(5);
    expect(new Set(picks.map((p) => p.ein)).size).toBe(5);
    expect(smallGroupPicks([], 6)).toEqual([]);
  });
});

describe("claimStarted", () => {
  it("adds Confirmed cash where a claim is started, not paid or Likely", () => {
    const rs = [
      org("other", "A", [{ amount: 100.25, claim: "pending" }, { amount: 50 }]),
      org("other", "A", [{ amount: 70, claim: "pending", tier: "likely" }]),
      org("other", "A", [{ amount: 80, claim: "paid" }]),
      org("other", "A", [{ amount: 10.5, claim: "pending" }]),
    ];
    expect(claimStarted(rs)).toEqual({ dollars: 110.75, orgCount: 2 });
    expect(claimStarted([org("other", "A", [{ amount: 5 }])])).toEqual({ dollars: 0, orgCount: 0 });
  });
});

describe("mostRecords / newestRecords / namedKinds", () => {
  it("sorts by Confirmed record count, then money", () => {
    const a = org("other", "A", [{ amount: 1 }, { amount: 1 }, { amount: 1 }]);
    const b = org("other", "A", [{ amount: 100 }]);
    const c = org("other", "A", [{ amount: 5 }, { amount: null }, { amount: 2 }]);
    const d = org("other", "A", [{ amount: null }, { amount: null }, { amount: null }, { amount: null }]);
    expect(mostRecords([b, c, a, d]).map((g) => g.ein)).toEqual([c.org.ein, a.org.ein, b.org.ein]);
  });
  it("only offers a newest sort when Confirmed records carry dates", () => {
    const old = org("other", "A", [{ amount: 5, date: "2024-01-02" }]);
    const fresh = org("other", "A", [{ amount: 1, date: "2025-06-01" }, { amount: 9, date: "2023-01-01" }]);
    const none = org("other", "A", [{ amount: 50 }]);
    expect(hasRecordDates([none])).toBe(false);
    expect(hasRecordDates([none, old])).toBe(true);
    expect(newestRecords([none, old, fresh]).map((g) => g.ein)).toEqual([fresh.org.ein, old.org.ein]);
  });
  it("names the kinds with the most dollars (not the most groups), never 'other'", () => {
    const rs = [
      org("health", "A", [{ amount: 500 }]), org("health", "A", [{ amount: 1 }]),
      org("pta", "A", [{ amount: 1 }]), org("pta", "A", [{ amount: 1 }]), org("pta", "A", [{ amount: 1 }]),
      org("faith", "A", [{ amount: 90 }]), org("youth", "A", [{ amount: 40 }]), org("food", "A", [{ amount: 30 }]),
      org("other", "A", [{ amount: 9000 }]),
      org("food", "A", [{ amount: 0, tier: "likely" }]),
    ];
    const named = namedKinds(rs);
    expect(named).toEqual(["health", "faith", "youth"]);
    expect(otherKindCount(rs, named)).toBe(3); // food, schools, other
  });
  it("puts the biggest-dollar kind first even when it has the fewest groups", () => {
    const rs = [org("pta", "A", [{ amount: 1 }]), org("pta", "A", [{ amount: 1 }]), org("faith", "A", [{ amount: 50 }])];
    expect(namedKinds(rs)).toEqual(["faith", "schools"]);
  });
});

describe("on the published data", () => {
  const results = readAllOrgs();
  it("buckets add up to the headline", () => {
    const b = amountBuckets(results);
    const h = headline(results);
    expect(b.reduce((s, x) => s + x.orgCount, 0)).toBe(h.orgCount);
    expect(b.reduce((s, x) => s + Math.round(x.dollars * 100), 0)).toBe(Math.round(h.dollars * 100));
  });
  it("half the groups really are under the half line", () => {
    const d = halfBelow(results);
    if (d === null) return;
    const { below, of } = groupsBelow(results, d);
    expect(below * 2).toBeGreaterThanOrEqual(of);
    expect(groupsBelow(results, d - 1).below * 2).toBeLessThan(of);
  });
  it("claim-started money is part of the headline", () => {
    expect(claimStarted(results).dollars).toBeLessThanOrEqual(headline(results).dollars);
  });
});

describe("smallFirstPicks", () => {
  it("only Confirmed cash under the line; Likely-only and big groups never show", () => {
    const rows = [
      org("food", "Alpha", [{ amount: 150 }]),
      org("health", "Beta", [{ amount: 1999.49 }]),
      org("other", "Edge", [{ amount: 1999.99 }]),
      org("youth", "Gamma", [{ amount: 2000 }]),
      org("faith", "Delta", [{ amount: 50_000 }]),
      org("other", "Eps", [{ amount: 300, tier: "likely" }]),
      org("pta", "Zeta", [{ amount: 900 }, { amount: 5000, claim: "paid" }]),
      org("other", "Eta", [{ amount: null }]),
    ];
    const picks = smallFirstPicks(rows, 3);
    expect(picks).toHaveLength(3);
    for (const g of picks) {
      expect(g.dollars).toBeGreaterThan(0);
      expect(g.dollars).toBeLessThan(2000);
    }
    expect(new Set(picks.map((g) => g.city))).toEqual(new Set(["Alpha", "Beta", "Zeta"]));
  });
  it("PTAs, food, youth and faith groups come first; other kinds only fill empty spots", () => {
    const rows = [
      org("health", "H1", [{ amount: 500 }]),
      org("other", "O1", [{ amount: 600 }]),
      org("pta", "P1", [{ amount: 700 }]),
      org("faith", "F1", [{ amount: 800 }]),
    ];
    const picks = smallFirstPicks(rows, 3);
    expect(picks.map((g) => g.city).slice(0, 2)).toEqual(["F1", "P1"]);
    expect(picks).toHaveLength(3);
    expect(["H1", "O1"]).toContain(picks[2].city);
  });
  it("on the served data: at most 3, all Confirmed under $2,000, no repeats", () => {
    const picks = smallFirstPicks(readAllOrgs(), 3);
    expect(picks.length).toBeLessThanOrEqual(3);
    expect(new Set(picks.map((g) => g.ein)).size).toBe(picks.length);
    for (const g of picks) expect(g.dollars > 0 && g.dollars < 2000).toBe(true);
  });
});
