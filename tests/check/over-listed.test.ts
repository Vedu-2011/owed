// The amount rule for a known group: anything above its Confirmed total on the State's list gets a warning.
import { describe, expect, it } from "vitest";
import { checkOffer } from "@/lib/check/rules";
import { findingText } from "@/lib/check/words";

const LISTED = 131_420;
const check = (amount: string, extra = {}) => checkOffer({ amount, fee: "5", listedCents: LISTED, ...extra });
const ids = (amount: string, extra = {}) => check(amount, extra).findings.map((f) => f.id);

describe("amount against the State's list", () => {
  it.each(["1314.19", "1314.20", "$1,314.20", "1.314,20", "500"])("%s (under or equal): no warning, normal answer", (amount) => {
    const r = check(amount);
    expect(r.findings.map((f) => f.id)).toEqual(["fee_under_cap"]);
    expect(r.verdict).toBe("ok");
    expect(r.keep).not.toBeNull();
  });
  it.each(["1314.21", "2000", "999999"])("%s (over): careful, warning first, no 'you keep' promise", (amount) => {
    const r = check(amount);
    expect(r.verdict).toBe("careful");
    expect(r.findings[0].id).toBe("amount_over_listed");
    expect(r.keep).toBeNull();
  });
  it("the sentence names both amounts, in both languages", () => {
    const f = check("999999").findings[0];
    expect(findingText(f, "en")).toMatch(/^\$999,999\.00 is more than the \$1,314\.20 I found on the State's list/);
    expect(findingText(f, "es")).toMatch(/^\$999,999\.00 es más que los \$1,314\.20 que encontré/);
  });
  it("never says an amount I did not find is free to claim, in either language", () => {
    for (const fee of ["5", "10"]) {
      const f = check("999999", { fee }).findings[1];
      expect(findingText(f, "en")).not.toContain("$");
      expect(findingText(f, "es")).not.toContain("$");
    }
  });
  it("a fee over the limit still stops, with the amount warning after it", () => {
    const r = check("999999", { fee: "15" });
    expect(r.verdict).toBe("stop");
    expect(r.findings.map((f) => f.id)).toEqual(["fee_over_cap", "amount_over_listed"]);
  });
  it("no known group, no listed money or no amount: nothing changes", () => {
    for (const listedCents of [null, undefined, 0]) expect(ids("999999", { listedCents })).toEqual(["fee_under_cap"]);
    expect(ids("")).not.toContain("amount_over_listed");
  });
});
