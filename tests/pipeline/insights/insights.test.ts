import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildInsights, medianCents, propertyTypeCode, sizeBucket, SIZE_BUCKETS, type Insights, type OrgFileLike } from "../../../pipeline/insights/build";
import { holderKind } from "../../../pipeline/insights/kinds";
import { loadLabels, parseCsv } from "../../../pipeline/insights/run";
import { problemWithName } from "../../../pipeline/audit/people.mjs";

// Every name below is invented.
interface Prop { id: string; amount: number | null; type: string; holder: string; claimState?: string; tier?: string }
const file = (ein: string, props: Prop[]): OrgFileLike => ({
  org: { ein },
  properties: props.map((p) => ({ id: p.id, amount: p.amount, type: p.type, holder: p.holder, claimState: p.claimState ?? "none" })),
  matches: props.map((p) => ({ propertyId: p.id, tier: p.tier ?? "confirmed" })),
});
const labels = new Map([["MS08", "Accounts Payable"], ["AC01", "Checking Accounts"], ["85", "Non Standard NAUPA Code for - Vendor payments"]]);
const run = (orgs: OrgFileLike[], prev?: { fileDate: string; propertyIds: Set<string> }) =>
  buildInsights({ orgs, labels, fileDate: "2026-12-02", irsDate: "2026-11-10", generatedAt: "2026-12-18T00:00:00Z", nameProblem: problemWithName, prev: prev ?? null });
const sum = (xs: number[]) => Math.round(xs.reduce((a, b) => a + Math.round(b * 100), 0)) / 100;

const sample = [
  file("A", [
    { id: "1", amount: 600.1, type: "MS08: ACCOUNTS PAYABLE", holder: "Pretend Bank NA" },
    { id: "2", amount: 0.2, type: "AC01: CHECKING ACCOUNTS", holder: "PRETEND BANK  NA" },
    { id: "3", amount: 1000, type: "MS08: ACCOUNTS PAYABLE", holder: "Made Up Mutual Co", claimState: "paid" },
    { id: "4", amount: 5000, type: "MS08: ACCOUNTS PAYABLE", holder: "Cobalt Widgets Inc", tier: "likely" },
  ]),
  file("B", [
    { id: "5", amount: 2500, type: "85: VENDOR PAYMENTS", holder: "Imaginary Payroll Services" },
    { id: "6", amount: null, type: "MS08: ACCOUNTS PAYABLE", holder: "Cobalt Widgets Inc" },
  ]),
  file("C", [{ id: "7", amount: 60000, type: "MS08: ACCOUNTS PAYABLE", holder: "Pat Example" }]),
];

describe("buildInsights totals and sums", () => {
  const { insights } = run(sample);
  it("counts Confirmed unpaid properties once and adds cents exactly", () => {
    expect(insights.totals).toEqual({ groups: 3, properties: 5, cash: 63100.3 });
    expect(insights.basis).toBe("confirmed");
  });
  it("leaves out paid-out and Likely properties", () => {
    expect(insights.totals.properties).toBe(5); // 7 rows minus 1 paid minus 1 Likely
    expect(insights.byPropertyType.find((t) => t.code === "MS08")?.cash).toBe(60600.1);
  });
  it("property-type, holder-kind lists sum to the totals", () => {
    expect(insights.byPropertyType.reduce((a, t) => a + t.properties, 0)).toBe(insights.totals.properties);
    expect(sum(insights.byPropertyType.map((t) => t.cash))).toBe(insights.totals.cash);
    expect(insights.byHolderKind.reduce((a, t) => a + t.properties, 0)).toBe(insights.totals.properties);
    expect(sum(insights.byHolderKind.map((t) => t.cash))).toBe(insights.totals.cash);
  });
  it("size list sums to the totals (groups and cash)", () => {
    expect(insights.bySize.reduce((a, t) => a + t.groups, 0)).toBe(insights.totals.groups);
    expect(sum(insights.bySize.map((t) => t.cash))).toBe(insights.totals.cash);
    expect(insights.bySize.map((s) => s.bucket)).toEqual([...SIZE_BUCKETS]);
  });
  it("finder-fee line is 10% of the total, computed in code", () => {
    expect(insights.finderFee).toEqual({ capPct: 10, maxFeesAvoided: 6310.03 });
  });
  it("labels: official text, Non Standard prefix dropped, Spanish present", () => {
    const vendor = insights.byPropertyType.find((t) => t.code === "85");
    expect(vendor?.label).toBe("Vendor payments");
    expect(vendor?.labelEs).toBe("Pagos a proveedores");
    expect(insights.byPropertyType.find((t) => t.code === "MS08")?.labelEs).toBe("Pagos pendientes que le debían al grupo");
  });
  it("merges holder names that differ only by case or spaces", () => {
    const bank = insights.byHolderKind.find((k) => k.kind === "bank");
    expect(bank).toMatchObject({ properties: 2, groups: 1 });
    // The merge itself is visible in topHolders: one row, not two.
    const rows = insights.topHolders.filter((h) => h.name.toUpperCase().replace(/\s+/g, " ") === "PRETEND BANK NA");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ properties: 2 });
  });
  it("refuses the same property twice", () => {
    expect(() => run([file("A", [{ id: "1", amount: 1, type: "MS08: X", holder: "H" }]), file("B", [{ id: "1", amount: 1, type: "MS08: X", holder: "H" }])])).toThrow(/twice/);
  });
});

describe("topHolders", () => {
  const { insights, notes } = run(sample);
  it("keeps a person-looking name out of the list", () => {
    expect(insights.topHolders.map((h) => h.name)).not.toContain("Pat Example");
    expect(notes.holdersKeptOutOfTopList).toBe(1);
  });
  it("keeps a bank whose name has no group word (the people check alone would drop it)", () => {
    expect(problemWithName("Pretend Bank NA")).not.toBeNull();
    expect(insights.topHolders.map((h) => h.name)).toContain("Pretend Bank NA");
  });
  it("the broad round-2 kinds also get the people check (a one-person business with MEDICAL in its name)", () => {
    const names = ["Jane Doe Medical", "Sam Roe Merchant"];
    const r = run([file("Q", names.map((holder, i) => ({ id: `q${i}`, amount: 900, type: "MS08: X", holder })))]);
    for (const name of names) {
      expect(problemWithName(name), name).not.toBeNull();
      expect(r.insights.topHolders.map((h) => h.name)).not.toContain(name);
    }
    expect(r.notes.holdersKeptOutOfTopList).toBe(2);
    expect(r.insights.byHolderKind.find((k) => k.kind === "health_plan")?.properties).toBe(1); // still counted in the totals
  });
  it("is sorted by cash and capped at 15", () => {
    const many = file("Z", Array.from({ length: 20 }, (_, i) => ({ id: `z${i}`, amount: 100 + i, type: "MS08: X", holder: `Holder ${i} LLC` })));
    const top = run([many]).insights.topHolders;
    expect(top).toHaveLength(15);
    expect(top.map((h) => h.cash)).toEqual([...top.map((h) => h.cash)].sort((a, b) => b - a));
  });
});

describe("sizeBucket edges", () => {
  it.each([
    [1, "<100"], [9_999, "<100"], [10_000, "100-499"], [49_999, "100-499"], [50_000, "500-1999"], [199_999, "500-1999"],
    [200_000, "2000-9999"], [999_999, "2000-9999"], [1_000_000, "10000-49999"], [4_999_999, "10000-49999"], [5_000_000, "50000+"],
  ])("%i cents is %s", (cents, bucket) => expect(sizeBucket(cents)).toBe(bucket));
  it("a group with no readable dollars is not counted as a group with cash", () => {
    const { insights } = run([file("N", [{ id: "n1", amount: null, type: "MS08: X", holder: "H Inc" }])]);
    expect(insights.totals).toEqual({ groups: 0, properties: 1, cash: 0 });
    expect(insights.bySize.reduce((a, s) => a + s.groups, 0)).toBe(0);
  });
});

describe("holderKind", () => {
  it.each([
    ["Wells Fargo Bank NA", "bank"], ["Sunset Credit Union", "bank"], ["Bankers Trust Co", "other"],
    ["Made Up Life Co", "insurance"], ["Pretend Mutual", "insurance"], ["Assurance West", "insurance"],
    ["ADP Inc", "payroll_vendor"], ["Acme Payroll Services", "payroll_vendor"],
    ["State of Nowhere", "government"], ["Fake Unified School District", "government"],
    ["Cobalt Widgets Inc", "other"], ["Mutual Bank", "bank"],
    // Round 2
    ["Pretend Health Plan Inc", "health_plan"], ["Made Up Dental Group", "health_plan"], ["Imaginary Medical Center", "health_plan"],
    ["Pretend Life and Health Co", "insurance"], // insurance rule comes first: its word LIFE matches before HEALTH
    ["Example Payments LLC", "payments"], ["Made Up Merchant Services", "payments"],
    ["Pretend Payroll Payments", "payroll_vendor"], // payroll rule comes first
    ["State of Nowhere Department of Health", "government"], ["Fake Unified School District Medical Fund", "government"], // old rules keep their answers
    // Round 3: named companies whose names do not say what they are
    ["PAYPAL", "payments"], ["PAYPAL INC", "payments"], ["STRIPE INC", "payments"], ["AETNA INC", "health_plan"],
    ["Paypals Pizza", "other"], ["Striped Awnings Inc", "other"],
    ["Healthy Foods Inc", "other"], ["Repayments Ltd", "other"], // whole words only
  ])("%s → %s", (name, kind) => expect(holderKind(name)).toBe(kind));
});

describe("stats (round 2)", () => {
  const { insights } = run(sample);
  it("fills median, mean, under-500 groups, top property share and label from the same Confirmed rows", () => {
    // Groups with cash: A 600.30, B 2,500.00, C 60,000.00
    expect(insights.stats).toEqual({
      medianGroupCash: 2500,
      meanGroupCash: 21033.43, // 63,100.30 / 3 = 21,033.4333 → to the cent
      groupsUnder500: 0,
      topPropertyShare: 6_000_000 / 6_310_030, // in cents
      topPropertyTypeLabel: "Accounts Payable",
    });
  });
  it("groupsUnder500 is the two smallest size buckets", () => {
    const small = run([file("S", [{ id: "a", amount: 50, type: "AC01: X", holder: "H" }]), file("T", [{ id: "b", amount: 499.99, type: "AC01: X", holder: "H" }]), file("U", [{ id: "c", amount: 500, type: "AC01: X", holder: "H" }])]);
    expect(small.insights.stats?.groupsUnder500).toBe(2);
    expect(small.insights.stats?.groupsUnder500).toBe(small.insights.bySize[0].groups + small.insights.bySize[1].groups);
  });
  it("an even number of groups averages the middle two to the cent", () => {
    expect(medianCents([100, 201])).toBe(151); // 150.5 rounds up
    expect(medianCents([100, 300, 500, 900])).toBe(400);
    expect(medianCents([7])).toBe(7);
  });
  it("is left out when no group has readable cash", () => {
    expect(run([file("Z", [{ id: "n", amount: null, type: "AC01: X", holder: "H" }])]).insights.stats).toBeUndefined();
  });
});

describe("newSince", () => {
  it("counts Confirmed properties whose id was not in the older file", () => {
    const { insights } = run(sample, { fileDate: "2026-12-02", propertyIds: new Set(["1", "2", "5"]) });
    expect(insights.newSince).toEqual({ prevFileDate: "2026-12-02", newProperties: 2, newGroups: 1, newCash: 60000 });
  });
  it("is null with no older file", () => expect(run(sample).insights.newSince).toBeNull());
});

describe("property-types.csv", () => {
  it("parses quoted fields and skips the header comment", () => {
    expect(parseCsv('# note\na,b\n"x, y",z\n"say ""hi""",q')).toEqual([["a", "b"], ["x, y", "z"], ['say "hi"', "q"]]);
  });
  it("has an official label for every code and the source URL in the header comment", () => {
    const text = readFileSync(path.join(__dirname, "../../../pipeline/insights/property-types.csv"), "utf8");
    expect(text.split("\n")[0].startsWith("#")).toBe(true);
    expect(text).toContain("https://www.sco.ca.gov/Files-UPD/upd_naupa_II_codes_dormancy_periods.pdf");
    const l = loadLabels();
    expect(l.get("MS08")).toBe("Accounts Payable");
    expect(l.size).toBeGreaterThan(150);
    expect(propertyTypeCode("MS08: ACCOUNTS PAYABLE")).toBe("MS08");
  });
});

// The real published data (skipped when public-data/live is not checked out).
const live = path.join(__dirname, "../../../public-data/live");
const insightsPath = path.join(live, "insights.json");
describe.skipIf(!existsSync(path.join(live, "orgs")))("live data", () => {
  const orgs: OrgFileLike[] = readdirSync(path.join(live, "orgs")).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(path.join(live, "orgs", f), "utf8")));
  const index = JSON.parse(readFileSync(path.join(live, "index.json"), "utf8"));
  const stats = JSON.parse(readFileSync(path.join(live, "stats.json"), "utf8"));
  const { insights } = buildInsights({ orgs, labels: loadLabels(), fileDate: index.fileDate, irsDate: index.irsDate, generatedAt: "x", nameProblem: problemWithName });

  it("totals.cash equals the Confirmed headline to the cent", () => {
    expect(insights.totals.cash.toFixed(2)).toBe(index.totals.confirmed.cents);
    expect(insights.totals.cash.toFixed(2)).toBe(stats.scale.proven.cents);
    expect(insights.totals.properties).toBe(index.totals.confirmed.properties);
    expect(insights.totals.groups).toBe(index.totals.confirmed.orgsWithCash);
  });
  it("every list sums to the totals", () => {
    expect(insights.byPropertyType.reduce((a, t) => a + t.properties, 0)).toBe(insights.totals.properties);
    expect(sum(insights.byPropertyType.map((t) => t.cash))).toBe(insights.totals.cash);
    expect(sum(insights.byHolderKind.map((t) => t.cash))).toBe(insights.totals.cash);
    expect(insights.bySize.reduce((a, t) => a + t.groups, 0)).toBe(insights.totals.groups);
    expect(sum(insights.bySize.map((t) => t.cash))).toBe(insights.totals.cash);
  });
  it("no person-looking name in topHolders (other holders get the people check, all get the contact check)", () => {
    expect(insights.topHolders.length).toBeLessThanOrEqual(15);
    for (const h of insights.topHolders) {
      const problem = problemWithName(h.name);
      if (h.kind === "other" || h.kind === "health_plan" || h.kind === "payments") expect(problem, h.kind).toBeNull();
      else expect(["email", "phone"]).not.toContain(problem);
    }
  });
  it("every property type has an official label and a Spanish name", () => {
    for (const t of insights.byPropertyType) {
      expect(t.label.length).toBeGreaterThan(0);
      expect(t.labelEs, t.code).not.toBe("");
    }
    expect(buildInsights({ orgs, labels: loadLabels(), fileDate: "", irsDate: "", generatedAt: "", nameProblem: problemWithName }).notes.codesWithoutSpanish).toEqual([]);
  });
  it.skipIf(!existsSync(insightsPath))("the insights.json on disk matches what the code builds from the published files", () => {
    const disk: Insights = JSON.parse(readFileSync(insightsPath, "utf8"));
    const { generatedAt: _a, newSince: _n, ...rest } = disk;
    const { generatedAt: _b, newSince: _m, ...mine } = insights;
    expect(rest).toEqual(mine);
  });
});
