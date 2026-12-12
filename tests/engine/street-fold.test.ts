import { describe, expect, test } from "vitest";
import { decide } from "../../engine/decide";
import type { OrganizationInput, OwnerInput } from "../../engine/inputs";
import { score } from "../../engine/score";
import { foldStreet } from "../../engine/street";

const owner: OwnerInput = {
  id: "P-FOLD", ownerName: "Finch Acorn Booster Club", ownerCity: "Bramble Cove",
  ownerZip: "00021", ownerStreet: "14 Starling Avenue",
};
const org: OrganizationInput = {
  ein: "FOLD-1", name: "Finch Acorn Booster Club", altName: null, city: "Bramble Cove",
  zip: "00021", street: "14 Starling Avenue",
};

const conflicts = (ownerStreet: string, orgStreet: string) =>
  score({ ...owner, ownerStreet }, { ...org, street: orgStreet }).streetConflict;

describe("street fold: same street spelled differently is not a conflict", () => {
  test.each([
    ["suffix word vs short form", "14 Starling Avenue", "14 Starling Ave"],
    ["street vs st", "200 Maple Street", "200 Maple St"],
    ["boulevard vs blvd", "9 Ocean Boulevard", "9 Ocean Blvd."],
    ["drive vs dr", "55 Cedar Drive", "55 Cedar Dr"],
    ["direction words", "300 North Main Street", "300 N Main St"],
    ["punctuation and spaces", "14  Starling   Ave.,", "14 starling ave"],
    ["leading zero in the house number", "01 Starling Ave", "1 Starling Avenue"],
    ["suite on one side", "14 Starling Ave Suite 200", "14 Starling Avenue"],
    ["hash unit on one side", "14 Starling Ave #5", "14 Starling Avenue"],
    ["building word dropped", "14 Starling Ave Bldg C", "14 Starling Avenue"],
    ["cut-off ending, same house number", "1234 Wintergreen Boulevar", "1234 Wintergreen Boulevard"],
    ["cut-off at a word, 8+ characters", "1234 Main", "1234 Main Street"],
    ["same unit on both sides", "14 Starling Ave Ste 2", "14 Starling Avenue Suite 2"],
    ["floor id equals the suite id on the other side", "1201 K St Fl 16", "1201 K St Ste 16"],
    ["unit room id on one side", "100 Main St Rm 101", "100 Main St"],
  ])("%s", (_label, left, right) => {
    expect(conflicts(left, right)).toBe(false);
    expect(conflicts(right, left)).toBe(false);
  });
});

describe("street fold: different streets stay a conflict", () => {
  test.each([
    ["different house number", "14 Starling Avenue", "41 Starling Avenue"],
    ["different street name", "14 Starling Avenue", "14 Heron Avenue"],
    ["different direction", "300 North Main Street", "300 South Main Street"],
    ["different suffix kind", "14 Starling Avenue", "14 Starling Court"],
    ["cut-off but different house number", "1234 Wintergreen Boulevar", "1235 Wintergreen Boulevard"],
    ["cut-off shorter than 8 characters", "12 Oak", "12 Oak Park Avenue"],
    ["two different suites at the same street", "14 Starling Ave Suite 2", "14 Starling Avenue Suite 3"],
    ["different P.O. boxes", "PO Box 12", "PO Box 13"],
    ["different rooms", "100 Main St Rm 101", "100 Main St Rm 102"],
    ["different buildings", "100 Main St Bldg C", "100 Main St Bldg D"],
    ["different floors", "100 Main St Floor 2", "100 Main St Floor 3"],
    ["different lots", "100 Main St Lot 4", "100 Main St Lot 5"],
    ["two-part unit ids that differ", "123 Main St Ste 4 B", "123 Main St Ste 4 C"],
    ["street name cut mid-word is not a cut-off (elm / elmwood)", "1234 Elm", "1234 Elmwood Dr"],
    ["main / maine", "1234 Main", "1234 Maine Ave"],
    ["park / parkway", "100 Park", "100 Parkway"],
    ["oak hill / oak hills", "1234 Oak Hill", "1234 Oak Hills Rd"],
    ["bare street vs the same street with a direction", "123 Main St", "123 Main St N"],
    ["floor on one side vs a different suite on the other", "1201 K St Fl 16", "1201 K St Ste 800"],
    ["a street word that looks like a unit word is kept", "200 Lake Floor Rd", "200 Lake Ave"],
  ])("%s", (_label, left, right) => {
    expect(conflicts(left, right)).toBe(true);
    expect(conflicts(right, left)).toBe(true);
  });
});

describe("foldStreet", () => {
  test("keeps the street word when 'space' starts the name", () => {
    expect(foldStreet("100 space park way")?.text).toBe("100 space park way");
  });
  test("drops zeros only from the leading house number", () => {
    expect(foldStreet("007 highway 01")?.text).toBe("7 hwy 01");
  });
  test("keeps the dropped unit part so two different units can be told apart", () => {
    expect(foldStreet("100 main st rm 101")).toMatchObject({ text: "100 main st", unit: "rm 101" });
    expect(foldStreet("100 main st")?.unit).toBe("");
  });
  test("a word after a unit word that is not an id stays in the street", () => {
    expect(foldStreet("200 lake floor rd")?.unit).toBe("");
  });
  test("returns null with no street", () => {
    expect(foldStreet(null)).toBeNull();
  });
});

describe("matcher uses the fold", () => {
  test("exact name + same city + same ZIP + AVENUE vs AVE is Confirmed", () => {
    const result = decide({ ...owner, ownerStreet: "14 Starling Ave" }, [org]);
    expect(result.tier).toBe("confirmed");
  });

  test("a different house number still blocks Confirmed", () => {
    const result = decide({ ...owner, ownerStreet: "41 Starling Ave" }, [org]);
    expect(result.tier).not.toBe("confirmed");
    expect(result.reasonCodes).toContain("street_conflict");
  });

  test("best candidate is the twin that agrees after the fold, not a weaker one with no flags", () => {
    const weak: OrganizationInput = { ...org, ein: "FOLD-2", name: "Finch Acorn Boosters Of Nowhere", street: "14 Starling Ave" };
    const result = decide({ ...owner, ownerStreet: "14 Starling Ave" }, [weak, org]);
    expect(result.best?.ein).toBe("FOLD-1");
    expect(result.tier).toBe("confirmed");
  });
});
