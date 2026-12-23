import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildEvidenceMap } from "@/lib/ui/evidence-map";
import type { AccuracyCheck } from "@/lib/ui/research";

const check = (id: AccuracyCheck["id"], same: number, different: number, cantTell: number): AccuracyCheck => ({
  id, date: "D", shown: same + different + cantTell, same, different, cantTell, agree: null, agreeOf: null, beforeFix: false, source: "t",
});

describe("evidence map", () => {
  it("keeps the two random draws apart from the street check and the first test", () => {
    const m = buildEvidenceMap([check("first", 11, 2, 0), check("fresh", 147, 0, 3), check("street", 119, 0, 1), check("gf", 100, 0, 0)], null);
    expect(m.draws.map((c) => c.id)).toEqual(["fresh", "gf"]);
    expect(m.street?.shown).toBe(120);
    expect(m.first?.different).toBe(2);
  });
  it("matches the real files: two draws, 0 wrong, and the report's 287 is 147 + 100 + 40 controls", () => {
    const m = buildEvidenceMap();
    expect(m.draws.map((c) => [c.same, c.shown, c.different])).toEqual([[147, 150, 0], [100, 100, 0]]);
    const report = readFileSync("public-data/live/download/VALIDATION.md", "utf8");
    expect(report).toContain("147 + 100 + 40 = 287");
    expect(m.recall?.percent).toBe(17);
  });
  it("has no rows to show when there are no checks", () => {
    expect(buildEvidenceMap([], null).draws).toEqual([]);
  });
});
