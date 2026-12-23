// The home page's title + share text: built from data, names school groups (PTAs included) as one kind among others, never "charities and PTAs".
import { describe, expect, it } from "vitest";
import type { OrgKind, OrgResult } from "@/lib/schema";
import { readAllOrgs } from "@/lib/ui/data";
import { readInsights } from "@/lib/ui/insights";
import { homeMetaText, homeMetadata } from "@/lib/ui/home-meta";
import { formatDollars, headline } from "@/lib/ui/money";

let seq = 0;
function org(kind: OrgKind, amount: number): OrgResult {
  const ein = `M-${++seq}`;
  return {
    org: { ein, name: `Made Up ${seq}`, altName: null, street: "", city: "Pebble Town", zip: "90000", county: null, kind },
    properties: [{ id: `${ein}-0`, ownerName: `MADE UP ${seq}`, ownerStreet: null, ownerCity: "Pebble Town", ownerZip: "90000",
      amount, type: "AC01: CHECKING ACCOUNTS", holder: "Sample Bank", reportedOn: null, claimState: "none" }],
    matches: [{ ein, propertyId: `${ein}-0`, tier: "confirmed", nameScore: 100, addressScore: 100, why: [], aiUsed: false,
      checks: { anchor: true, notAPerson: true, orgListed: true } }],
    totalConfirmed: amount, totalLikely: 0, fileDate: "2026-12-02",
  };
}

describe("homeMetaText", () => {
  const rs = [org("health", 100), org("health", 300), org("pta", 2000)];
  it("uses the headline numbers, the kinds and the half line", () => {
    const en = homeMetaText(rs, "en");
    expect(en.title).toBe("Owed — money the State is holding for 3 California nonprofits");
    expect(en.description).toBe(
      "$2,400 for 3 California nonprofits. School groups and health groups. The middle group is owed $301. Half are owed that much or less. Find your group and claim it for free on the State's site.",
    );
    expect(homeMetaText(rs, "es").title).toContain("3 organizaciones sin fines de lucro de California");
  });
  it("says 'other kinds of groups' when more kinds remain, in both languages", () => {
    const many = [org("health", 500), org("faith", 400), org("youth", 300), org("food", 200), org("pta", 100)];
    expect(homeMetaText(many, "en").description).toContain("Health groups, faith groups, youth groups and 2 other kinds of groups.");
    expect(homeMetaText(many, "es").description).toContain("y 2 otros tipos de grupos.");
  });
  it("falls back to plain words with no money", () => {
    expect(homeMetaText([], "en").description).not.toMatch(/\$/);
  });
  it("puts the same text on the share card", () => {
    const m = homeMetadata(rs, "en");
    expect(m.openGraph?.title).toBe(homeMetaText(rs, "en").title);
    expect(m.openGraph?.description).toBe(homeMetaText(rs, "en", readInsights()?.stats?.medianGroupCash ?? null).description);
  });
  it("matches the published data's headline", () => {
    const results = readAllOrgs();
    const h = headline(results);
    if (h.orgCount === 0) return;
    expect(homeMetaText(results, "en").description.startsWith(`${formatDollars(h.dollars)} for ${h.orgCount.toLocaleString("en-US")} `)).toBe(true);
  });
});
