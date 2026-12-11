// Round-2 wording that depends on a number: one big group vs many, and "Confirmed records".
import { describe, expect, it } from "vitest";
import { HOME_STRINGS } from "@/lib/ui/home-strings";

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
