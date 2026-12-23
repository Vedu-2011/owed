import { describe, expect, it } from "vitest";
import { boardNote, kitProperties, kitWords, papersQuote } from "@/lib/check/kit";
import { orgCashFrom } from "@/lib/check/org";
import { ruleTable } from "@/lib/check/rule-table";
import { FLAG_KEYS } from "@/lib/check/rules";
import { SOURCES } from "@/lib/check/sources";
import { findingText, WORDS_EN, WORDS_ES } from "@/lib/check/words";
import type { OrgResult } from "@/lib/schema";

const prop = (id: string, amount: number | null, reportedOn: string | null, holder: string | null) =>
  ({ id, ownerName: "TEST GROUP", ownerStreet: null, ownerCity: "Town", ownerZip: "90000", amount, type: "CK01: CASHIER'S CHECKS",
    holder, reportedOn, claimState: "none" });
const match = (propertyId: string) => ({ ein: "1", propertyId, tier: "confirmed", nameScore: 100, addressScore: 100, why: [], aiUsed: false,
  checks: { anchor: true, notAPerson: true, orgListed: true } });
const mk = (props: ReturnType<typeof prop>[]) => orgCashFrom({
  org: { ein: "1", name: "TEST GROUP", altName: null, street: null, city: "Town", zip: "90000", county: null, kind: "other" },
  properties: props, matches: props.map((p) => match(p.id)), totalConfirmed: 0, totalLikely: 0, fileDate: "2026-12-16", irsDate: "2026-12-07",
} as unknown as OrgResult, new Map());
const fmt = (d: string) => `D(${d})`;

describe("claim checklist", () => {
  const o = mk([prop("a1", 567.1, "2024-05-01", "Citibank"), prop("b2", 306.9, null, null)]);
  it("fills one line per property with ID, amount, holder and date", () => {
    const lines = kitProperties(o, "en", fmt);
    expect(lines.map((l) => l.id)).toEqual(["a1", "b2"]);
    expect(lines[0].line).toBe("State ID a1 · $567.10 · from Citibank · reported D(2024-05-01)");
  });
  it("says so plainly when the file has no holder or no date", () => {
    expect(kitProperties(o, "en", fmt)[1].line).toBe("State ID b2 · $306.90 · from a holder the State does not list · no report date in the file");
  });
  it("Spanish line has the same facts", () => {
    expect(kitProperties(o, "es", fmt)[0].line).toBe("ID de propiedad a1 · $567.10 · de Citibank · reportado el D(2024-05-01)");
  });
  it("papers: only the State's own quote; anything else points to claimit.ca.gov", () => {
    expect(papersQuote()).toBe(SOURCES.claimit_papers.quote);
    for (const l of ["en", "es"] as const) expect(kitWords(l).papersItems.join(" ")).toContain("claimit.ca.gov");
  });
});

describe("board note draft", () => {
  const o = mk([prop("a", 567.1, null, null), prop("b", 306.9, null, null)]);
  it("fills the group's name, total, property count, cap, file date and says claiming is free with no finder", () => {
    const t = boardNote(o, "en", fmt).join("\n");
    expect(t).toContain("TEST GROUP");
    expect(t).toContain("$874.00");
    expect(t).toContain("2 properties");
    expect(t).toContain("$87.40 (10%)");
    expect(t).toContain("D(2026-12-16)");
    expect(t).toMatch(/Claiming is free, and we don't need a finder/);
  });
  it("one property reads singular", () => {
    expect(boardNote(mk([prop("a", 10, null, null)]), "en", fmt).join(" ")).toContain("1 property");
    expect(boardNote(mk([prop("a", 10, null, null)]), "es", fmt).join(" ")).toContain("1 propiedad ");
  });
  it("Spanish note is filled the same way", () => {
    const t = boardNote(o, "es", fmt).join("\n");
    expect(t).toContain("$874.00");
    expect(t).toContain("2 propiedades");
    expect(t).toContain("gratis");
  });
  it("has a signer blank, a title blank and a date blank, and is marked a draft", () => {
    for (const l of ["en", "es"] as const) {
      const k = kitWords(l);
      expect(k.signerBlank).toContain("____");
      expect(k.titleBlank).toContain("____");
      expect(k.dateBlank).toContain("____");
      expect(k.noteDraftBadge.toLowerCase()).toMatch(/draft|borrador/);
    }
  });
});

describe("verdict wording (mock judges 4 fix 6)", () => {
  it("no legal-sounding 'appears not to be valid' or 'appears to break'", () => {
    for (const w of [WORDS_EN, WORDS_ES]) {
      const all = JSON.stringify([w.verdict, w.verdictCap, w.verdictLead]);
      expect(all).not.toMatch(/appears|parece/i);
    }
  });
  it("green verdict reads 'Nothing I checked breaks the rules' (mock judges 5 fix 3)", () => {
    expect(WORDS_EN.verdict.ok).toBe("Nothing I checked breaks the rules.");
    expect(WORDS_ES.verdict.ok).toBe("Nada de lo que revisé va contra las reglas.");
    expect(WORDS_EN.okScope).toMatch(/other conditions/);
    expect(WORDS_ES.okScope).toMatch(/otras condiciones/);
  });
  it("probate/estate line is its own words in both languages", () => {
    expect(WORDS_EN.estateLine).toMatch(/estate \(probate\)/);
    expect(WORDS_ES.estateLine).toMatch(/herencia/);
  });
});

describe("one verdict box (mock judges 5 fix 3)", () => {
  it("the over-cap finding does not repeat 'may not charge this much'", () => {
    const f = { id: "fee_over_cap", severity: "stop", sources: [], values: { feePct: 25, overCents: 19713 } } as const;
    for (const l of ["en", "es"] as const) {
      const t = findingText(f as never, l);
      expect(t).not.toMatch(/this much|tanto/);
      expect(t).toContain("$197.13");
    }
  });
  it("Example label and the probate line label exist in both languages", () => {
    for (const w of [WORDS_EN, WORDS_ES]) {
      expect(w.exampleBadge.length).toBeGreaterThan(3);
      expect(w.exceptionLabel.length).toBeGreaterThan(10);
    }
  });
});

describe("rule table (mock judges 4 fix 11)", () => {
  it.each(["en", "es"] as const)("%s: one row per fee rule + one per flag, every row has a source", (lang) => {
    const rows = ruleTable(lang);
    expect(rows.length).toBe(5 + FLAG_KEYS.length);
    for (const r of rows) {
      expect(r.sources.length).toBeGreaterThan(0);
      expect(r.look.length).toBeGreaterThan(3);
      expect(r.says.length).toBeGreaterThan(3);
      expect(r.says).not.toContain("?");
    }
  });
  it("shows the 10% cap, the rounding rule and 'no lawyer reviewed'", () => {
    expect(ruleTable("en")[0].look).toContain("10%");
    expect(WORDS_EN.rulesRounding).toMatch(/rounded down/);
    expect(WORDS_EN.rulesNoLawyer).toMatch(/No lawyer reviewed these rules/);
    expect(WORDS_ES.rulesNoLawyer).toMatch(/Ningún abogado/);
  });
});
