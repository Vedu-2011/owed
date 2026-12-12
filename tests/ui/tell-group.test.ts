// The "Tell this group" kit: which records it lists, the amounts it names, and the copied message text (EN + ES).
// Made-up groups only (no real names in tests).
import { describe, expect, it } from "vitest";
import type { OrgResult } from "@/lib/schema";
import { qrShape } from "@/lib/ui/qr";
import { groupUrl, SITE_URL } from "@/lib/ui/site-url";
import { firstIds, MESSAGE_IDS, messageArgs, proofMatch, tellFacts } from "@/lib/ui/tell-group";
import { TELL_EN, TELL_ES, TELL_STRINGS } from "@/lib/ui/tell-strings";
import { UI_STRINGS } from "@/lib/ui/strings";
import { madeUpOrg, type MadeUpRecord } from "./made-up-org";

const org = (props: MadeUpRecord[]) => madeUpOrg(props);

const URL_ = "https://example.test/org/T-001";
const args = (r: OrgResult, maxIds = MESSAGE_IDS) =>
  messageArgs({ facts: tellFacts(r), name: r.org.name, city: r.org.city, date: "December 2, 2026", url: URL_, maxIds });

describe("tellFacts", () => {
  it("adds Confirmed cash in cents, leaves paid out, keeps Likely separate", () => {
    const r = org([
      { id: "A1", amount: 10.1 }, { id: "A2", amount: 20.2 }, { id: "A3", amount: 99, claim: "paid" },
      { id: "B1", amount: 5, tier: "likely" }, { id: "C1", amount: 1000, tier: "cant_tell" },
    ]);
    const f = tellFacts(r);
    expect(f.status).toBe("confirmed");
    expect(f.confirmed).toBe(30.3);
    expect(f.likely).toBe(5);
    // Confirmed first (biggest first), then Likely; paid and can't-tell records are never listed.
    expect(f.records.map((x) => x.id)).toEqual(["A2", "A1", "B1"]);
  });
  it("is 'likely' when only Likely records are open, 'maybe' with only can't-tell, 'paid' when all are paid", () => {
    expect(tellFacts(org([{ id: "B1", amount: 5, tier: "likely" }])).status).toBe("likely");
    expect(tellFacts(org([{ id: "C1", amount: 5, tier: "cant_tell" }])).status).toBe("maybe");
    expect(tellFacts(org([{ id: "A1", amount: 5, claim: "paid" }])).status).toBe("paid");
  });
  it("marks a claim already started", () => {
    expect(tellFacts(org([{ id: "A1", amount: 5, claim: "pending" }])).records[0].pending).toBe(true);
  });
});

describe("firstIds", () => {
  it("cuts the list and counts the rest", () => {
    const r = tellFacts(org(["1", "2", "3", "4", "5"].map((id) => ({ id, amount: Number(id) }))));
    expect(firstIds(r.records, 3)).toEqual({ ids: ["5", "4", "3"], more: 2 });
    expect(firstIds(r.records, 10)).toEqual({ ids: ["5", "4", "3", "2", "1"], more: 0 });
  });
});

describe("the copied message", () => {
  it("names only Confirmed IDs when the group also has Likely records (the text can't mark them)", () => {
    const r = org([{ id: "A1", amount: 10 }, { id: "B1", amount: 500, tier: "likely" }, { id: "B2", amount: 400, tier: "likely" }]);
    const a = args(r);
    expect(a.ids).toEqual(["A1"]);
    expect(a.more).toBe(0);
    expect(TELL_EN.message(a)).not.toMatch(/B1|B2/);
  });
  it("names the Confirmed amount, the file date, the free State site, the IDs, the link and the safety words", () => {
    const r = org(["1", "2", "3", "4", "5"].map((id) => ({ id: `P${id}`, amount: 100 * Number(id) })));
    const text = TELL_EN.message(args(r));
    expect(text).toBe(
      "California's State Controller is holding $1,500.00 for Made Up Booster Club (Fabletown), says the State's unclaimed property file dated December 2, 2026. "
      + "Claiming is free on the State's own site, claimit.ca.gov. Search for the group's name. "
      + "Property IDs: P5, P4, P3 and 2 more. Proof and the 3 steps: https://example.test/org/T-001 Never pay anyone to claim.",
    );
  });
  it("says a Likely match is not proven and never says 'is holding'", () => {
    const text = TELL_EN.message(args(org([{ id: "B1", amount: 42, tier: "likely" }])));
    expect(text).toContain("may be holding $42.00");
    expect(text).toContain("likely match, not proven");
    expect(text).not.toContain("is holding");
  });
  it("a can't-tell group gets no dollar amount", () => {
    const text = TELL_EN.message(args(org([{ id: "C1", amount: 42, tier: "cant_tell" }])));
    expect(text).not.toContain("$");
    expect(text).toContain("We can't tell for sure");
  });
  it("Spanish says the same facts", () => {
    const text = TELL_ES.message(args(org([{ id: "A1", amount: 7.5 }])));
    expect(text).toContain("$7.50");
    expect(text).toContain("claimit.ca.gov");
    expect(text).toContain("Nunca le pague a nadie para reclamar.");
    expect(text).toContain(URL_);
  });
  it("never contains an email address or a phone number", () => {
    for (const lang of ["en", "es"] as const) {
      const text = TELL_STRINGS[lang].message(args(org([{ id: "A1", amount: 7.5 }])));
      expect(text).not.toMatch(/@/);
      expect(text).not.toMatch(/\(?\d{3}\)?[ -.]\d{3}[-.]\d{4}/);
    }
  });
});

describe("the notice lead", () => {
  it("uses the Confirmed amount and adds Likely money on its own line", () => {
    const a = args(org([{ id: "A1", amount: 1234.5 }, { id: "B1", amount: 10, tier: "likely" }]), 12);
    expect(TELL_EN.lead(a)).toBe("California's State Controller is holding $1,234.50 for Made Up Booster Club.");
    expect(a.likelyToo).toBe("$10.00");
  });
  it("says 'property (not cash)' when the Confirmed records have no amount", () => {
    expect(TELL_EN.lead(args(org([{ id: "A1", amount: null }])))).toContain("property (not cash)");
  });
});

describe("strings, links and QR", () => {
  it("English and Spanish have the same keys and 3 steps each", () => {
    expect(Object.keys(TELL_ES).sort()).toEqual(Object.keys(TELL_EN).sort());
    expect(TELL_EN.steps).toHaveLength(3);
    expect(TELL_ES.steps).toHaveLength(3);
  });
  it("group links use the site address and the language's group path", () => {
    expect(groupUrl(UI_STRINGS.en.orgBase, "123")).toBe(`${SITE_URL}/org/123`);
    expect(groupUrl(UI_STRINGS.es.orgBase, "123")).toBe(`${SITE_URL}/es/org/123`);
    expect(SITE_URL).toMatch(/^https:\/\/[^/]+$/);
  });
  it("the QR code is square with a quiet zone and draws modules", () => {
    const q = qrShape("https://example.test/org/123456789");
    expect(q.size).toBeGreaterThanOrEqual(21 + 8);
    expect(q.d).toMatch(/^M\d+ \d+h1v1h-1z/);
  });
  it("proofMatch picks the strongest, unpaid, biggest record", () => {
    const r = org([{ id: "B1", amount: 900, tier: "likely" }, { id: "A1", amount: 5, claim: "paid" }, { id: "A2", amount: 3 }]);
    expect(proofMatch(r)?.property.id).toBe("A2");
  });
});

describe("the notice proof", () => {
  it("comes from a record the notice lists, never a paid one", () => {
    // The only Confirmed record is paid, so the notice is about the open Likely record.
    const r = org([{ id: "A1", amount: 900, claim: "paid" }, { id: "B1", amount: 5, tier: "likely" }]);
    const f = tellFacts(r);
    expect(f.status).toBe("likely");
    expect(proofMatch(r)?.property.id).toBe("A1");
    expect(proofMatch(r, new Set(f.records.map((x) => x.id)))?.property.id).toBe("B1");
  });
  it("reads the QR code out in the page's language", () => {
    expect(TELL_EN.qrAria("https://x.test/o/1")).toBe("QR code that opens https://x.test/o/1");
    expect(TELL_ES.qrAria("https://x.test/o/1")).toMatch(/^Código QR que abre/);
  });
});
