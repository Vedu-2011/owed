// Edge cases for the money paths of the publisher. Made-up rows only.
import { describe, expect, it } from "vitest";
import { buildPublicData, centsText, toCents, type JoinedRow } from "@/scripts/publish/build";
import { problemWithName } from "@/pipeline/audit/people.mjs";

const org: JoinedRow["org"] = {
  ein: "FIC-9", name: "Moon Moth PTA", altName: null, street: "1 Pretend Way", city: "JUNIPER HOLLOW",
  zip: "00001", county: "ALAMEDA", kind: "pta",
};
let n = 0;
const row = (over: Partial<JoinedRow> = {}): JoinedRow => {
  const id = over.propertyId ?? `E-${++n}`;
  return {
    propertyId: id, ownerRowPropertyId: id, ein: org.ein, tier: "confirmed", nameScore: 100, addressScore: 100, anchor: true,
    why: ["Same name"], ownerName: org.name, ownerCity: "JUNIPER HOLLOW", ownerZip: "00001", amount: "10.10",
    type: "Refund", holder: "Made-Up Savings Bank", reportedOn: null, claimState: "none", org, ...over,
  };
};
const base = { cantTell: { properties: 0, orgs: 0 }, fileDate: "2026-12-02", irsDate: "2026-11-10", nameProblem: problemWithName };

describe("toCents / centsText", () => {
  it.each([
    ["0", 0], ["0.00", 0], ["0.01", 1], ["0.1", 10], ["7", 700], [" 7.50 ", 750], ["1234567.89", 123456789], ["007.05", 705],
  ])("reads %j as %i cents", (text, cents) => expect(toCents(text)).toBe(cents));

  it.each(["", ".5", "1.", "1.234", "1,000.00", "$5", "-0.10", "+1", "1e3", "NaN", "5.0.0", "12 34"])(
    "refuses %j instead of guessing", (text) => expect(() => toCents(text)).toThrow("not plain dollars and cents"));

  it.each([[0, "0.00"], [5, "0.05"], [99, "0.99"], [100, "1.00"], [101, "1.01"], [123456789, "1234567.89"]])(
    "writes %i cents as %s", (cents, text) => expect(centsText(cents)).toBe(text));

  it("text → cents → text is the same for every cent in a range", () => {
    for (let c = 0; c < 2_000; c += 7) expect(toCents(centsText(c))).toBe(c);
  });
});

describe("totals", () => {
  it("adds 1,000 ten-cent rows to exactly 100.00 (floating point would drift)", () => {
    const rows = Array.from({ length: 1_000 }, () => row({ amount: "0.10" }));
    const d = buildPublicData({ ...base, rows });
    expect(d.index.totals.confirmed.cents).toBe("100.00");
    expect(d.orgs[0].totalConfirmed).toBe(100);
  });

  it("a paid-out property stays listed and counted as a property, but adds $0", () => {
    const d = buildPublicData({ ...base, rows: [row({ amount: "40.00", claimState: "paid" }), row({ amount: "2.50" })] });
    expect(d.index.totals.confirmed).toMatchObject({ cents: "2.50", properties: 2, orgsWithCash: 1 });
    expect(d.orgs[0].properties.map((p) => p.claimState).sort()).toEqual(["none", "paid"]);
  });

  it("an org whose only property is paid out has $0 and is not counted with cash", () => {
    const d = buildPublicData({ ...base, rows: [row({ amount: "40.00", claimState: "paid" })] });
    expect(d.index.totals.confirmed).toMatchObject({ cents: "0.00", properties: 1, orgs: 1, orgsWithCash: 0 });
  });

  it("pending, unknown and none claims all still count; only paid is left out", () => {
    const rows = ["pending", "unknown", "none"].map((claimState) => row({ amount: "1.00", claimState }));
    expect(buildPublicData({ ...base, rows }).index.totals.confirmed.cents).toBe("3.00");
  });

  it("Likely money never leaks into the Confirmed headline", () => {
    const d = buildPublicData({ ...base, rows: [row({ amount: "9.00" }), row({ amount: "500.00", tier: "likely" })] });
    expect(d.index.totals.confirmed.cents).toBe("9.00");
    expect(d.index.totals.likely.cents).toBe("500.00");
  });

  it("withheld money is also unpaid-only, so published + withheld equals the unpaid match total", () => {
    const person = { ...org, ein: "FIC-8", name: "Pat Example" };
    const rows = [
      row({ amount: "5.00" }),
      row({ ein: person.ein, org: person, ownerName: person.name, amount: "70.00" }),
      row({ ein: person.ein, org: person, ownerName: person.name, amount: "30.00", claimState: "paid" }),
    ];
    const d = buildPublicData({ ...base, rows });
    expect(d.withheld.cents.confirmed).toBe(7_000);
    expect(d.withheld.properties.confirmed).toBe(2);
    expect(d.withheld.orgs).toBe(1);
    expect(d.index.totals.confirmed.cents).toBe("5.00");
  });

  it("shares and deposit boxes (no amount) count as properties worth $0", () => {
    const d = buildPublicData({ ...base, rows: [row({ amount: null })] });
    expect(d.index.totals.confirmed).toMatchObject({ cents: "0.00", properties: 1, orgsWithCash: 0 });
    expect(d.orgs[0].properties[0].amount).toBeNull();
  });
});

describe("dedupe", () => {
  it("refuses the same property id twice, even in different tiers", () => {
    expect(() => buildPublicData({ ...base, rows: [row({ propertyId: "D-1" }), row({ propertyId: "D-1", tier: "likely" })] }))
      .toThrow("appears twice");
  });
});
