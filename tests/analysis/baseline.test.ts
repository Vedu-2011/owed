import { describe, expect, test } from "vitest";
import { MISS_REASONS, missReason, plainKey, plainSearch } from "../../analysis/baseline/normalize";

describe("plainKey: the plain search a treasurer would type", () => {
  test("uppercases and strips punctuation, nothing else", () => {
    expect(plainKey("St. Mary's Church, Inc.")).toBe("ST MARYS CHURCH INC");
  });
  test("keeps INC and THE (a plain search does not drop them)", () => {
    expect(plainKey("The Friends of the Library Inc")).toBe("THE FRIENDS OF THE LIBRARY INC");
  });
  test("drops the & sign without writing AND", () => {
    expect(plainKey("Boys & Girls Club")).toBe("BOYS GIRLS CLUB");
  });
  test("tabs and repeated spaces become one space; ends are trimmed", () => {
    expect(plainKey("  FOOD\tBANK   OF  MARIN ")).toBe("FOOD BANK OF MARIN");
  });
  test("a hyphen is punctuation and is removed, joining the words", () => {
    expect(plainKey("PARENT-TEACHER CLUB")).toBe("PARENTTEACHER CLUB");
  });
  test("null and empty give an empty key", () => {
    expect(plainKey(null)).toBe("");
    expect(plainKey("  ..  ")).toBe("");
  });
});

describe("plainSearch: exact key equality, city ignored", () => {
  test("finds the same name typed differently in case and punctuation", () => {
    expect(plainSearch("nosa, inc.", "NOSA INC")).toBe(true);
  });
  test("misses when one side has INC and the other does not", () => {
    expect(plainSearch("NOSA", "NOSA INC")).toBe(false);
  });
  test("an empty name never matches", () => {
    expect(plainSearch("", "")).toBe(false);
  });
});

describe("missReason: why the plain search missed a pair Owed confirmed", () => {
  const irs = (name: string, altName: string | null = null) => ({ name, altName });
  test("the State uses the IRS other name (sort name / DBA)", () => {
    expect(missReason("HOPE CLINIC", irs("COMMUNITY HEALTH PARTNERS INC", "HOPE CLINIC"))).toBe("other_name");
  });
  test("only spacing or the & sign differs", () => {
    expect(missReason("BOYS AND GIRLS CLUB", irs("BOYS & GIRLS CLUB"))).toBe("spacing_or_and_sign");
    expect(missReason("P T A LINCOLN", irs("PTA LINCOLN"))).toBe("spacing_or_and_sign");
  });
  test("only THE or a legal ending like INC differs", () => {
    expect(missReason("NOSA", irs("NOSA INC"))).toBe("the_or_legal_ending");
    expect(missReason("THE ARC OF FRESNO", irs("ARC OF FRESNO"))).toBe("the_or_legal_ending");
    expect(missReason("HELPING HANDS CORPORATION", irs("HELPING HANDS INC"))).toBe("the_or_legal_ending");
  });
  test("a short form Owed expands (ASSN, FNDN, CTR, PTA, ...)", () => {
    expect(missReason("LINCOLN PARENT TEACHER ASSOCIATION", irs("LINCOLN PTA"))).toBe("short_form");
    expect(missReason("SEQUOIA HOSPITAL FNDN", irs("SEQUOIA HOSPITAL FOUNDATION"))).toBe("short_form");
  });
  test("a small spelling difference", () => {
    expect(missReason("SANTA CRUZ MUSEUM OF NATURAL HISTROY", irs("SANTA CRUZ MUSEUM OF NATURAL HISTORY"))).toBe("spelling");
  });
  test("anything else", () => {
    expect(missReason("RED CROSS", irs("TOTALLY DIFFERENT GROUP"))).toBe("other");
  });
  test("a name the plain search would find is not a miss", () => {
    expect(() => missReason("NOSA INC", irs("Nosa, Inc."))).toThrow();
  });
  test("every reason has a plain-words label", () => {
    for (const r of ["other_name", "spacing_or_and_sign", "the_or_legal_ending", "short_form", "spelling", "other"] as const) {
      expect(MISS_REASONS[r].length).toBeGreaterThan(5);
    }
  });
});

describe("missReason: DBA inside the State name", () => {
  test("one half of a DBA name is the IRS name", () => {
    expect(missReason("GREEN VALLEY ARTS COUNCIL DBA VALLEY ARTS", { name: "GREEN VALLEY ARTS COUNCIL", altName: null })).toBe("dba_in_state_name");
  });
});
