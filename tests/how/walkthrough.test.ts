import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { decide } from "@/components/how/engine-adapter";
import { HOW_EXAMPLES } from "@/components/how/examples";
import { type HowRecord, walkThrough } from "@/components/how/walkthrough";

// Five fixtures from docs/MATCHING-SPEC.md §7 (all invented names). `engine` = what the engine lane's matcher
// returns today (its tests list #12 as a known disagreement with the spec: score 74.7 < 80 → Can't tell).
const FIXTURES: ReadonlyArray<{ row: number; left: HowRecord; right: HowRecord; engine: string; nameScore?: number }> = [
  {
    row: 1,
    left: { name: "The Moon Moth Parent Teacher Association", city: "Juniper Hollow", zip: "00001" },
    right: { name: "Moon Moth PTA", city: "Juniper Hollow", zip: "00001" },
    engine: "confirmed",
    nameScore: 100,
  },
  {
    row: 6,
    left: { name: "Blue Acorn Assn.", city: "Fernbell", zip: "00006" },
    right: { name: "Blue Acorn Association", city: "Fernbell", zip: "00006" },
    engine: "confirmed",
    nameScore: 100,
  },
  {
    row: 12,
    left: { name: "Thimble Fox Childrens Workshop", city: "Acorn Reach", zip: "00012" },
    right: { name: "Thimble Fox Childrens Workshp", city: "Acorn Reach", zip: "00012" },
    engine: "cant_tell",
    nameScore: 74.7,
  },
  {
    row: 21,
    left: { name: "Parent Teacher Association", city: "Juniper Hollow", zip: "00021" },
    right: { name: "Parent Teacher Association", city: "Juniper Hollow", zip: "00022" },
    engine: "cant_tell",
  },
  {
    row: 29,
    left: { name: "Copper Comet Foundation", city: "Larkspur Vale", zip: "00031" },
    right: { name: "Copper Comet Foundation", city: "Larkspur Vale", zip: "00032" },
    engine: "cant_tell",
    nameScore: 100,
  },
];

function engineTier(left: HowRecord, right: HowRecord) {
  return decide(
    { id: "t", ownerName: left.name, ownerCity: left.city || null, ownerZip: left.zip || null, ownerStreet: null },
    [{ ein: "T", name: right.name, altName: null, city: right.city, zip: right.zip, street: "" }],
  ).tier;
}

describe.each(FIXTURES)("spec fixture #$row", ({ left, right, engine, nameScore }) => {
  const shown = walkThrough(left, right);

  it("shows the tier the matcher decided", () => {
    expect(shown.tier).toBe(engineTier(left, right));
    expect(shown.tier).toBe(engine);
  });

  it("shows the matcher's name score", () => {
    if (nameScore !== undefined) expect(shown.nameScore).toBe(nameScore);
  });

  it("the shown math adds up to the shown score", () => {
    const fromParts = shown.exactName
      ? 100
      : Math.round((60 * shown.words.similarity + 40 * shown.letters.similarity) * 10) / 10;
    expect(fromParts).toBe(shown.nameScore);
  });

  it("gives at least one plain reason", () => {
    expect(shown.reasons.length).toBeGreaterThan(0);
    for (const reason of shown.reasons) expect(reason).not.toMatch(/^[a-z_]+$/);
  });
});

describe("steps", () => {
  it("shows each short form it expanded and the legal ending it set aside", () => {
    const shown = walkThrough(
      { name: "The Copper Comet Fndn, Inc.", city: "", zip: "" },
      { name: "Copper Comet Foundation", city: "", zip: "" },
    );
    expect(shown.left.tidied).toBe("copper comet fndn inc");
    expect(shown.left.expansions).toEqual([{ short: "fndn", long: "foundation" }]);
    expect(shown.left.setAside).toBe("inc");
    expect(shown.left.compared).toBe("copper comet foundation");
    expect(shown.exactName).toBe(true);
  });

  it("lists shared and different words, and counts letter changes", () => {
    const shown = walkThrough(
      { name: "Starling Spoon Food Circle", city: "", zip: "" },
      { name: "Starling Spoons Food Circle", city: "", zip: "" },
    );
    expect(shown.words.shared).toEqual(["starling", "food", "circle"]);
    expect(shown.words.onlyLeft).toEqual(["spoon"]);
    expect(shown.words.onlyRight).toEqual(["spoons"]);
    expect(shown.letters.changes).toBe(1);
  });

  it("handles empty boxes without crashing", () => {
    const shown = walkThrough({ name: "", city: "", zip: "" }, { name: "", city: "", zip: "" });
    expect(shown.tier).toBe("cant_tell");
    expect(shown.nameScore).toBe(0);
  });
});

describe("made-up starting examples", () => {
  it.each(HOW_EXAMPLES)("$label example lands on $expected", ({ left, right, expected }) => {
    expect(walkThrough(left, right).tier).toBe(expected);
  });
});

describe("one switch", () => {
  it("nothing but engine-adapter.ts imports the stand-in", () => {
    const dir = path.join(process.cwd(), "components", "how");
    const importers = readdirSync(dir).filter((file) =>
      /from "\.\/spec-standin"/.test(readFileSync(path.join(dir, file), "utf8")),
    );
    expect(importers.filter((file) => file !== "engine-adapter.ts")).toEqual([]);
  });
});

describe("review fixes", () => {
  const box = (name: string, city = "Fernbell", zip = "00006"): HowRecord => ({ name, city, zip });

  it("placeholder ZIP 00000 is not a matching ZIP, so it can't be Confirmed", () => {
    const shown = walkThrough(box("Blue Acorn Association", "Fernbell", "00000"), box("Blue Acorn Association", "Fernbell", "00000"));
    expect(shown.place.sameZip).toBe(false);
    expect(shown.tier).not.toBe("confirmed");
  });

  it("a PTA and a PTSA are different kinds of groups", () => {
    const shown = walkThrough(box("Moon Moth PTA"), box("Moon Moth PTSA"));
    expect(shown.tier).toBe("cant_tell");
    expect(shown.reasons.join(" ")).toMatch(/different kinds of groups/);
  });

  it("the tidy step folds accents the same way the matcher does", () => {
    const shown = walkThrough(box("Café Lantern Society"), box("Cafe Lantern Society"));
    expect(shown.left.tidied).toBe(shown.right.tidied);
    expect(shown.exactName).toBe(true);
  });

  it("the two shown parts add up to the score (within rounding)", () => {
    for (const { left, right } of HOW_EXAMPLES) {
      const shown = walkThrough(left, right);
      if (shown.exactName) continue;
      const words = Math.round(60 * shown.words.similarity * 10) / 10;
      const letters = Math.round(40 * shown.letters.similarity * 10) / 10;
      expect(Math.abs(words + letters - shown.nameScore)).toBeLessThanOrEqual(0.1);
    }
  });

  it("very long pasted names are cut to a safe length", () => {
    const long = "a".repeat(50_000);
    const started = Date.now();
    const shown = walkThrough(box(long), box(`${long}b`));
    expect(Date.now() - started).toBeLessThan(500);
    expect(shown.left.original.length).toBe(120);
  });
});

describe("second review fixes", () => {
  it("a name that is only 'The' tidies to empty in the tidy step too", () => {
    const shown = walkThrough({ name: "The", city: "", zip: "" }, { name: "Blue Acorn", city: "", zip: "" });
    expect(shown.left.tidied).toBe("");
  });

  it("knows a typed ZIP that is not 5 digits from a blank one", () => {
    const shown = walkThrough({ name: "A", city: "", zip: "123" }, { name: "A", city: "", zip: "" });
    expect(shown.place.zips).toEqual(["not_five_digits", "blank"]);
    expect(shown.place.cities).toEqual([false, false]);
  });
});
