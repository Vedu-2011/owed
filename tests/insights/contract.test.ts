import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { InsightsSchema, insightsSumProblems, type Insights } from "@/lib/schema/insights";

const read = (dir: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), "public-data", dir, "insights.json"), "utf8"));

describe("insights.json contract", () => {
  it("the made-up sample parses and its parts add up to the totals", () => {
    const d = InsightsSchema.parse(read("sample"));
    expect(insightsSumProblems(d)).toEqual([]);
  });

  it("the live file (when gf2 has written it) parses and adds up", () => {
    const file = path.join(process.cwd(), "public-data", "live", "insights.json");
    if (!fs.existsSync(file)) return;
    const d = InsightsSchema.parse(read("live"));
    expect(insightsSumProblems(d)).toEqual([]);
  });

  it("catches parts that do not add up and a wrong finder fee", () => {
    const d: Insights = InsightsSchema.parse(read("sample"));
    const bad = { ...d, totals: { ...d.totals, cash: d.totals.cash + 1 } };
    const problems = insightsSumProblems(bad);
    expect(problems.some((p) => p.startsWith("byPropertyType cash"))).toBe(true);
    expect(problems.some((p) => p.startsWith("finderFee"))).toBe(true);
  });

  it("rejects more than 15 top holders and an unknown holder kind", () => {
    const d = read("sample");
    const many = { ...d, topHolders: Array.from({ length: 16 }, () => d.topHolders[0]) };
    expect(InsightsSchema.safeParse(many).success).toBe(false);
    const kind = { ...d, byHolderKind: [{ ...d.byHolderKind[0], kind: "casino" }] };
    expect(InsightsSchema.safeParse(kind).success).toBe(false);
  });
});

describe("insights.json round 2 (optional stats + new holder kinds)", () => {
  it("accepts the new health_plan and payments kinds", () => {
    const d = InsightsSchema.parse(read("sample"));
    const kinds = d.byHolderKind.map((k) => k.kind);
    expect(kinds).toContain("health_plan");
    expect(kinds).toContain("payments");
  });

  it("still parses a file with no stats (old files keep working)", () => {
    const { stats: _drop, ...old } = read("sample");
    expect(InsightsSchema.safeParse(old).success).toBe(true);
  });

  it("flags stats that disagree with the size buckets or the mean", () => {
    const d: Insights = InsightsSchema.parse(read("sample"));
    expect(d.stats).toBeDefined();
    const bad = { ...d, stats: { ...d.stats!, groupsUnder500: d.stats!.groupsUnder500 + 1, meanGroupCash: 1 } };
    const problems = insightsSumProblems(bad);
    expect(problems.some((p) => p.startsWith("stats.groupsUnder500"))).toBe(true);
    expect(problems.some((p) => p.startsWith("stats.meanGroupCash"))).toBe(true);
  });

  it("rejects a top-property share above 1", () => {
    const d = read("sample");
    expect(InsightsSchema.safeParse({ ...d, stats: { ...d.stats, topPropertyShare: 1.2 } }).success).toBe(false);
  });
});
