import { describe, expect, test } from "vitest";
import { ageGroup, filingGroup, incomeModelLevel, nteeLetter, nteeRollup, rulingYear, subsectionGroup } from "../../analysis/lib/codes";

describe("IRS code mapping", () => {
  test("ruling year reads YYYYMM and rejects junk", () => {
    expect(rulingYear("198507")).toBe(1985);
    expect(rulingYear("000000")).toBeNull();
    expect(rulingYear("202512")).toBe(2025);
    expect(rulingYear("")).toBeNull();
    expect(rulingYear(null)).toBeNull();
    expect(rulingYear("2025")).toBeNull();
  });

  test("age groups are decades; an unusable ruling date is counted in the 1950s group", () => {
    expect(ageGroup("194001")).toBe("pre1950");
    expect(ageGroup("199912")).toBe("1990s");
    expect(ageGroup("200001")).toBe("2000s");
    expect(ageGroup("202301")).toBe("2020s");
    expect(ageGroup(null)).toBe("1950s");
  });

  test("income bands 1 and 2 merge, others stay, blank counts as band 0", () => {
    expect(incomeModelLevel("1")).toBe("1-2");
    expect(incomeModelLevel("2")).toBe("1-2");
    expect(incomeModelLevel("9")).toBe("9");
    expect(incomeModelLevel(null)).toBe("0");
  });

  test("NTEE letter and roll-up", () => {
    expect(nteeLetter("E21")).toBe("E");
    expect(nteeRollup("E21")).toBe("E");
    expect(nteeRollup("O50")).toBe("OP");
    expect(nteeRollup("P20")).toBe("OP");
    expect(nteeRollup(null)).toBe("NONE");
    expect(nteeRollup("")).toBe("NONE");
  });

  test("filing and subsection groups", () => {
    expect(filingGroup("02")).toMatch(/990-N/);
    expect(filingGroup("01")).toMatch(/full return/);
    expect(subsectionGroup("03")).toBe("501(c)(3)");
    expect(subsectionGroup("06")).toBe("Other subsections");
  });
});
