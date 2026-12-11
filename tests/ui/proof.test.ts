import { describe, expect, it } from "vitest";
import type { Org, Property } from "@/lib/schema";
import { matchedOnlyOnAltName, proofRows } from "@/lib/ui/proof";

// Made-up group and record.
const org: Org = {
  ein: "000000001", name: "MAPLE GROVE PTA", altName: "FRIENDS OF MAPLE GROVE", street: "12 Acorn Way",
  city: "Larkspur Vale", zip: "90001-1234", county: "Practice County", kind: "pta",
};
const prop = (over: Partial<Property>): Property => ({
  id: "P1", ownerName: "MAPLE GROVE PTA", ownerStreet: "12 ACORN WAY", ownerCity: "LARKSPUR VALE", ownerZip: "90001",
  amount: 100, type: "AC01: CHECKING ACCOUNTS", holder: "MADE UP BANK", reportedOn: null, claimState: "none", ...over,
});
const verdicts = (p: Property) => Object.fromEntries(proofRows(org, p).map((r) => [r.field, r.verdict]));

describe("proofRows", () => {
  it("calls out each matching part", () => {
    expect(verdicts(prop({}))).toEqual({ name: "same", city: "same", zip: "same", street: "same" });
  });
  it("says 'same after cleanup' when only small words differ, and uses the other IRS name when that is the match", () => {
    expect(proofRows(org, prop({ ownerName: "THE MAPLE GROVE PTA INC" }))[0].verdict).toBe("same_after_cleanup");
    const alt = proofRows(org, prop({ ownerName: "Friends of Maple Grove" }))[0];
    expect(alt).toMatchObject({ verdict: "same", irs: "FRIENDS OF MAPLE GROVE" });
  });
  it("says close when names differ, different when the town differs, missing when the State left it out", () => {
    const v = verdicts(prop({ ownerName: "MAPLE GROVES PTA", ownerCity: "Pine Kettle", ownerZip: null }));
    expect(v).toEqual({ name: "close", city: "different", zip: "missing", street: "same" });
  });
  it("when the State's street is not published, the street row follows the matcher's own 'Same street' line", () => {
    const hidden = prop({ ownerStreet: null });
    const seen = proofRows(org, hidden, ["Same ZIP", "Same street"])[3];
    expect(seen).toMatchObject({ field: "street", state: null, stateHidden: true, verdict: "same", irs: "12 Acorn Way" });
    expect(proofRows(org, hidden, ["Same ZIP"])[3]).toMatchObject({ stateHidden: true, verdict: "not_counted" });
    expect(proofRows({ ...org, street: "" }, hidden)[3]).toMatchObject({ stateHidden: true, verdict: "missing" });
  });
});

describe("matchedOnlyOnAltName", () => {
  it("is true when every match came through the second IRS name", () => {
    expect(matchedOnlyOnAltName([
      { why: ["Exact name match with IRS SORT_NAME", "Same ZIP"] },
      { why: ["Name score with IRS SORT_NAME is 96.0"] },
    ])).toBe(true);
  });
  it("is false when any match used the main IRS name", () => {
    expect(matchedOnlyOnAltName([
      { why: ["Exact name match with IRS SORT_NAME"] },
      { why: ["Exact name match with IRS NAME"] },
    ])).toBe(false);
  });
  it("is false with no matches", () => {
    expect(matchedOnlyOnAltName([])).toBe(false);
  });
});
