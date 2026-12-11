// "Money near you": ZIP / town / county → groups there and nearby, from published data only. Made-up places and groups.
import { describe, expect, it } from "vitest";
import { nearRows, nearYou, normPlace, type NearData, type NearRow } from "@/lib/ui/near-you";
import { madeUpOrg } from "./made-up-org";

const row = (ein: string, city: string, zip: string, county: string | null, confirmed: number, likely = 0): NearRow =>
  ({ ein, name: `Made Up Group ${ein}`, city, zip, county, confirmed, likely });

const DATA: NearData = {
  rows: [
    row("1", "Fabletown", "90001", "Fable County", 100.1),
    row("2", "Fabletown", "90002", "Fable County", 200.2),
    row("3", "Fabletown", "90001", null, 0, 50),
    row("4", "Pine Hollow", "90010", null, 30),
    row("5", "Mossbrook", "91500", "Moss County", 999),
  ],
  towns: [{ name: "Fabletown", county: "Fable County" }, { name: "Pine Hollow", county: "Fable County" }, { name: "San José", county: "Moss County" }],
  counties: ["Fable County", "Moss County", "Empty County"],
};

const ok = (q: string) => {
  const r = nearYou(q, DATA);
  if (r.kind !== "found") throw new Error(`expected found for ${q}, got ${r.kind}`);
  return r;
};

describe("nearYou", () => {
  it("ZIP → only that ZIP's groups count; the rest of the town and county show nearby", () => {
    const r = ok("90001");
    expect(r.by).toBe("zip");
    expect(r.place).toBe("Fabletown");
    expect(r.county).toBe("Fable County");
    expect(r.here.map((x) => x.ein)).toEqual(["1", "3"]);
    // Group 2 is in Fabletown but another ZIP. Pine Hollow has no county on its IRS record; the places list puts it in
    // Fable County.
    expect(r.nearby.map((x) => x.ein)).toEqual(["2", "4"]);
    expect(r.hereConfirmed).toEqual({ dollars: 100.1, orgCount: 1 });
  });
  it("a ZIP no group has falls back to the same first 3 digits, and says so", () => {
    const r = ok("90099");
    expect(r.by).toBe("zipArea");
    expect(r.place).toBe("900");
    expect(r.here.map((x) => x.ein)).toEqual(["2", "1", "4", "3"]);
  });
  it("is honest when nothing matches", () => {
    expect(nearYou("80000", DATA).kind).toBe("none");
    expect(nearYou("Nowhere Springs", DATA).kind).toBe("none");
    expect(nearYou("Empty County", DATA).kind).toBe("none");
  });
  it("asks for 5 digits", () => {
    expect(nearYou("900", DATA)).toEqual({ kind: "short", query: "900" });
  });
  it("town names ignore case, accents and a trailing CA", () => {
    expect(ok("fabletown, ca").place).toBe("Fabletown");
    expect(ok("  PINE   hollow ").here.map((x) => x.ein)).toEqual(["4"]);
    const sj = ok("San Jose");
    expect(sj.place).toBe("San José");
    expect(sj.here).toEqual([]);
    expect(sj.nearby.map((x) => x.ein)).toEqual(["5"]);
  });
  it("a county name lists every group in it", () => {
    const r = ok("fable county");
    expect(r.by).toBe("county");
    expect(r.county).toBe("Fable County");
    expect(r.here.map((x) => x.ein)).toEqual(["2", "1", "4", "3"]);
    expect(r.nearby).toEqual([]);
    expect(ok("Moss").place).toBe("Moss County");
  });
  it("empty input shows nothing", () => {
    expect(nearYou("   ", DATA).kind).toBe("empty");
  });
});

describe("nearRows", () => {
  it("keeps groups with Confirmed or Likely cash, paid left out, ZIP cut to 5 digits", () => {
    const a = madeUpOrg([{ id: "A1", amount: 10 }, { id: "A2", amount: 5, claim: "paid" }, { id: "B1", amount: 2, tier: "likely" }]);
    const paidOnly = { ...madeUpOrg([{ id: "A3", amount: 9, claim: "paid" }]), org: { ...a.org, ein: "T-002", zip: "90000-1234" } };
    const rows = nearRows([a, paidOnly]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ ein: "T-001", zip: "90000", confirmed: 10, likely: 2 });
  });
  it("normPlace", () => {
    expect(normPlace("San José, California")).toBe("san jose");
  });
});
