import { describe, expect, it } from "vitest";
import { readAllOrgs } from "@/lib/ui/data";
import { formatDollars, homeFacts, tierTotal } from "@/lib/ui/money";
import { UI_STRINGS } from "@/lib/ui/strings";

describe("home honest-headline lines equal the data", () => {
  const all = readAllOrgs();
  const facts = homeFacts(all);

  it("headline is the sum of Confirmed only", () => {
    expect(facts.headline.dollars).toBeCloseTo(all.reduce((s, r) => s + tierTotal(r, "confirmed"), 0), 2);
  });

  it("the biggest group is the largest single Confirmed total and its percent is its share", () => {
    const biggest = Math.max(...all.map((r) => tierTotal(r, "confirmed")));
    expect(facts.biggest?.dollars).toBeCloseTo(biggest, 2);
    expect(facts.biggest?.percent).toBeCloseTo((biggest / facts.headline.dollars) * 100, 1);
    expect(facts.biggest!.percent).toBeLessThanOrEqual(100);
  });

  it("likely and can't-tell lines are sums of those tiers, never added to the headline", () => {
    expect(facts.likely.dollars).toBeCloseTo(all.reduce((s, r) => s + tierTotal(r, "likely"), 0), 2);
    expect(facts.likely.orgCount).toBe(all.filter((r) => tierTotal(r, "likely") > 0).length);
    expect(facts.cantTell.dollars).toBeCloseTo(all.reduce((s, r) => s + tierTotal(r, "cant_tell"), 0), 2);
    expect(facts.headline.dollars).toBeCloseTo(all.reduce((s, r) => s + tierTotal(r, "confirmed"), 0), 2);
  });

  it("no Confirmed money means no biggest-group line", () => {
    expect(homeFacts([]).biggest).toBeNull();
  });

  for (const lang of ["en", "es"] as const) {
    it(`${lang}: the sentence carries exactly the data's numbers`, () => {
      const t = UI_STRINGS[lang];
      const line = t.biggestLine(formatDollars(facts.biggest!.dollars), String(facts.biggest!.percent));
      expect(line).toContain(formatDollars(facts.biggest!.dollars));
      expect(line).toContain(`${facts.biggest!.percent}%`);
      expect(t.likelyLine("$1", "2 x")).toContain("$1");
      expect(t.headlineWords.length).toBeGreaterThan(10);
    });
  }
});
