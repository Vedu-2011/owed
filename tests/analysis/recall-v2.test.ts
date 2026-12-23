import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sampleSize, stratumSeed, SEEDS } from "../../analysis/recall-v2/draw";
import { costUsd, HARD_STOP_USD } from "../../analysis/recall-v2/label";
import { parseLabels, userMessage } from "../../analysis/recall-v2/prompt";

const results = JSON.parse(readFileSync(new URL("../../analysis/recall-v2/results.json", import.meta.url), "utf8"));
const spend = JSON.parse(readFileSync(new URL("../../analysis/recall-v2/spend.json", import.meta.url), "utf8"));
const report = readFileSync(new URL("../../analysis/recall-v2/REPORT.md", import.meta.url), "utf8");
const pct = (x: number) => `${(x * 100).toFixed(1)}%`;

describe("recall v2 sample size rule (pre-registered)", () => {
  it("gives 400 / 200 / 100 / 40 by group size and never more than the group", () => {
    expect(sampleSize(204698)).toBe(400);
    expect(sampleSize(14122)).toBe(200);
    expect(sampleSize(2944)).toBe(100);
    expect(sampleSize(1633)).toBe(40);
    expect(sampleSize(6)).toBe(6);
  });
  it("uses the new base seed with the original per-group offset", () => {
    expect(stratumSeed("")).toBe(SEEDS.strata);
    expect(stratumSeed("ab")).toBe(SEEDS.strata + 2 * 7919 + 97 + 98);
  });
});

describe("recall v2 reviewer replies", () => {
  it("keeps only known ids with an allowed answer", () => {
    const text = 'Sure: {"labels": {"V0001": "same", "V0002": "maybe", "X9": "different"}}';
    expect(parseLabels(text, ["V0001", "V0002"])).toEqual({ V0001: "same" });
  });
  it("returns nothing for a reply that is not JSON", () => {
    expect(parseLabels("no idea", ["V0001"])).toEqual({});
  });
  it("leaves the IRS number out of what the reviewer reads", () => {
    const msg = userMessage([{ id: "V0001", owner: { name: "A", city: null, zip: null }, org: { id: "123456789", name: "B", sortName: null, city: null, zip: null } }]);
    expect(msg).not.toContain("123456789");
  });
});

describe("recall v2 spend", () => {
  it("prices Sonnet 5.5 at $2 in / $10 out per million tokens", () => {
    expect(costUsd({ input_tokens: 1_000_000, output_tokens: 100_000 })).toBeCloseTo(3, 6);
  });
  it("stayed under the hard stop, and the log adds up", () => {
    const sum = spend.rows.reduce((s: number, r: { usd: number }) => s + r.usd, 0);
    expect(spend.totalUsd).toBeCloseTo(sum, 3);
    expect(spend.totalUsd).toBeLessThan(HARD_STOP_USD);
    expect(spend.calls).toBe(spend.rows.length);
  });
});

describe("recall v2 report matches results.json", () => {
  const r = results.strict.recall;
  it("quotes the strict recall point and range", () => {
    for (const x of [r.pointRecallConfirmed, r.recallConfirmed.low, r.recallConfirmed.high]) expect(report).toContain(pct(x));
  });
  it("quotes the loose recall point and range", () => {
    const l = results.loose.recall;
    for (const x of [l.pointRecallConfirmed, l.recallConfirmed.low, l.recallConfirmed.high]) expect(report).toContain(pct(x));
  });
  it("quotes the sample size and agreement", () => {
    expect(report).toContain(results.countedSampled.toLocaleString("en-US"));
    expect(report).toContain(`${results.agreement.agreed.toLocaleString("en-US")} of ${results.agreement.total.toLocaleString("en-US")}`);
  });
});
