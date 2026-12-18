import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { InsightsSchema, type Insights } from "@/lib/schema/insights";
import { bigSentence, finderLine, otherHolderNote, pct, readInsights, spreadLines, tipFor, treasurerTips } from "@/lib/ui/insights";

const sample = (): Insights =>
  InsightsSchema.parse(JSON.parse(fs.readFileSync(path.join(process.cwd(), "public-data", "sample", "insights.json"), "utf8")));

/** Two types: one huge single payment and many small ones (like the real MS02 case). */
function skewed(topCash: number, topProps: number): Insights {
  const d = sample();
  const small = { code: "MS08", label: "Accounts Payable", labelEs: "Cuentas por pagar", properties: 40, groups: 30, cash: 1000 };
  const big = { code: "MS02", label: "Commissions", labelEs: "Comisiones", properties: topProps, groups: 1, cash: topCash };
  const cash = topCash + 1000;
  return { ...d, totals: { groups: 31, properties: 40 + topProps, cash }, byPropertyType: [small, big] };
}

describe("bigSentence", () => {
  it("names the biggest type from the data, with its dollars and share (sample)", () => {
    const s = bigSentence(sample())!;
    // Sample: Accounts Payable $18,250.40 of $46,367 → 39%, under half → "The biggest share".
    expect(s.lead).toBe("The biggest share of the money nonprofits lose is accounts payable: $18,250 in 14 payments, out of $46,367 (39%).");
    expect(s.count).toBeNull();
  });

  it('says "Most" only when the top type is over half', () => {
    expect(bigSentence(skewed(3000, 1))!.lead.startsWith("Most of the money nonprofits lose is commissions: $3,000 in one payment, out of $4,000 (75%)")).toBe(true);
    expect(bigSentence(skewed(1000, 1))!.lead.startsWith("The biggest share")).toBe(true);
  });

  it("adds the most common kind by count when the top type is only a few payments", () => {
    expect(bigSentence(skewed(3000, 1))!.count).toBe("The most common kind is accounts payable: 40 of 41 payments.");
    expect(bigSentence(skewed(3000, 2))!.lead).toContain("$3,000 in 2 payments, out of");
    expect(bigSentence(skewed(3000, 2))!.count).toContain("The most common kind");
    expect(bigSentence(skewed(3000, 10))!.count).toBeNull();
  });

  it("works in Spanish", () => {
    const s = bigSentence(skewed(3000, 1), "es")!;
    expect(s.lead).toBe("La mayor parte del dinero que pierden las organizaciones sin fines de lucro es comisiones: $3,000 en un pago, de $4,000 (75%).");
    expect(s.count).toBe("Lo que más se repite es cuentas por pagar: 40 de 41 pagos.");
  });

  it("returns null when there is no money", () => {
    const d = sample();
    expect(bigSentence({ ...d, byPropertyType: [], totals: { ...d.totals, cash: 0 } })).toBeNull();
  });
});

describe("pct", () => {
  it("never shows a tiny share as 0%", () => {
    expect(pct(1, 1000)).toBe("less than 1%");
    expect(pct(1, 1000, "es")).toBe("menos del 1%");
    expect(pct(0, 1000)).toBe("0%");
    expect(pct(500, 1000)).toBe("50%");
  });
});

describe("finderLine", () => {
  it("uses capPct and maxFeesAvoided from the file", () => {
    expect(finderLine(sample())).toBe("If every group used a finder at the 10% cap, finders could take up to $4,637. Claiming straight from the State is free.");
    expect(finderLine(sample(), "es")).toContain("al límite de 10%, los buscadores podrían quedarse con hasta $4,637");
    expect(finderLine(sample())).not.toMatch(/sav/i);
  });
});

describe("treasurer tips", () => {
  it("maps exact codes first, then the 2-letter family", () => {
    expect(tipFor("MS08")?.id).toBe("owedByBusiness");
    expect(tipFor("CK13")?.id).toBe("owedByBusiness");
    expect(tipFor("CK01")?.id).toBe("uncashed");
    expect(tipFor("AC03")?.id).toBe("accounts");
    expect(tipFor("IN02")?.id).toBe("insurance");
    expect(tipFor("ZZ99")).toBeNull();
  });

  it("follows the biggest types, no repeats, ends with the yearly check", () => {
    const tips = treasurerTips(sample());
    expect(tips.map((t) => t.id)).toEqual(["owedByBusiness", "accounts", "uncashed", "insurance", "yearly"]);
    expect(tips[0].because).toBe('Why: $18,250 is in "Accounts Payable".');
    expect(tips.at(-1)!.because).toBeNull();
  });
});

describe("readInsights", () => {
  it("returns null for a folder with no insights file", () => {
    expect(readInsights(path.join(process.cwd(), "tests", "insights"))).toBeNull();
  });
});

describe("softLower + bad files", () => {
  it("keeps acronyms when lowercasing a label", async () => {
    const { softLower } = await import("@/lib/ui/insights");
    expect(softLower("IRA Accounts")).toBe("IRA accounts");
    expect(softLower("Misc. Intangible Property")).toBe("misc. intangible property");
  });

  it("returns null (no crash) when insights.json breaks the contract", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "insights-"));
    fs.writeFileSync(path.join(dir, "insights.json"), JSON.stringify({ ...sample(), basis: "likely" }));
    expect(readInsights(dir)).toBeNull();
    fs.writeFileSync(path.join(dir, "insights.json"), "{not json");
    expect(readInsights(dir)).toBeNull();
  });
});

describe("otherHolderNote", () => {
  it("shows the 'other' share with dollars and count", () => {
    expect(otherHolderNote(sample())).toBe('Less than 1% of the money ($300, 1 payment) comes from holders whose name doesn\'t say what they are. That\'s why they show as "Other". We don\'t guess.');
    expect(otherHolderNote(sample(), "es")!.startsWith("Menos del 1% del dinero")).toBe(true);
  });
  it("is null when there is no 'other' money", () => {
    const d = sample();
    expect(otherHolderNote({ ...d, byHolderKind: d.byHolderKind.filter((k) => k.kind !== "other") })).toBeNull();
  });
});

describe("spreadLines", () => {
  it("says median vs average, groups under $500 and the biggest payment's share", () => {
    const s = spreadLines(sample())!;
    expect(s.middle).toBe("The middle group is owed $912. The average is $1,546, higher because a few big amounts pull it up.");
    expect(s.under500).toBe("13 groups of 30 are owed under $500.");
    expect(s.biggest).toBe("The biggest single payment is 26% of all the money (accounts payable).");
    expect(spreadLines(sample(), "es")!.under500).toBe("13 grupos de 30 tienen menos de $500.");
  });
  it("leaves out the biggest-payment line when its share is 0", () => {
    const d = sample();
    const zero = { ...d, stats: { ...d.stats!, topPropertyShare: 0 } };
    expect(spreadLines(zero)!.biggest).toBeNull();
    expect(spreadLines(zero, "es")!.biggest).toBeNull();
  });
  it("is null for older files without stats", () => {
    const { stats: _s, ...old } = sample();
    void _s;
    expect(spreadLines(old as Insights)).toBeNull();
  });
});
