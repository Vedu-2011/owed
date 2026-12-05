import { expect, test } from "vitest";
import { block, createCandidateIndex } from "../../engine/block";
import type { OrganizationInput, OwnerInput } from "../../engine/inputs";

const owner = (fields: Partial<OwnerInput> = {}): OwnerInput => ({
  id: "P-FIC", ownerName: "Tinsel Goose", ownerCity: "Birchmere",
  ownerZip: "00001", ownerStreet: "14 Starling Way", ...fields,
});

const org = (ein: string, fields: Partial<OrganizationInput> = {}): OrganizationInput => ({
  ein, name: "Copper Wren", altName: null, city: "Birchmere",
  zip: "00002", street: null, ...fields,
});

test("retains every ZIP or city-plus-token competitor, including SORT_NAME", () => {
  const index = createCandidateIndex([
    org("FIC-1", { zip: "00001-9241" }),
    org("FIC-2", { altName: "The Tinsel Fellowship" }),
    org("FIC-3", { name: "Tinsel Goose", zip: "00001" }),
    org("FIC-4", { name: "Tinsel Goose", city: "Loamweald" }),
    org("FIC-5", { name: "Tumbleweft School", zip: null }),
  ]);
  expect(block(owner(), index).map((candidate) => candidate.original.ein))
    .toEqual(["FIC-1", "FIC-2", "FIC-3"]);
});

test("generic names need the city and an exact location anchor", () => {
  const index = createCandidateIndex([
    org("FIC-1", { name: "PTA", zip: "00001" }),
    org("FIC-2", { name: "PTA", street: "14 Starling Way" }),
    org("FIC-3", { name: "PTA" }),
    org("FIC-4", { name: "PTA", city: "Loamweald", zip: "00001" }),
  ]);
  expect(block(owner({ ownerName: "PTA" }), index).map((candidate) => candidate.original.ein))
    .toEqual(["FIC-1", "FIC-2"]);
});

test("city-only records do not produce an all-by-all candidate set", () => {
  const count = 100;
  const index = createCandidateIndex(Array.from({ length: count }, (_, i) => org(`FIC-${i}`, {
    zip: String(i + 1).padStart(5, "0"), name: "Copper Wren Association",
  })));
  const pairCount = Array.from({ length: count }, (_, i) => owner({
    ownerName: "Tinsel Goose Association",
    ownerZip: String(i + 1).padStart(5, "0"),
  })).reduce((total, property) => total + block(property, index).length, 0);
  expect(pairCount).toBe(count);
});
