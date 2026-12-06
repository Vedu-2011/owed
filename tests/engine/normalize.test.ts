import { describe, expect, test } from "vitest";
import { normalize, normalizeName, normalizeZip } from "../../engine/normalize";

describe("name cleanup", () => {
  test.each([
    ["assn", "association"], ["assoc", "association"], ["fndn", "foundation"],
    ["ctr", "center"], ["elem", "elementary"], ["pta", "parent teacher association"],
    ["ptsa", "parent teacher student association"], ["pto", "parent teacher organization"],
  ])("expands %s at token boundaries", (short, long) => {
    const name = normalizeName(`Pebble ${short}.`);
    expect(name.comparisonKey).toBe(`pebble ${long}`);
    expect(name.expansions).toEqual([short]);
    expect(normalizeName(`x${short}`).comparisonKey).toBe(`x${short}`);
  });

  test.each([
    ["incorporated", "inc.", "inc"], ["corporation", "corp.", "corp"],
    ["limited", "ltd.", "ltd"], ["company", "co.", "co"],
  ])("normalizes a trailing %s or %s and leaves the source value intact", (full, short, canonical) => {
    for (const ending of [full, short]) {
      const original = `Pebble ${ending}`;
      expect(normalizeName(original)).toMatchObject({
        original,
        key: `pebble ${canonical}`,
        comparisonKey: "pebble",
      });
    }
    expect(normalizeName(`Pebble ${full} Grove`).comparisonKey).toBe(`pebble ${full} grove`);
  });

  test("normalizes Unicode, punctuation and case while preserving token order", () => {
    const original = "  Ｔｈｅ Bérg & \t Finch—Chapter ２０  ";
    expect(normalizeName(original)).toMatchObject({
      original,
      comparisonKey: "berg and finch chapter 20",
      informativeTokens: ["berg", "finch", "20"],
    });
    expect(normalizeName("Finch of the Vale").comparisonKey).toBe("finch of the vale");
  });

  test("leaves meaningful organization words intact", () => {
    expect(normalizeName("Finch School Foundation Church").comparisonKey)
      .toBe("finch school foundation church");
    expect(normalizeName("Finch INC Grove").comparisonKey).toBe("finch inc grove");
  });
});

describe("address cleanup", () => {
  test.each(["00014", " 00014-9023 ", "000149023"])("uses five digits from %s", (original) => {
    expect(normalizeZip(original)).toEqual({ original, key: "00014" });
  });

  test.each([null, "", "00000", "99999", "14", "00014 9023", "00014-902", "00014--9023", "x00014", "00014-90234"])(
    "treats %s as missing",
    (original) => {
      expect(normalizeZip(original)).toEqual({ original, key: null });
    },
  );

  test("keeps raw address values and does not expand city abbreviations", () => {
    expect(normalize({ name: "Pebble", city: " Ctr—Vále ", zip: null })).toMatchObject({
      city: { original: " Ctr—Vále ", key: "ctr vale" },
      street: { original: null, key: null },
    });
  });
});
