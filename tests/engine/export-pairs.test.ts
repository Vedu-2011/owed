import { describe, expect, it } from "vitest";
import { assertBlind, assignSplit, mergeBands, pickPairs, shuffle, toLabelPair } from "../../scripts/pairs/export-pairs";
import { scoreBands } from "../../scripts/match/reservoir";
import type { SamplePair } from "../../scripts/match/reservoir";

// All data below is made up.
function fakeShard(seed: number): SamplePair[][] {
  return scoreBands.map((_l, band) =>
    Array.from({ length: 80 }, (_v, i) => ({
      ownerRow: seed * 10_000 + band * 100 + i, ein: String(100000000 + band * 100 + i),
      nameScore: band * 10, rank: ((i * 7 + seed * 3 + band) % 97) / 97,
    })));
}

describe("pair export", () => {
  const bands = mergeBands([fakeShard(1), fakeShard(2)]);
  const visible = (p: SamplePair) => `${p.ownerRow}:${p.ein}`;

  it("merges shards in rank order per band", () => {
    for (const band of bands) {
      expect(band).toHaveLength(160);
      expect(band.map(({ rank }) => rank)).toEqual([...band.map(({ rank }) => rank)].sort((a, b) => a - b));
    }
  });

  it("draws 300 pairs, 50 per band, with no repeats of what the labeller sees", () => {
    const drawn = pickPairs(bands, visible);
    expect(drawn).toHaveLength(300);
    for (let b = 0; b < 6; b++) expect(drawn.filter(({ band }) => band === b)).toHaveLength(50);
    expect(new Set(drawn.map(visible)).size).toBe(300);
    expect(() => pickPairs(bands, () => "same-looking")).toThrow(/usable pairs/);
  });

  it("fails loudly when a band cannot fill", () => {
    expect(() => pickPairs(bands, (p) => (p.ownerRow % 2 ? null : visible(p)), 300)).not.toThrow();
    expect(() => pickPairs([[], [], [], [], [], []], visible)).toThrow(/usable pairs/);
  });

  it("splits 100 dev / 200 frozen, spread over bands, same every time", () => {
    const split = assignSplit(pickPairs(bands, visible));
    const again = assignSplit(pickPairs(bands, visible));
    expect(split.filter(({ split: s }) => s === "dev")).toHaveLength(100);
    expect(split.filter(({ split: s }) => s === "frozen")).toHaveLength(200);
    expect(split.map(({ id }) => id)).toEqual(again.map(({ id }) => id));
    expect(new Set(split.map(({ id }) => id)).size).toBe(300);
    const devPerBand = [0, 1, 2, 3, 4, 5].map((b) => split.filter((r) => r.band === b && r.split === "dev").length);
    expect(devPerBand.reduce((a, b) => a + b)).toBe(100);
    expect(Math.max(...devPerBand) - Math.min(...devPerBand)).toBeLessThanOrEqual(1);
  });

  it("ids and order do not reveal the split", () => {
    const split = assignSplit(pickPairs(bands, visible));
    const mean = (rows: typeof split) => rows.reduce((sum, { id }) => sum + Number(id.slice(1)), 0) / rows.length;
    const dev = mean(split.filter((r) => r.split === "dev"));
    const frozen = mean(split.filter((r) => r.split === "frozen"));
    expect(Math.abs(dev - frozen)).toBeLessThan(25);
    const first100 = split.slice(0, 100).filter((r) => r.split === "dev").length;
    expect(first100).toBeGreaterThan(15);
    expect(first100).toBeLessThan(60);
  });

  it("shuffle is seeded and does not change its input", () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    expect(shuffle(input, 5)).toEqual(shuffle(input, 5));
    expect(input).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("blind file has no score, tier or split key", () => {
    const pair = toLabelPair("P001", {
      owner: { id: "x", ownerName: "Made Up Booster Club", ownerCity: "Pinewood", ownerZip: "00041", ownerStreet: null },
      org: { ein: "123456789", name: "Made Up Boosters", altName: null, city: "Pinewood", zip: "", street: "" },
    });
    expect(pair.org).toEqual({ id: "123456789", name: "Made Up Boosters", sortName: null, city: "Pinewood", zip: null });
    const file = { version: 1 as const, madeUp: false, createdAt: null, pairs: [pair] };
    expect(() => assertBlind(file, 1)).not.toThrow();
    expect(() => assertBlind({ ...file, pairs: [{ ...pair, tier: "confirmed" } as never] }, 1)).toThrow(/score, tier or split/);
    expect(() => assertBlind(file, 300)).toThrow(/Expected 300/);
  });
});
