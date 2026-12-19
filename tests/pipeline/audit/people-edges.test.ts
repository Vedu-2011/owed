// People-check edge cases (made-up names only).
import { describe, expect, it } from "vitest";
import { auditResults, problemWithName, sampleRows } from "../../../pipeline/audit/people.mjs";

describe("problemWithName edges", () => {
  it("handles empty, missing and non-string input without throwing", () => {
    expect(problemWithName("")).toBeNull();
    expect(problemWithName(null)).toBeNull();
    expect(problemWithName(undefined)).toBeNull();
    expect(problemWithName("   ")).toBeNull();
  });

  it("flags an email or a phone number anywhere in the name before anything else", () => {
    expect(problemWithName("Moon Moth PTA moon@example.org")).toBe("email");
    expect(problemWithName("Moon Moth PTA (555) 010-0199")).toBe("phone");
  });

  it("a strong organization word keeps a name even when it looks like two plain words", () => {
    expect(problemWithName("Moon Foundation")).toBeNull();
  });

  it("a weak word needs three or more words to rescue a name", () => {
    expect(problemWithName("Pat Church")).toBe("person");
    expect(problemWithName("Pat Example Church")).toBeNull();
  });

  it("a single word or five plain words is not read as a person", () => {
    expect(problemWithName("Moonmoth")).toBeNull();
    expect(problemWithName("Pat Quincy Example Lee Smith")).toBeNull();
  });
});

describe("sampleRows", () => {
  it("is repeatable for one seed, differs for another, and never changes the input", () => {
    const rows = Array.from({ length: 50 }, (_, i) => ({ i }));
    const copy = [...rows];
    expect(sampleRows(rows, 10, 3)).toEqual(sampleRows(rows, 10, 3));
    expect(sampleRows(rows, 10, 3)).not.toEqual(sampleRows(rows, 10, 4));
    expect(rows).toEqual(copy);
  });

  it("returns every row when asked for more than exist, and none for size 0", () => {
    expect(sampleRows([1, 2, 3], 10)).toHaveLength(3);
    expect(sampleRows([1, 2, 3], 0)).toEqual([]);
  });
});

describe("auditResults edges", () => {
  const org = { ein: "FIC-1", name: "Moon Moth PTA", altName: null };

  it("counts files that are not objects and orgs with no EIN", () => {
    const r = auditResults([null, "x", { org: { ...org, ein: "" }, properties: [] }]);
    expect(r.failures).toMatchObject({ badFile: 2, missingEin: 1 });
    expect(r.ok).toBe(false);
  });

  it("does not read a 10-digit property id as a phone number", () => {
    const r = auditResults([{ org, properties: [{ id: "1234567890", ownerName: "Moon Moth PTA" }] }]);
    expect(r.ok).toBe(true);
  });

  it("finds a phone number hidden in another property field", () => {
    const r = auditResults([{ org, properties: [{ id: "1", ownerName: "Moon Moth PTA", holder: "call 555-010-0199" }] }]);
    expect(r.failures.phone).toBe(1);
  });

  it("a clean empty list passes with zero rows", () => {
    expect(auditResults([])).toMatchObject({ orgs: 0, rows: 0, sampled: 0, ok: true });
  });
});
