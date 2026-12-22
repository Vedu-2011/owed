import { describe, expect, it } from "vitest";
import { checkOffer } from "@/lib/check/rules";
import { SAMPLES, SAMPLE_AMOUNT_CENTS, sampleHref, workedExamples } from "@/lib/check/samples";
import { readCheckForm, checkHref, packetHref, type SearchParams } from "@/lib/check/params";
import { orgCashFrom, typeCode } from "@/lib/check/org";
import { cleanOrgId } from "@/lib/check/org-id";
import { CENTER_EN, CENTER_ES, PACKET_EN, PACKET_ES } from "@/lib/check/words-center";
import { SOURCES } from "@/lib/check/sources";
import type { OrgResult } from "@/lib/schema";

/** Turns a sample link back into the form the page would read. */
function formFromHref(href: string) {
  const u = new URL(href, "http://x");
  const sp: Record<string, string> = {};
  u.searchParams.forEach((v, k) => { sp[k] = v; });
  return readCheckForm(sp as SearchParams);
}

describe("sample offers", () => {
  const expected = {
    fair: { verdict: "ok", ids: ["fee_under_cap"] },
    overCap: { verdict: "stop", ids: ["fee_over_cap"] },
    upfrontBank: { verdict: "stop", ids: ["upfront", "bank", "fee_at_cap"] },
  } as const;
  it.each(SAMPLES.map((s) => [s.id, s] as const))("%s gives the verdict it promises", (id, s) => {
    const form = formFromHref(sampleHref("/check", s, SAMPLE_AMOUNT_CENTS, null));
    expect(form.submitted).toBe(true);
    const r = checkOffer(form.input);
    expect(r.verdict).toBe(expected[id].verdict);
    expect(r.findings.map((f) => f.id).sort()).toEqual([...expected[id].ids].sort());
  });
  it("there are exactly three: fair, over the cap, pay first + bank login", () => {
    expect(SAMPLES.map((s) => s.id)).toEqual(["fair", "overCap", "upfrontBank"]);
  });
  it("a sample link carries the group's amount and id, and ends at #result", () => {
    const href = sampleHref("/es/check", SAMPLES[1], 87_400, "954651698");
    expect(href).toBe("/es/check?go=1&amount=874.00&fee=25&unit=pct&org=954651698&ex=1#result");
    const r = checkOffer(formFromHref(href).input);
    expect(r.keep?.withFinderCents).toBe(65_550);
    expect(r.keep?.capCents).toBe(8_740);
  });
});

describe("worked examples", () => {
  it("$874 → $87.40; $2,500 → $250; $12,345.67 → $1,234.56 (rounded down)", () => {
    expect(workedExamples()).toEqual([
      { amountCents: 87_400, capCents: 8_740, keepCents: 78_660 },
      { amountCents: 250_000, capCents: 25_000, keepCents: 225_000 },
      { amountCents: 1_234_567, capCents: 123_456, keepCents: 1_111_111 },
    ]);
  });
});

describe("org links", () => {
  it("checkHref adds org when known", () => {
    expect(checkHref("/check", 874, "954651698")).toBe("/check?amount=874.00&org=954651698");
    expect(checkHref("/check", 0, "954651698")).toBe("/check?org=954651698");
    expect(checkHref("/check", 10, "../etc")).toBe("/check?amount=10.00");
  });
  it("packetHref per language", () => {
    expect(packetHref("en", "954651698")).toBe("/check/packet?org=954651698");
    expect(packetHref("es", "954651698")).toBe("/es/check/packet?org=954651698");
  });
  it("cleanOrgId takes id-shaped text only", () => {
    expect(cleanOrgId(" 954651698 ")).toBe("954651698");
    expect(cleanOrgId(["12-3", "x"])).toBe("12-3");
    for (const bad of ["", "../x", "a b", "x".repeat(21), undefined]) expect(cleanOrgId(bad)).toBeNull();
  });
  it("the form keeps org", () => {
    expect(readCheckForm({ org: "954651698" }).org).toBe("954651698");
    expect(readCheckForm({ org: "<script>" }).org).toBeNull();
  });
});

const prop = (id: string, amount: number | null, type: string, claimState: "none" | "paid" = "none") =>
  ({ id, ownerName: "TEST GROUP", ownerStreet: null, ownerCity: "Town", ownerZip: "90000", amount, type,
    holder: `Holder ${id}`, reportedOn: null, claimState });
const match = (propertyId: string, tier: "confirmed" | "likely") =>
  ({ ein: "1", propertyId, tier, nameScore: 100, addressScore: 100, why: [], aiUsed: false,
    checks: { anchor: true, notAPerson: true, orgListed: true } });

describe("orgCashFrom (per-group math)", () => {
  const r = {
    org: { ein: "1", name: "TEST GROUP", altName: null, street: null, city: "Town", zip: "90000", county: null, kind: "other" },
    properties: [
      prop("a", 567.1, "CK01: CASHIER'S CHECKS"), prop("b", 306.9, "MS08: ACCOUNTS PAYABLE"),
      prop("c", 1000, "MS08: ACCOUNTS PAYABLE"), prop("d", 50, "MS08: X", "paid"), prop("e", null, "SC01: STOCK"),
    ],
    matches: [match("a", "confirmed"), match("b", "confirmed"), match("c", "likely"), match("d", "confirmed"), match("e", "confirmed"), match("a", "confirmed")],
    totalConfirmed: 874, totalLikely: 1000, fileDate: "2026-12-16", irsDate: "2026-12-07",
  } as unknown as OrgResult;
  const labels = new Map([["CK01", { en: "Cashier's Checks", es: "Cheques de caja" }]]);
  const o = orgCashFrom(r, labels);

  it("adds Confirmed, unpaid cash only, in cents ($874.00 → cap $87.40)", () => {
    expect(o.confirmedCents).toBe(87_400);
    expect(o.capCents).toBe(8_740);
  });
  it("lists each Confirmed property once, biggest first; Likely and paid left out", () => {
    expect(o.rows.map((x) => x.id)).toEqual(["a", "b", "e"]);
  });
  it("labels come from insights; the State's text is the fallback", () => {
    expect(o.rows[0].typeEn).toBe("Cashier's Checks");
    expect(o.rows[0].typeEs).toBe("Cheques de caja");
    expect(o.rows[1].typeEn).toBe("ACCOUNTS PAYABLE");
    expect(o.rows[2].cents).toBe(0);
  });
  it("cap rounds down to the cent", () => {
    const odd = orgCashFrom({ ...r, properties: [prop("a", 12345.67, "X")], matches: [match("a", "confirmed")] } as unknown as OrgResult, labels);
    expect(odd.capCents).toBe(123_456);
  });
  it("typeCode matches the pipeline rule", () => {
    expect(typeCode("CK01: CASHIER'S CHECKS")).toBe("CK01");
    expect(typeCode("ODD")).toBe("ODD");
  });
});

describe("round-2 words", () => {
  it("English and Spanish have the same keys", () => {
    expect(Object.keys(CENTER_ES).sort()).toEqual(Object.keys(CENTER_EN).sort());
    expect(Object.keys(PACKET_ES).sort()).toEqual(Object.keys(PACKET_EN).sort());
  });
  it("org line reads like the judges asked", () => {
    expect(CENTER_EN.orgLine("$874.00", "$87.40")).toBe("On this group's $874.00, the most a finder may take is $87.40.");
  });
  it("keep line says the dollars lost", () => {
    expect(CENTER_EN.keepLine("$2,500.00", "$1,875.00", "$625.00"))
      .toBe("Claim it yourself and you keep $2,500.00, free. With this offer you keep $1,875.00. That's $625.00 less.");
  });
  it("the claim papers quote is the ClaimIt page's own words", () => {
    expect(SOURCES.claimit_papers.url).toBe("https://claimit.ca.gov/app/claim/how-to-complete");
    expect(SOURCES.claimit_papers.quote.split(/\s+/).length).toBeLessThanOrEqual(15);
  });
});
