import { expect, test } from "vitest";
import type { OrganizationInput, OwnerInput } from "../../engine/inputs";
import { score } from "../../engine/score";

const owner: OwnerInput = {
  id: "P-FIC", ownerName: "Finch Acorn Group", ownerCity: "Bramble Cove",
  ownerZip: "00021", ownerStreet: "14 Starling Way",
};
const org: OrganizationInput = {
  ein: "FIC-SCORE", name: "Finch Acorn Groups", altName: null, city: "Bramble Cove",
  zip: "00021-3120", street: "14 Starling Way",
};

test("weights Jaccard and normalized Levenshtein, rounded to one decimal", () => {
  // Two shared tokens out of four and one edit over 18 characters.
  expect(score(owner, org)).toMatchObject({ nameScore: 67.8, exactName: false, addressScore: 100 });
});

test("leaves word order in the character comparison", () => {
  const result = score(owner, { ...org, name: "Acorn Finch Group" });
  expect(result.nameScore).toBeGreaterThanOrEqual(60);
  expect(result.nameScore).toBeLessThan(100);
  expect(result.exactName).toBe(false);
});

test("independently compares both IRS names and explains the one that won", () => {
  const result = score(owner, { ...org, name: "Dapple River", altName: "Finch Acorn Group, Inc." });
  expect(result).toMatchObject({ nameScore: 100, exactName: true, nameField: "SORT_NAME" });
  expect(result.why).toContain("Exact name match with IRS SORT_NAME");
  expect(score(owner, { ...org, name: owner.ownerName, altName: owner.ownerName }).nameField).toBe("NAME");
});

test("scores address fields only when both are usable and counts ZIP and street once", () => {
  expect(score(owner, org).addressScore).toBe(100);
  expect(score(owner, { ...org, zip: null, city: null }).addressScore).toBe(70);
  expect(score(owner, { ...org, street: null, city: null }).addressScore).toBe(70);
  expect(score(owner, { ...org, zip: null, street: null }).addressScore).toBe(30);
  expect(score(owner, { ...org, zip: null, street: null, city: null }).addressScore).toBe(0);
});

test("never counts missing names as an exact match", () => {
  expect(score({ ...owner, ownerName: " " }, { ...org, name: "" })).toMatchObject({
    nameScore: 0, exactName: false,
  });
});
