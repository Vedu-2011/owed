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

test("an exact name and ZIP need a present matching city to confirm", () => {
  const result = decide({ ...owner, ownerCity: null, ownerStreet: null }, [org]);
  expect(result).toMatchObject({ tier: "cant_tell", reasonCodes: ["missing_city"] });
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

test.each(["Local 42", "42"])("reads the subordinate identifier %s even when NAME wins", (altName) => {
  const result = decide(owner, [{ ...org, altName }]);
  expect(result).toMatchObject({ tier: "cant_tell", best: { nameField: "NAME", nameScore: 100 } });
  expect(result.reasonCodes).toContain("chapter_conflict");
});

test("keeps a hyphenated chapter suffix in conflict checks", () => {
  const name = "Glimmer Wren Acorn Lantern Kite Guild Jubilee Meadow Rose Bell Orchard";
  const result = decide({ ...owner, ownerName: `${name} Chapter 123-AB` }, [
    { ...org, name: `${name} Chapter 123-BC` },
  ]);
  expect(result.tier).toBe("cant_tell");
  expect(result.best?.nameScore).toBeGreaterThanOrEqual(80);
  expect(result.reasonCodes).toContain("chapter_conflict");
});

test("an ordinary use of Local leaves the trade name eligible", () => {
  const result = decide(owner, [{ ...org, name: "Local Sootberry Society", altName: owner.ownerName }]);
  expect(result.tier).toBe("confirmed");
});

test("a status warning leaves otherwise identical identities unresolved", () => {
  const result = decide(owner, [org, { ...org, ein: "FIC-WARNING", statusWarning: true }]);
  expect(result).toMatchObject({ tier: "cant_tell", margin: 0, reasonCodes: ["ambiguous"] });
});

test("explicitly different legal endings are a conflict even with a 100 similarity score", () => {
  const result = decide({ ...owner, ownerName: `${owner.ownerName} Corp.` }, [
    { ...org, name: `${org.name} Ltd.`, altName: org.name },
  ]);
  expect(result).toMatchObject({
    tier: "cant_tell",
    best: { nameScore: 100, nameField: "SORT_NAME" },
    reasonCodes: ["legal_ending_conflict"],
  });
});

test("an exact informative name and street still need a matching city to confirm", () => {
  const result = decide({ ...owner, ownerCity: null, ownerZip: null }, [org]);
  expect(result).toMatchObject({ tier: "cant_tell", best: { addressScore: 70 } });
  expect(result.reasonCodes).toContain("missing_city");
});

test("Local in a name is ordinary wording unless a number follows it", () => {
  const localOwner = { ...owner, ownerName: "Local Silver Acorn Food Bank" };
  const result = decide(localOwner, [{ ...org, name: "Silver Acorn Food Bank" }]);
  expect(result.best?.reasonCodes).not.toContain("chapter_conflict");
  expect(decide({ ...localOwner, ownerName: "Silver Acorn Food Bank Local 2" }, [
    { ...org, name: "Silver Acorn Food Bank" },
  ]).reasonCodes).toContain("chapter_conflict");
});

test("the trade name needs exact evidence in both IRS fields", () => {
  const namedOwner = { ...owner, ownerName: `${owner.ownerName} DBA Moon-Pebble Pantry` };
  const unverified = decide(namedOwner, [org]);
  expect(unverified.tier).toBe("cant_tell");
  expect(unverified.reasonCodes).toContain("unverified_dba");

  const result = decide(namedOwner, [{ ...org, altName: "Moon-Pebble Pantry" }]);
  expect(result).toMatchObject({
    tier: "confirmed",
    reasonCodes: ["verified_trade_name_and_anchor"],
  });
  expect(result.best?.nameScore).toBeLessThan(100);
  expect(explain(result)).toContain("The recorded trade name matches IRS SORT_NAME");
});

test("checks a complete bare local number against the number in NAME", () => {
  const name = `${owner.ownerName} Local 123-CD`;
  const result = decide({ ...owner, ownerName: name }, [{ ...org, name, altName: "123-AB" }]);
  expect(result.tier).toBe("cant_tell");
  expect(result.reasonCodes).toContain("chapter_conflict");
  expect(decide({ ...owner, ownerName: name }, [{ ...org, name, altName: "123-CD" }]).tier)
    .toBe("confirmed");
});

test("an exact compound DBA name still needs the recorded trade name in SORT_NAME", () => {
  const name = `${owner.ownerName} DBA Moon-Pebble Pantry`;
  const namedOwner = { ...owner, ownerName: name };
  const result = decide(namedOwner, [{ ...org, name }]);
  expect(result).toMatchObject({ tier: "cant_tell", best: { exactName: true } });
  expect(result.reasonCodes).toContain("unverified_dba");
  expect(decide(namedOwner, [{ ...org, name, altName: "Moon-Pebble Pantry" }]).tier)
    .toBe("confirmed");
});

test("a PO box by itself is not a street anchor", () => {
  const result = decide({ ...owner, ownerCity: null, ownerZip: null, ownerStreet: "P.O. Box 14" }, [
    { ...org, street: "PO Box 14" },
  ]);
  expect(result).toMatchObject({ tier: "cant_tell", reasonCodes: ["no_candidates"] });
});

test("conflicting lodge numbers prevent a likely match", () => {
  const name = "Glimmer Wren Acorn Lantern Kite Guild Jubilee Meadow Rose Bell Orchard";
  const result = decide({ ...owner, ownerName: `${name} Lodge 12` }, [
    { ...org, name: `${name} Lodge 13` },
  ]);
  expect(result.tier).toBe("cant_tell");
  expect(result.best?.nameScore).toBeGreaterThanOrEqual(80);
  expect(result.reasonCodes).toContain("chapter_conflict");
});

test("equivalent verified trade names at two EINs leave the property unresolved", () => {
  const trade = "Moon-Pebble Pantry";
  const name = `${owner.ownerName} DBA ${trade}`;
  const result = decide({ ...owner, ownerName: name }, [
    { ...org, name, altName: trade },
    { ...org, ein: "FIC-PEER", altName: trade },
  ]);
  expect(result).toMatchObject({ tier: "cant_tell", margin: 0, reasonCodes: ["ambiguous"] });
  expect(result.candidates.every((candidate) => candidate.verifiedTradeName)).toBe(true);
});

test("different PO box numbers conflict even with equal ZIPs", () => {
  const result = decide({ ...owner, ownerStreet: "P.O. Box 12" }, [
    { ...org, street: "PO Box 15" },
  ]);
  expect(result.tier).toBe("cant_tell");
  expect(result.reasonCodes).toContain("street_conflict");
});

test("Roman chapter identifiers may distinguish otherwise similar names", () => {
  const result = decide({ ...owner, ownerName: `${owner.ownerName} Chapter IV` }, [
    { ...org, name: `${org.name} Chapter VI` },
  ]);
  expect(result.tier).toBe("cant_tell");
  expect(result.reasonCodes).toContain("chapter_conflict");
});

test("the primary chapter gives a matching bare SORT_NAME number its context", () => {
  const name = `${owner.ownerName} Chapter 42`;
  expect(decide({ ...owner, ownerName: name }, [{ ...org, name, altName: "42" }]).tier)
    .toBe("confirmed");
});

test("attached and spaced suite markers agree", () => {
  const result = decide({ ...owner, ownerStreet: "14 Starling Way#3" }, [
    { ...org, street: "14 Starling Way #3" },
  ]);
  expect(result).toMatchObject({ tier: "confirmed", best: { sameStreet: true, streetConflict: false } });
});

// Error check (Dec 10): a student honor-society chapter lists its CAMPUS in SORT_NAME. The campus name matching the
// owner exactly must not make the university and the chapter the same group. Made-up names only.
const campus = { ...owner, ownerName: "Mossgate Lantern University" };
const chapter: OrganizationInput = {
  ...org, ein: "FIC-CHAPTER", name: "Quillfeather Honor Society In Weaving", altName: campus.ownerName,
};

test("a campus name in SORT_NAME of a different student group is not a match", () => {
  const result = decide(campus, [chapter]);
  expect(result.tier).toBe("cant_tell");
  expect(result.reasonCodes).toContain("host_campus_name");
  expect(explain(result)).toContain("The match is only a campus name listed on another group's record");
});

test("the same campus name in SORT_NAME still confirms when the IRS NAME shares a distinct word", () => {
  const result = decide(campus, [{ ...chapter, name: "Mossgate Lantern University Alumni Fund" }]);
  expect(result).toMatchObject({ tier: "confirmed", reasonCodes: ["exact_name_and_anchor"] });
});

test("a non-campus owner whose name sits in SORT_NAME of an unrelated NAME still confirms", () => {
  const result = decide(owner, [{ ...org, name: "Sootberry River Society", altName: owner.ownerName }]);
  expect(result.tier).toBe("confirmed");
});

test("the real university record still beats the chapter that borrows its name", () => {
  const university = { ...org, ein: "FIC-UNI", name: campus.ownerName, altName: null };
  const result = decide(campus, [chapter, university]);
  expect(result).toMatchObject({ tier: "confirmed", best: { ein: "FIC-UNI" } });
});

test("a chapter whose IRS NAME only shares the word university with the owner is still held back", () => {
  const result = decide(campus, [{ ...chapter, name: "Beta Sigma University Honor Society" }]);
  expect(result.tier).toBe("cant_tell");
  expect(result.reasonCodes).toContain("host_campus_name");
});
