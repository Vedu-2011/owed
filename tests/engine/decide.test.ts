import { expect, test } from "vitest";
import { decide, explain, type OrganizationInput, type OwnerInput } from "../../engine";
import { judge } from "../../engine/judge";
import { createCandidateIndex } from "../../engine/block";

const owner: OwnerInput = {
  id: "P-FIC", ownerName: "Glimmer Wren Acorn Lantern Kite Guild", ownerCity: "Loamweald",
  ownerZip: "00001", ownerStreet: "14 Starling Way",
};
const org: OrganizationInput = {
  ein: "FIC-DECIDE", name: owner.ownerName, altName: null, city: "Loamweald",
  zip: "00001", street: "14 Starling Way",
};

test("confirms an exact IRS trade name with a street anchor and shows the evidence", () => {
  const index = createCandidateIndex([
    { ...org, name: "Sootberry River Society", altName: owner.ownerName, zip: "" },
  ]);
  const result = decide(owner, index);
  expect(result).toMatchObject({ tier: "confirmed", reasonCodes: ["exact_name_and_anchor"] });
  expect(explain(result)).toContain("Exact name match with IRS SORT_NAME");
  expect(explain(result)).toContain("Same street");
});

test("can call a high fuzzy score likely with same city and no ZIP", () => {
  const result = decide({ ...owner, ownerZip: null }, [{ ...org, name: `${org.name}s` }]);
  expect(result).toMatchObject({ tier: "likely", reasonCodes: ["strong_name_and_city"] });
  expect(result.best?.nameScore).toBeGreaterThanOrEqual(80);
});

test("exact names with a ZIP remain eligible when city is missing and street is unavailable", () => {
  const result = decide({ ...owner, ownerCity: null, ownerStreet: null }, [org]);
  expect(result.tier).toBe("confirmed");
});

test("retains an unresolved exact-name peer even when its ZIP differs", () => {
  const result = decide(owner, [org, { ...org, ein: "FIC-PEER", zip: "00002" }]);
  expect(result).toMatchObject({ tier: "cant_tell", margin: 0 });
  expect(result.reasonCodes).toContain("ambiguous");
  expect(result.candidates).toHaveLength(2);
});

test("does not use address points to break a lead below 10 name-score points", () => {
  const name = "Glimmer Wren Acorn Lantern Kite Guild";
  const related = { ...org, name: `${name}s`, ein: "FIC-PEER", street: "" };
  const result = decide({ ...owner, ownerName: name }, [
    { ...org, name: `The ${name}, Inc.` },
    related,
  ]);
  expect(result.tier).toBe("confirmed");
  expect(result.margin).toBeGreaterThanOrEqual(10);
  const tie = decide({ ...owner, ownerName: name }, [
    { ...org, name: `${name}e` },
    related,
  ]);
  expect(tie).toMatchObject({ tier: "cant_tell", margin: 0, reasonCodes: ["ambiguous"] });
});

test("does not let an alternate name erase a chapter conflict", () => {
  const result = decide(owner, [{ ...org, name: `${org.name} Chapter 4`, altName: org.name }]);
  expect(result.tier).toBe("cant_tell");
  expect(result.reasonCodes).toContain("chapter_conflict");
});

test("keeps a PTA and a PTO separate even on the same campus", () => {
  const result = decide({ ...owner, ownerName: `${owner.ownerName} PTA` }, [
    { ...org, name: `${org.name} PTO` },
  ]);
  expect(result.tier).toBe("cant_tell");
  expect(result.reasonCodes).toContain("name_conflict");
});

test("keeps contradictory streets visible even when name, ZIP and city agree", () => {
  const result = decide(owner, [{ ...org, street: "15 Starling Way" }]);
  expect(result.tier).toBe("cant_tell");
  expect(result.reasonCodes).toContain("street_conflict");
});

test("judge throws while AI is disabled", () => {
  expect(judge).toThrow("AI not enabled");
});
