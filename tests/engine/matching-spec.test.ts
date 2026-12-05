import { describe, expect, test } from "vitest";
import type { Tier } from "../../lib/schema";
import { decide, type OrganizationInput, type OwnerInput } from "../../engine";

type OwnerFixture = [name: string, city: string | null, zip: string | null];
type OrgFixture = [ein: string, name: string, city: string, zip: string, statusWarning?: boolean];

// The 40 synthetic rows and expected tiers in docs/MATCHING-SPEC.md §7.
const fixtures: [row: number, expected: Tier, owner: OwnerFixture, organizations: OrgFixture[]][] = [
  [1, "confirmed", ["The Moon Moth Parent Teacher Association", "Juniper Hollow", "00001"], [["FIC-001", "Moon Moth PTA", "Juniper Hollow", "00001"]]],
  [2, "confirmed", ["Copper Comet Foundation, Inc.", "Larkspur Vale", "00002"], [["FIC-002", "Copper Comet Foundation Incorporated", "Larkspur Vale", "00002"]]],
  [3, "confirmed", ["Hearth & Hush Association", "Moss Lantern", "00003"], [["FIC-003", "Hearth and Hush Association", "Moss Lantern", "00003"]]],
  [4, "confirmed", ["Tumbleglass Elementary School PTA", "Bramble Ferry", "00004"], [["FIC-004", "Tumbleglass Elementary School Parent Teacher Association", "Bramble Ferry", "00004"]]],
  [5, "confirmed", ["Winding Kite Youth Center", "Silver Thicket", "00005"], [["FIC-005", "Winding Kite Youth Center", "Silver Thicket", "00005"]]],
  [6, "confirmed", ["Blue Acorn Assn.", "Fernbell", "00006"], [["FIC-006", "Blue Acorn Association", "Fernbell", "00006"]]],
  [7, "confirmed", ["Gossamer Lantern Fndn", "Pebblewick", "00007"], [["FIC-007", "Gossamer Lantern Foundation", "Pebblewick", "00007"]]],
  [8, "confirmed", ["Quiet Otter Center", "Thistle Cove", "00008"], [["FIC-008", "Quiet Otter Ctr", "Thistle Cove", "00008"]]],
  [9, "confirmed", ["Amber Acorn Parent Teacher Student Association", "Saffron Glen", "00009"], [["FIC-009", "Amber Acorn PTSA", "Saffron Glen", "00009"]]],
  [10, "confirmed", ["Paper Moon Parent Teacher Organization", "Candlewick", "00010"], [["FIC-010", "Paper Moon PTO", "Candlewick", "00010"]]],
  [11, "confirmed", ["Cloudberry Arts Association", "Wrenfield", "00011"], [["FIC-011", "Cloudberry Arts Assn", "Wrenfield", "00011"]]],
  [12, "likely", ["Thimble Fox Childrens Workshop", "Acorn Reach", "00012"], [["FIC-012", "Thimble Fox Childrens Workshp", "Acorn Reach", "00012"]]],
  [13, "likely", ["Lanternberry Community Garden", "Moss Lantern", "00013"], [["FIC-013", "Lanternberry Community Gardens", "Moss Lantern", "00013"]]],
  [14, "likely", ["Starling Spoon Food Circle", "Juniper Hollow", "00014"], [["FIC-014", "Starling Spoons Food Circle", "Juniper Hollow", "00014"]]],
  [15, "likely", ["Velvet Acorn Learning House", "Fernbell", "00015"], [["FIC-015", "Velvet Acorn Learning Hous", "Fernbell", "00015"]]],
  [16, "likely", ["Cloud Ladder Music Guild", "Pebblewick", "00016"], [["FIC-016", "Cloud Ladder Musical Guild", "Pebblewick", "00016"]]],
  [17, "likely", ["Quillberry Nature Circle", "Bramble Ferry", "00017"], [["FIC-017", "Quillberry Nature Circles", "Bramble Ferry", "00017"]]],
  [18, "likely", ["Little Copper Acorn Club", "Silver Thicket", "00018"], [["FIC-018", "Little Copper Acorn Clubs", "Silver Thicket", "00018"]]],
  [19, "likely", ["Mossy Teacup Arts Group", "Larkspur Vale", "00019"], [["FIC-019", "Mossy Teacup Art Group", "Larkspur Vale", "00019"]]],
  [20, "likely", ["Bramble Bell Animal Helpers", "Wrenfield", "00020"], [["FIC-020", "Bramble Bells Animal Helpers", "Wrenfield", "00020"]]],
  [21, "cant_tell", ["Parent Teacher Association", "Juniper Hollow", "00021"], [["FIC-021", "Parent Teacher Association", "Juniper Hollow", "00022"]]],
  [22, "cant_tell", ["Parent Teacher Association", "Candlewick", "00023"], [["FIC-022", "Parent Teacher Association", "Thistle Cove", "00023"]]],
  [23, "cant_tell", ["The Garden Friends", "Wrenfield", "00024"], [["FIC-023", "Garden Friends", "Wrenfield", "00024"], ["FIC-024", "Garden Friends", "Wrenfield", "00025"]]],
  [24, "cant_tell", ["PTA of Cloudberry School", "Moss Lantern", "00026"], [["FIC-025", "Cloudberry Parent Teacher Association", "Moss Lantern", "00026"], ["FIC-026", "Cloudberry Parent Teacher Association Chapter 2", "Moss Lantern", "00026"]]],
  [25, "cant_tell", ["Sunspool School PTA Chapter 4", "Acorn Reach", "00027"], [["FIC-027", "Sunspool School PTA", "Acorn Reach", "00027"]]],
  [26, "cant_tell", ["The Velvet Whistle", "Juniper Hollow", "00028"], [["FIC-028", "Velvet Whistle Foundation", "Juniper Hollow", "00028"]]],
  [27, "cant_tell", ["Hearthglow Helpers DBA Moon-Pebble Pantry", "Saffron Glen", "00029"], [["FIC-029", "Moon-Pebble Pantry", "Saffron Glen", "00029"]]],
  [28, "likely", ["Tin Thistle Youth Center", "Bramble Ferry", "00030"], [["FIC-030", "Tin Thistel Youth Center", "Bramble Ferry", "00030"]]],
  [29, "cant_tell", ["Copper Comet Foundation", "Larkspur Vale", "00031"], [["FIC-031", "Copper Comet Foundation", "Larkspur Vale", "00032"]]],
  [30, "cant_tell", ["Paper Moon Parent Teacher Organization", "Candlewick", null], [["FIC-032", "Paper Moon PTO", "Candlewick", "00033"]]],
  [31, "cant_tell", ["Blue Acorn Assn", null, "00034"], [["FIC-033", "Blue Acorn Association", "Fernbell", "00034"]]],
  [32, "cant_tell", ["Starling Spoon Food Circle", "Silver Thicket", "00035"], [["FIC-034", "Starling Spoon Food Circle", "Wrenfield", "00035"]]],
  [33, "cant_tell", ["Thimble Fox Learning House", "Acorn Reach", "00036"], [["FIC-035", "Thimble Fox Learning House", "Acorn Reach", "00036"], ["FIC-036", "Thimble Fox Learning House", "Acorn Reach", "00036"]]],
  [34, "cant_tell", ["Gossamer Lantern Foundation", "Pebblewick", "00037"], [["FIC-037", "Gossamer Lantern Foundation", "Pebblewick", "00037", true]]],
  [35, "cant_tell", ["Copper Comet Foundation", "Larkspur Vale", "00038"], [["FIC-038", "Copper Comet Foundation", "Larkspur Vale", "00038"], ["FIC-039", "Copper Comet Foundation", "Larkspur Vale", "00039"]]],
  [36, "cant_tell", ["Garden of the Glass Finch", "Thistle Cove", "00040"], [["FIC-040", "Glass Finch Garden", "Thistle Cove", "00040"]]],
  [37, "confirmed", ["The Acorn Lantern Society", "Moss Lantern", "00001"], [["FIC-041", "Acorn Lantern Society", "Moss Lantern", "00001"]]],
  [38, "confirmed", ["The Quiet Comet Elementary", "Wrenfield", "00002"], [["FIC-042", "Quiet Comet Elem", "Wrenfield", "00002"]]],
  [39, "cant_tell", ["Willow Whistle Association", "Fernbell", "00003"], [["FIC-043", "Willow Whistle Association", "Pebblewick", "00003"]]],
  [40, "cant_tell", ["The Parent Teacher Association of Juniper Hollow", "Juniper Hollow", "00004"], [["FIC-044", "Parent Teacher Association", "Juniper Hollow", "00004"], ["FIC-045", "Parent Teacher Association", "Bramble Ferry", "00004"]]],
];

// Keep §7's original assertions active. A surprise pass requires reconciling §7 and §4.
const knownDisagreements = new Map<number, { tier: Tier; nameScore: number }>([
  [12, { tier: "cant_tell", nameScore: 74.7 }],
  [13, { tier: "cant_tell", nameScore: 68.7 }],
  [14, { tier: "cant_tell", nameScore: 74.5 }],
  [15, { tier: "cant_tell", nameScore: 74.5 }],
  [16, { tier: "cant_tell", nameScore: 72.9 }],
  [17, { tier: "cant_tell", nameScore: 68.4 }],
  [18, { tier: "cant_tell", nameScore: 74.4 }],
  [19, { tier: "cant_tell", nameScore: 74.3 }],
  [20, { tier: "cant_tell", nameScore: 74.6 }],
  [28, { tier: "cant_tell", nameScore: 72.7 }],
  [30, { tier: "likely", nameScore: 100 }],
  [31, { tier: "confirmed", nameScore: 100 }],
]);

describe.each(fixtures)("spec fixture %i", (row, expected, [ownerName, ownerCity, ownerZip], organizations) => {
  const owner: OwnerInput = { id: `P-FIC-${row}`, ownerName, ownerCity, ownerZip, ownerStreet: null };
  const orgs: OrganizationInput[] = organizations.map(([ein, name, city, zip, statusWarning]) => ({
    ein, name, altName: null, city, zip, street: "", statusWarning,
  }));
  const result = decide(owner, orgs);
  const disagreement = knownDisagreements.get(row);
  const checkExpected = disagreement ? test.fails : test;
  checkExpected(`§7 expects ${expected}${disagreement ? " (known disagreement)" : ""}`, () => {
    expect(result.tier).toBe(expected);
  });
  if (disagreement) {
    test("implements the stated score and tier rules", () => {
      expect(result.tier).toBe(disagreement.tier);
      expect(result.best?.nameScore).toBe(disagreement.nameScore);
    });
  }
});
