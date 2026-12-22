import { describe, expect, it } from "vitest";
import { comparePart1, comparePart2, type ConfirmedGroup, type IrsOrg, type StateRow } from "../../analysis/baseline/compare";

// Made-up groups and names only.
const groups: ConfirmedGroup[] = [
  { ein: "1", name: "MAPLE CREEK FOUNDATION", altName: null, properties: [{ id: "a", ownerName: "MAPLE CREEK FOUNDATION", amount: 100 }] },
  { ein: "2", name: "BLUE HERON SOCIETY INC", altName: null, properties: [{ id: "b", ownerName: "BLUE HERON SOCIETY", amount: 40 }] },
  { ein: "3", name: "RIVER BEND SCHOOL ASSOCIATION", altName: null, properties: [
    { id: "c", ownerName: "RIVER BEND SCHOOL ASSOCIATION", amount: 10 },
    { id: "d", ownerName: "RIVER BEND SCHOOL ASSN", amount: 5.5 },
  ] },
];

describe("comparePart1", () => {
  it("counts found and missed groups, properties and dollars", () => {
    const p = comparePart1(groups);
    expect(p).toMatchObject({ groups: 3, properties: 4, dollars: 155.5, foundGroups: 2, foundGroupsAllProperties: 1,
      foundProperties: 2, foundDollars: 110, missedGroups: 1, missedProperties: 2, missedDollars: 45.5, missedGroupsDollars: 40 });
  });

  it("gives each miss a reason and counts a group only when it is missed entirely", () => {
    const p = comparePart1(groups);
    expect(p.reasons).toEqual([
      expect.objectContaining({ reason: "the_or_legal_ending", properties: 1, dollars: 40, groups: 1 }),
      expect.objectContaining({ reason: "short_form", properties: 1, dollars: 5.5, groups: 0 }),
    ]);
  });
});

const irs: IrsOrg[] = [
  { ein: "1", name: "MAPLE CREEK FOUNDATION", altName: null, city: "FRESNO" },
  { ein: "4", name: "OAK HILL CLUB INC", altName: null, city: "CHICO" },
  { ein: "5", name: "OAK HILL CLUB INC", altName: null, city: "NAPA" },
  { ein: "6", name: "PINE TRAIL FUND", altName: null, city: "DAVIS" },
];
const row = (id: string, ownerName: string, ownerCity: string | null, amount: number | null = 10, claimState: string | null = null): StateRow =>
  ({ id, ownerName, ownerCity, amount, claimState });

describe("comparePart2", () => {
  const stateRows = [
    row("a", "MAPLE CREEK FOUNDATION", "FRESNO", 100), // published: not an extra
    row("e", "MAPLE CREEK FOUNDATION", "FRESNO", 7), // same city, one group
    row("f", "OAK HILL CLUB INC", "CHICO", 20), // shared name: 2 pairs, 1 property
    row("g", "PINE TRAIL FUND", "OAKLAND", 30), // different city
    row("h", "PINE TRAIL FUND", "UNKNOWN", 1), // no usable city
    row("i", "PINE TRAIL FUND", "DAVIS", 50, "paid"), // paid: left out
  ];
  const out = comparePart2({
    stateRows, irs, matches: [], published: new Map([["a", "1"]]),
    labels: new Map([["e|1", "same"], ["f|5", "different"]]),
  });

  it("leaves out published pairs and paid rows", () => {
    expect(out).toMatchObject({ hitPairs: 7, hitProperties: 6, extraPairs: 5, extraProperties: 4, extraDollars: 58, paidOrNoAmountPairs: 1 });
  });

  it("puts every extra property in exactly one category", () => {
    const by = Object.fromEntries(out.categories.map((c) => [c.category, [c.pairs, c.properties, c.dollars]]));
    expect(by).toEqual({
      name_shared_by_several_groups: [2, 1, 20],
      one_group_same_city: [1, 1, 7],
      one_group_different_city: [1, 1, 30],
      one_group_city_unknown: [1, 1, 1],
    });
    expect(out.categories.reduce((s, c) => s + c.properties, 0)).toBe(out.extraProperties);
  });

  it("counts blind labels and marks groups Owed never offers", () => {
    expect(out.labelled).toEqual({ pairs: 2, same: 1, different: 1, cantTell: 0 });
    expect(out.categories.find((c) => c.category === "one_group_different_city")!.owedReasons).toEqual({ not_offered_by_owed_search: 1 });
  });

  it("flags the wrong group when Owed published the property for someone else", () => {
    const p = comparePart2({ stateRows: [row("f", "OAK HILL CLUB INC", "CHICO")], irs, matches: [], published: new Map([["f", "4"]]), labels: new Map() });
    expect(p.categories.map((c) => [c.category, c.pairs])).toEqual([["published_for_other_group", 1]]);
  });
});

describe("comparePart2 city check", () => {
  it("treats a missing IRS city as unknown, not as a different city", () => {
    const p = comparePart2({ stateRows: [row("j", "CEDAR LANE FUND", "FRESNO")], irs: [{ ein: "7", name: "CEDAR LANE FUND", altName: null, city: null }],
      matches: [], published: new Map(), labels: new Map() });
    expect(p.categories.map((c) => c.category)).toEqual(["one_group_city_unknown"]);
  });
});
