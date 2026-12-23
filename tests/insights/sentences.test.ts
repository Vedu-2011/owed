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
  const small = { code: "MS08", label: "Accounts Payable", labelEs: "Pagos pendientes que le debían al grupo", properties: 40, groups: 30, cash: 1000 };
  const big = { code: "MS02", label: "Commissions", labelEs: "Comisiones", properties: topProps, groups: 1, cash: topCash };
  const cash = topCash + 1000;
  return { ...d, totals: { groups: 31, properties: 40 + topProps, cash }, byPropertyType: [small, big] };
}

describe("bigSentence", () => {
  it("leads with the most common kind by count, with its dollars (sample)", () => {
    const s = bigSentence(sample())!;
    expect(s.lead).toMatch(/^The most common kind is [a-z ]+: \d[\d,]* of \d[\d,]* payments, \$[\d,]+ in all\.$/);
  });

  it("gives the biggest dollar amount second, and calls one payment one payment", () => {
    const s = bigSentence(skewed(3000, 1))!;
    expect(s.lead).toBe("The most common kind is accounts payable: 40 of 41 payments, $1,000 in all.");
    expect(s.count).toBe("The biggest dollar amount is commissions: one payment of $3,000, out of $4,000 (75%).");
    expect(`${s.lead} ${s.count}`).not.toMatch(/\blos[et]\b/i);
  });

  it("says how many payments when the biggest amount is more than one", () => {
    expect(bigSentence(skewed(3000, 2))!.count).toContain("$3,000 in 2 payments, out of");
  });

  it("has no second line when the count leader is also the dollar leader", () => {
    const s = bigSentence(skewed(3000, 50))!;
    expect(s.lead).toBe("The most common kind is commissions: 50 of 90 payments, $3,000 in all.");
    expect(s.count).toBeNull();
  });

  it("works in Spanish", () => {
    const s = bigSentence(skewed(3000, 1), "es")!;
    expect(s.lead).toBe("Lo más común es pagos pendientes que le debían al grupo: 40 de 41 pagos, $1,000 en total.");
    expect(s.count).toBe("La mayor suma en dólares es comisiones: un solo pago de $3,000, de $4,000 (75%).");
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
    expect(finderLine(sample(), "es")).toContain("al límite del 10%, los gestores podrían quedarse con hasta $4,637");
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
    expect(tips.map((t) => t.id)).toEqual(["owedByBusiness", "uncashed", "accounts", "mail", "yearly"]);
    expect(tips[0].because).toMatch(/^Why: \d+ payments \(\$[\d,]+\) in "Accounts Payable"\.$/);
    expect(tips.at(-1)!.because).toBeNull();
  });

  it("ranks by number of payments: one huge commission payment does not lead (EN + ES)", () => {
    const d = skewed(1_528_861, 1);
    const tips = treasurerTips(d);
    expect(tips[0].id).toBe("owedByBusiness");
    expect(tips[0].because).toBe('Why: 40 payments ($1,000) in "Accounts Payable".');
    expect(tips[1].id).toBe("payouts");
    expect(tips[1].because).toBe('Why: 1 payment ($1,528,861) in "Commissions".');
    expect(treasurerTips(d, "es")[1].because).toBe("Motivo: 1 pago ($1,528,861) en «Comisiones».");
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
    expect(otherHolderNote(sample())).toBe('Less than 1% of the money ($300, 1 payment) comes from holders whose name doesn\'t say what they are. That\'s why they show as "Other". I don\'t guess.');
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
    expect(s.biggest).toBe("One single payment (accounts payable) is 26% of all the money.");
    expect(spreadLines(sample(), "es")!.biggest).toBe("Un solo pago (pagos pendientes que le debían al grupo) es el 26% de todo el dinero.");
    expect(spreadLines(sample(), "es")!.under500).toBe("A 13 grupos de 30 les deben menos de $500.");
  });
  it("adds 'one payment, not a pattern' when that type holds a single payment (EN + ES, under-1% grammar)", () => {
    const d = skewed(1_528_861, 1);
    const stats = { ...d.stats!, topPropertyTypeLabel: "Commissions", topPropertyShare: 0.384 };
    const one = { ...d, stats };
    expect(spreadLines(one)!.biggest).toBe("One single payment (commissions) is 38% of all the money. It is one payment, not a pattern.");
    expect(spreadLines(one, "es")!.biggest).toBe("Un solo pago (comisiones) es el 38% de todo el dinero. Es un pago, no un patrón.");
    const tiny = { ...one, stats: { ...stats, topPropertyShare: 0.004 } };
    expect(spreadLines(tiny, "es")!.biggest).toContain("es menos del 1% de todo");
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
