// Round-2 wording that depends on a number: one big group vs many, and "Confirmed records".
import { describe, expect, it } from "vitest";
import { HOME_STRINGS } from "@/lib/ui/home-strings";
import { STATE_TOTAL_QUOTE } from "@/lib/ui/sourced";

describe("round-2 home wording", () => {
  it("says 'holds' for one big group and 'hold' for several", () => {
    expect(HOME_STRINGS.en.bigShare(1, "$50,000", "40")).toBe("The 1 group owed $50,000 or more holds 40% of the dollars.");
    expect(HOME_STRINGS.en.bigShare(5, "$50,000", "59")).toBe("The 5 groups owed $50,000 or more hold 59% of the dollars.");
    expect(HOME_STRINGS.es.bigShare(1, "$50,000", "40")).toBe("El único grupo con $50,000 o más tiene el 40% del dinero.");
    expect(HOME_STRINGS.es.bigShare(5, "$50,000", "59")).toBe("Los 5 grupos con $50,000 o más tienen el 59% del dinero.");
  });
  it("counts Confirmed records, with one vs many", () => {
    expect(HOME_STRINGS.en.recordsCount(1)).toBe("1 Confirmed record");
    expect(HOME_STRINGS.en.recordsCount(14)).toBe("14 Confirmed records");
    expect(HOME_STRINGS.es.recordsCount(1)).toBe("1 registro confirmado");
    expect(HOME_STRINGS.es.recordsCount(14)).toBe("14 registros confirmados");
  });
  it("has a plain title for when small groups are not the majority", () => {
    expect(HOME_STRINGS.en.smallTitleEven).toBe("How much each group is owed");
    expect(HOME_STRINGS.es.smallTitleEven).toBe("Cuánto le deben a cada grupo");
  });
});

describe("Spanish quote translation (judges3 #9)", () => {
  it("gives the English quote in Spanish on /es only, with the same numbers", () => {
    expect(HOME_STRINGS.en.quoteTranslation).toBeNull();
    const es = HOME_STRINGS.es.quoteTranslation ?? "";
    expect(es).toMatch(/^Traducción:/);
    expect(STATE_TOTAL_QUOTE.text).toMatch(/\$15 billion/);
    expect(es).toContain("15 mil millones");
    expect(STATE_TOTAL_QUOTE.text).toMatch(/84 million/);
    expect(es).toContain("84 millones");
  });
});

describe("claim-started line (judges3 round 2)", () => {
  it("says how much has no claim yet, in both languages", () => {
    expect(HOME_STRINGS.en.claimStartedLine("$10", "$90")).toBe("$10 of this already has a claim started, says the State's file. $90 has no claim yet.");
    expect(HOME_STRINGS.es.claimStartedLine("$10", "$90")).toContain("$90 todavía no tiene reclamo");
  });
  it("the hero no longer says 'Confirmed matches' twice", () => {
    expect(HOME_STRINGS.en.heroSub.live("Dec 2")).not.toMatch(/confirmed/i);
    expect(HOME_STRINGS.es.heroSub.live("2 dic")).not.toMatch(/confirmad/i);
  });
});
