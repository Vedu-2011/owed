import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { STATE_TOTAL_QUOTE } from "@/lib/ui/sourced";
import { plainWhy, sameReasonsAs } from "@/lib/ui/why-words";

describe("plainWhy", () => {
  it("turns engine reason lines into plain words", () => {
    expect(plainWhy("Exact name match with IRS NAME", "en")).toEqual({ text: "Exactly the same name as on the IRS list", lang: "en" });
    expect(plainWhy("Same ZIP", "es")).toEqual({ text: "Mismo código postal", lang: "es" });
    expect(plainWhy("Expanded the PTA short form", "en").text).toBe('Same name once "PTA" is spelled out');
    expect(plainWhy("Name score with IRS SORT_NAME is 86.8", "es").text).toBe("Los nombres se parecen 86.8 de 100");
  });
  it("keeps a line it does not know, marked as English", () => {
    expect(plainWhy("Same ZIP code (00001)", "es")).toEqual({ text: "Same ZIP code (00001)", lang: "en" });
  });
});

describe("outside facts", () => {
  it("the State total quote and link are copied word for word from docs/SOURCES.md", () => {
    const sources = fs.readFileSync("docs/SOURCES.md", "utf8");
    expect(sources).toContain(STATE_TOTAL_QUOTE.text);
    expect(sources).toContain(STATE_TOTAL_QUOTE.url);
  });
});

describe("sameReasonsAs", () => {
  const list = [
    { propertyId: "A1", why: ["Same ZIP", "Same city"] },
    { propertyId: "B2", why: ["Same city"] },
    { propertyId: "C3", why: ["Same ZIP", "Same city"] },
    { propertyId: "D4", why: ["Same city", "Same ZIP"] },
  ];
  it("points a repeat at the first record with the exact same reasons", () => {
    expect(sameReasonsAs(list, 0)).toBeNull();
    expect(sameReasonsAs(list, 1)).toBeNull();
    expect(sameReasonsAs(list, 2)).toBe("A1");
  });
  it("treats a different order as different reasons (shown in full)", () => {
    expect(sameReasonsAs(list, 3)).toBeNull();
  });
});
