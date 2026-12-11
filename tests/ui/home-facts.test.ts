import { describe, expect, it } from "vitest";
import { readAllOrgs } from "@/lib/ui/data";
import { formatDollars, homeFacts, tierTotal } from "@/lib/ui/money";
import { homeLines } from "@/lib/ui/home-lines";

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
    it(`${lang}: the rendered sentences carry exactly the data's numbers`, () => {
      const lines = homeLines(facts, lang);
      if (facts.biggest) {
        expect(lines.biggest).toContain(formatDollars(facts.biggest.dollars));
        expect(lines.biggest).toContain(`${facts.biggest.percent}%`);
      } else expect(lines.biggest).toBeNull();
      if (facts.likely.dollars > 0) {
        expect(lines.likely).toContain(formatDollars(facts.likely.dollars));
        expect(lines.likely).toContain(String(facts.likely.orgCount));
      } else expect(lines.likely).toBeNull();
      if (facts.cantTell.dollars > 0) expect(lines.cantTell).toContain(formatDollars(facts.cantTell.dollars));
      else expect(lines.cantTell).toBeNull();
    });
  }

  it("one group is singular, and empty data hides every line", () => {
    const one = { ...facts, likely: { dollars: 5, orgCount: 1 } };
    expect(homeLines(one, "en").likely).toContain("1 group;");
    expect(homeLines(one, "es").likely).toContain("1 grupo;");
    expect(homeLines(homeFacts([]), "en")).toEqual({ biggest: null, likely: null, cantTell: null });
  });
});
