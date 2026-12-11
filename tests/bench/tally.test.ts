import { describe, expect, it } from "vitest";
import { decide } from "../../engine";
import type { OrganizationInput, OwnerInput } from "../../engine";
import {
  centsOncePerProperty, formatCents, parseCents, renderTally, tally, tierIgnoring, whatIf, wilson,
} from "../../bench/tally";
import type { Answer, BenchRow } from "../../bench/tally";

// Every name, city and number below is made up.
const owner: OwnerInput = {
  id: "P-1", ownerName: "Glimmer Wren Acorn Lantern Kite Guild", ownerCity: "Loamweald",
  ownerZip: "00001", ownerStreet: "14 Starling Way",
};
const org: OrganizationInput = {
  ein: "100000001", name: owner.ownerName, altName: null, city: "Loamweald", zip: "00001", street: "14 Starling Way",
};

function row(id: string, o: OwnerInput, g: OrganizationInput, answer: Answer, cents = 0, band = 0): BenchRow {
  const decision = decide(o, [g]);
  return { id, split: "dev", band, answer, propertyId: o.id, best: decision.best, tier: decision.tier, cents };
}

const rows = [
  row("a", owner, org, "same", 10_000),
  row("b", { ...owner, id: "P-2" }, { ...org, street: "99 Other Road" }, "same", 5_050),
  row("c", { ...owner, id: "P-3" }, { ...org, zip: "00002" }, "different", 2_000),
  row("d", { ...owner, id: "P-4", ownerZip: null }, { ...org, name: `${org.name}s` }, "same", 700, 1),
  row("e", { ...owner, id: "P-5", ownerCity: null, ownerStreet: null }, org, "cant_tell", 300, 1),
];

describe("tierIgnoring", () => {
  it("gives the engine's own tier when nothing is ignored", () => {
    for (const r of rows) expect(tierIgnoring(r.best)).toBe(r.tier);
  });

  it("never invents a tier for a pair with no candidate", () => {
    expect(tierIgnoring(null, ["street_conflict"])).toBe("cant_tell");
  });

  it("shows the starting tiers the other tests rely on", () => {
    expect(rows.map((r) => r.tier)).toEqual(["confirmed", "cant_tell", "cant_tell", "likely", "cant_tell"]);
    expect(rows[1].best?.reasonCodes).toEqual(["street_conflict"]);
    expect(rows[2].best?.reasonCodes).toEqual(["zip_conflict"]);
  });
});

describe("tally", () => {
  const result = tally(rows);

  it("counts what people said inside each tier", () => {
    expect(result.tiers.confirmed).toMatchObject({ pairs: 1, same: 1, different: 0, unsure: 0, precision: 1 });
    expect(result.tiers.likely).toMatchObject({ pairs: 1, same: 1, precision: 1 });
    expect(result.tiers.cant_tell).toMatchObject({ pairs: 3, same: 1, different: 1, unsure: 1, precision: 0.5 });
  });

  it("says how many 'same' pairs fell in Can't tell", () => {
    expect(result.sameTotal).toBe(3);
    expect(result.sameByTier).toEqual({ confirmed: 1, likely: 1, cant_tell: 1 });
    expect(result.sameInCantTellShare).toBeCloseTo(1 / 3);
  });

  it("adds Confirmed money once per property", () => {
    expect(result.confirmedCents).toBe(10_000);
    expect(centsOncePerProperty([{ propertyId: "x", cents: 500 }, { propertyId: "x", cents: 500 }])).toBe(500);
  });

  it("splits by band and leaves precision empty when nobody decided", () => {
    expect(result.byBand).toEqual([
      { band: 0, pairs: 3, same: 2, confirmed: 1, likely: 0 },
      { band: 1, pairs: 2, same: 1, confirmed: 0, likely: 1 },
    ]);
    expect(tally([rows[4]]).tiers.cant_tell.precision).toBeNull();
    expect(tally([]).sameInCantTellShare).toBeNull();
  });
});

describe("whatIf", () => {
  it("moves only the pair whose single blocker is the relaxed rule", () => {
    const street = whatIf(rows, ["street_conflict"]);
    expect(street.hit).toBe(1);
    expect(street.moved.toConfirmed).toMatchObject({ pairs: 1, same: 1, different: 0 });
    expect(street.before.tiers.confirmed.pairs).toBe(1);
    expect(street.after.tiers.confirmed).toMatchObject({ pairs: 2, same: 2, precision: 1 });
    expect(street.after.confirmedCents).toBe(15_050);
    expect(street.addedCents).toEqual({ same: 5_050, different: 0, unsure: 0 });
  });

  it("shows money that would be wrong when the added pair was labelled different", () => {
    const zip = whatIf(rows, ["zip_conflict"]);
    expect(zip.moved.toConfirmed).toMatchObject({ pairs: 1, same: 0, different: 1 });
    expect(zip.after.tiers.confirmed).toMatchObject({ pairs: 2, precision: 0.5 });
    expect(zip.addedCents).toEqual({ same: 0, different: 2_000, unsure: 0 });
  });

  it("does not touch the original rows", () => {
    const copy = JSON.stringify(rows);
    whatIf(rows, ["street_conflict", "zip_conflict"]);
    expect(JSON.stringify(rows)).toBe(copy);
  });
});

describe("helpers", () => {
  it("reads and prints money without floating point", () => {
    expect(parseCents("1234.5")).toBe(123_450);
    expect(parseCents("0.07")).toBe(7);
    expect(parseCents(null)).toBe(0);
    expect(() => parseCents("12,3")).toThrow();
    expect(formatCents(308_455_534)).toBe("$3,084,555.34");
    expect(formatCents(5)).toBe("$0.05");
  });

  it("gives a wide range for a tiny sample", () => {
    const small = wilson(3, 3)!;
    expect(small.low).toBeGreaterThan(0.4);
    expect(small.high).toBe(1);
    expect(wilson(0, 0)).toBeNull();
  });

  it("prints counts only: no owner or organization text", () => {
    const text = renderTally("t", tally(rows)).join("\n");
    expect(text).not.toMatch(/Glimmer|Loamweald|Starling|P-\d/);
  });
});
