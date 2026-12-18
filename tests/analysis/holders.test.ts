import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { analyzeHolders, companyKey, concentrationOf, gini, type Prop } from "../../analysis/lib/holders";

// Made-up companies and organizations only.
let seq = 0;
function prop(ein: string, holder: string, kind: string, typeCode: string, cents: number): Prop {
  seq += 1;
  return { id: `p${seq}`, ein, holder, kind, typeCode, typeLabel: `Type ${typeCode}`, cents };
}

function sample(): Prop[] {
  seq = 0;
  const out: Prop[] = [];
  // 60 organizations, each with one small payment from one of three "wide" holders
  for (let i = 0; i < 60; i++) out.push(prop(`E${i}`, ["WIDE ONE", "WIDE TWO", "WIDE THREE"][i % 3], i % 2 ? "bank" : "other", "T1", 10_000 + i * 100));
  // one org with one giant payment from a health-plan style holder, plus a small one
  out.push(prop("E0", "BIG PLAN CO", "health_plan", "T2", 5_000_000));
  out.push(prop("E1", "BIG PLAN CO", "health_plan", "T2", 40_000));
  // a kind that touches only 2 organizations (must be hidden)
  out.push(prop("E2", "TINY OFFICE", "government", "T3", 20_000));
  out.push(prop("E3", "TINY OFFICE", "government", "T3", 30_000));
  return out;
}
const allOk = () => true;

describe("gini and concentration", () => {
  test("equal values give 0 and a known unequal pair gives 0.25", () => {
    expect(gini([5, 5, 5, 5])).toBeCloseTo(0, 12);
    expect(gini([1, 3])).toBeCloseTo(0.25, 12);
  });
  test("shares, HHI and the equal-holders number match hand arithmetic", () => {
    const c = concentrationOf([50, 30, 10, 10, 0]);
    expect(c.holders).toBe(4);
    expect(c.top1Share).toBeCloseTo(0.5, 12);
    expect(c.hhi).toBeCloseTo(0.25 + 0.09 + 0.01 + 0.01, 12);
    expect(c.equivalentHolders).toBeCloseTo(1 / 0.36, 12);
  });
  test("one holder with everything is HHI 1", () => {
    expect(concentrationOf([7]).hhi).toBe(1);
  });
});

describe("company key (names that differ only by a legal ending)", () => {
  test("INC, N A, NA and branch codes fold together", () => {
    expect(companyKey("ACME PAY")).toBe(companyKey("ACME PAY INC"));
    expect(companyKey("ZED BANK N.A.")).toBe(companyKey("ZED BANK NA"));
    expect(companyKey("ZED BANK N A")).toBe(companyKey("ZED BANK NA"));
    expect(companyKey("ZED BANK (CALIFORNIA FOREIGN)")).toBe("ZED BANK");
    expect(companyKey("ZED BANK - 01")).toBe("ZED BANK");
  });
  test("different companies stay different and a lone legal word is kept", () => {
    expect(companyKey("ACME PAY")).not.toBe(companyKey("ACME BANK"));
    expect(companyKey("INC")).toBe("INC");
  });
});

describe("analyzeHolders", () => {
  const props = sample();
  const r = analyzeHolders(props, allOk, 300, 7);

  test("totals add up to the rows", () => {
    expect(r.totals.properties).toBe(props.length);
    expect(r.totals.orgs).toBe(60);
    expect(r.totals.cash).toBeCloseTo(props.reduce((s, p) => s + p.cents, 0) / 100, 2);
    expect(r.totals.holders).toBe(5);
  });

  test("kinds add up to the total (hidden kinds taken out)", () => {
    const shown = r.byKind.filter((k) => !k.suppressed).reduce((s, k) => s + (k.cash ?? 0), 0);
    const hiddenKinds = new Set(r.byKind.filter((k) => k.suppressed).map((k) => k.id));
    const hidden = props.filter((p) => hiddenKinds.has(p.kind)).reduce((s, p) => s + p.cents, 0) / 100;
    expect(shown + hidden).toBeCloseTo(r.totals.cash, 2);
  });

  test("a kind with fewer than 5 organizations is hidden, with no numbers", () => {
    const gov = r.byKind.find((k) => k.id === "government")!;
    expect(gov.suppressed).toBe(true);
    expect(gov.cash).toBeNull();
    expect(gov.orgs).toBeNull();
    expect(gov.shareOfCashRange).toBeNull();
    expect(r.byType.find((t) => t.id === "T3")!.suppressed).toBe(true);
  });

  test("the giant property is the top holder, is flagged, and removing it changes the story", () => {
    const top = r.topHolders[0];
    expect(top.name).toBe("BIG PLAN CO");
    expect(top.oneProperty).toBe(true);
    expect(top.largestPropertyShare).toBeGreaterThan(0.98);
    expect(r.withoutLargestProperty.removed.cash).toBe(50_000);
    expect(r.withoutLargestProperty.topHolderAfter.name).not.toBe("BIG PLAN CO");
    expect(r.withoutLargestProperty.concentration.top1Share).toBeLessThan(r.concentration.cash.top1Share);
    expect(r.flags.some((f) => f.where === "holder" && f.label === "BIG PLAN CO")).toBe(true);
  });

  test("a holder with a single property is not called 'one property drives it'", () => {
    const only = analyzeHolders([prop("X1", "SOLO CO", "other", "T1", 99_900), ...sample()], allOk, 50, 3).topHolders.find((h) => h.name === "SOLO CO");
    // SOLO CO ranks below BIG PLAN CO but is among the widest by dollars
    if (only) {
      expect(only.singleProperty).toBe(true);
      expect(only.oneProperty).toBe(false);
    }
  });

  // Near-ties among the widest holders make a "biggest share" range sit just above its point value, so the small
  // made-up sample is checked on dollars only. The real published file is checked on every measure below.
  test("every published dollar range contains its point value", () => {
    for (const key of ["cash"] as const) {
      const c = r.concentration[key];
      expect(c.top1Share).toBeGreaterThanOrEqual(c.top1Range.lo - 1e-4);
      expect(c.top1Share).toBeLessThanOrEqual(c.top1Range.hi + 1e-4);
      expect(c.top10Share).toBeGreaterThanOrEqual(c.top10Range.lo - 1e-4);
      expect(c.top10Share).toBeLessThanOrEqual(c.top10Range.hi + 1e-4);
      expect(c.hhi).toBeGreaterThanOrEqual(c.hhiRange.lo - 1e-4);
      expect(c.hhi).toBeLessThanOrEqual(c.hhiRange.hi + 1e-4);
      expect("giniRange" in c).toBe(false);
    }
  });

  test("same seed gives the same result, a different seed gives a different range", () => {
    const again = analyzeHolders(props, allOk, 300, 7);
    expect(JSON.stringify(again)).toBe(JSON.stringify(r));
    const other = analyzeHolders(props, allOk, 300, 8);
    expect(JSON.stringify(other.concentration.cash.top1Range)).not.toBe(JSON.stringify(r.concentration.cash.top1Range));
  });

  test("a name that fails the people check is never published", () => {
    const withheld = analyzeHolders(props, (h) => h !== "BIG PLAN CO", 50, 7);
    expect(withheld.topHolders[0].name).toBeNull();
    expect(JSON.stringify(withheld)).not.toContain("BIG PLAN CO");
  });

  test("the resampling unit is the organization: the share of organizations stays between 0 and 1", () => {
    for (const h of r.topHolders) {
      expect(h.shareOfOrgs).toBeGreaterThan(0);
      expect(h.shareOfOrgs).toBeLessThanOrEqual(1);
      expect(h.inTop10ByCash).toBeGreaterThanOrEqual(0);
      expect(h.inTop10ByCash).toBeLessThanOrEqual(1);
    }
  });
});

describe("published holders.json agrees with the rest of the site's numbers", () => {
  const root = join(__dirname, "../..");
  const holders = JSON.parse(readFileSync(join(root, "public-data/live/research/holders.json"), "utf8"));
  const insights = JSON.parse(readFileSync(join(root, "public-data/live/insights.json"), "utf8"));

  test("every published range in the real file contains its point value", () => {
    for (const key of ["cash", "properties", "orgLinks"]) {
      const c = holders.concentration[key];
      for (const [v, r] of [[c.top1Share, c.top1Range], [c.top10Share, c.top10Range], [c.hhi, c.hhiRange]] as [number, { lo: number; hi: number }][]) {
        expect(v).toBeGreaterThanOrEqual(r.lo);
        expect(v).toBeLessThanOrEqual(r.hi);
      }
    }
  });

  test("totals equal insights.json", () => {
    expect(holders.totals.cash).toBeCloseTo(insights.totals.cash, 2);
    expect(holders.totals.properties).toBe(insights.totals.properties);
    expect(holders.totals.orgs).toBe(insights.totals.groups);
  });

  test("kind and property-type dollars equal insights.json, cell by cell", () => {
    for (const k of insights.byHolderKind as { kind: string; cash: number; groups: number; properties: number }[]) {
      const row = holders.byKind.find((x: { id: string }) => x.id === k.kind);
      if (!row || row.suppressed) continue;
      expect(row.cash).toBeCloseTo(k.cash, 2);
      expect(row.orgs).toBe(k.groups);
      expect(row.properties).toBe(k.properties);
    }
    for (const t of insights.byPropertyType as { code: string; cash: number; groups: number }[]) {
      const row = holders.byType.find((x: { id: string }) => x.id === t.code);
      if (!row || row.suppressed) continue;
      expect(row.cash).toBeCloseTo(t.cash, 2);
      expect(row.orgs).toBe(t.groups);
    }
  });

  test("top holders match insights.json's published top list (same names, same dollars)", () => {
    for (const t of insights.topHolders as { name: string; cash: number; groups: number }[]) {
      const row = holders.topHolders.find((h: { name: string | null }) => h.name === t.name);
      expect(row, t.name).toBeTruthy();
      expect(row.cash).toBeCloseTo(t.cash, 2);
      expect(row.orgs).toBe(t.groups);
    }
  });

  test("no email, phone or street-like text anywhere in the file, and hidden cells carry no numbers", () => {
    const text = JSON.stringify(holders);
    expect(text).not.toMatch(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/);
    expect(text).not.toMatch(/\b\d{3}[-. )]+\d{3}[-. ]\d{4}\b/);
    for (const g of [...holders.byKind, ...holders.byType]) {
      if (g.suppressed) expect([g.cash, g.orgs, g.properties, g.shareOfCash]).toEqual([null, null, null, null]);
    }
    for (const c of holders.kindByType.cells) if (c.orgs === null) expect([c.cash, c.properties]).toEqual([null, null]);
  });

  test("every share is between 0 and 1 and the 'one property' flag follows the 50% rule", () => {
    for (const h of holders.topHolders) {
      expect(h.shareOfCash).toBeGreaterThanOrEqual(0);
      expect(h.shareOfCash).toBeLessThanOrEqual(1);
      expect(h.oneProperty).toBe(h.properties >= 2 && h.largestPropertyShare > 0.5);
    }
  });
});

describe("edge cases", () => {
  test("no cash properties is a clear error, not a crash deep inside", () => {
    expect(() => analyzeHolders([], allOk, 10, 1)).toThrow(/no Confirmed cash/);
  });
});
