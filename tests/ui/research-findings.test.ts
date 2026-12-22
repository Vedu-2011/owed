// The three findings, the chart rows and the cite box come from data files; these tests pin the arithmetic and the words.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LeftBehindZ } from "@/lib/ui/research";
import { findingNumbers, parseCitation, readCitation, sizeBands } from "@/lib/ui/research-findings";
import { LAB_EN, LAB_ES } from "@/lib/ui/research-lab-strings";
import { bibtex, makeFmt } from "@/components/research/ResearchFindings";

const raw = JSON.parse(readFileSync(path.join(process.cwd(), "public-data/live/research/left-behind.json"), "utf8"));
const d = LeftBehindZ.parse(raw);

describe("findingNumbers", () => {
  const n = findingNumbers(d)!;
  it("is built from the live file", () => {
    expect(n).not.toBeNull();
    expect(n.all.confirmed).toBe(d.headline.confirmedOrgs);
  });
  it("size ratios are rate ÷ rate, as REPORT.md says (about 26 and 56)", () => {
    expect(Math.round(n.size.timesAll)).toBe(26);
    expect(Math.round(n.size.timesBottom)).toBe(56);
    expect(n.size.odds.lo).toBeLessThan(n.size.odds.value);
    expect(n.size.odds.hi).toBeGreaterThan(n.size.odds.value);
  });
  it("health care is the highest of the field groups and its dollars are dominated by one organization", () => {
    expect(n.health.isHighest).toBe(true);
    expect(n.health.groups).toBe(14);
    expect(n.health.topOrgShare).toBeGreaterThan(0.5);
  });
  it("detection numbers are present", () => {
    expect(n.detection.upperBoundOrgs).toBeGreaterThan(n.detection.publishedOrgs);
    expect(n.detection.movedOdds).not.toBeNull();
    expect(n.detection.sharedNameOdds!.hi).toBeLessThan(1);
  });
  it("returns null, never a guess, when a needed cell is hidden", () => {
    const hidden = structuredClone(d);
    const cell = hidden.partitions.find((p) => p.id === "field")!.cells.find((c) => c.id === "E")!;
    Object.assign(cell, { suppressed: true, confirmed: null, rate: null, rateLo: null, rateHi: null });
    expect(findingNumbers(hidden)).toBeNull();
  });
});

describe("sizeBands", () => {
  it("lists income bands 0 to 9 in order with ranges around each rate", () => {
    const rows = sizeBands(d);
    expect(rows.map((r) => r.id)).toEqual(["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]);
    for (const r of rows) {
      expect(r.lo).toBeLessThanOrEqual(r.rate);
      expect(r.hi).toBeGreaterThanOrEqual(r.rate);
    }
  });
});

describe("words in both languages", () => {
  const n = findingNumbers(d)!;
  for (const [name, lab, lang] of [["en", LAB_EN, "en"], ["es", LAB_ES, "es"]] as const) {
    it(`${name}: three findings, one sentence, 5 open questions each with data needed`, () => {
      const f = makeFmt(lang);
      const findings = lab.findings(n, f);
      expect(findings).toHaveLength(3);
      for (const x of findings) {
        expect(x.body).not.toMatch(/undefined|NaN|\[object/);
        expect(x.caution.length).toBeGreaterThan(20);
      }
      expect(lab.oneSentence(n, f)).toContain(f.int(n.all.orgs));
      expect(lab.open).toHaveLength(5);
      for (const q of lab.open) expect(q.data.length).toBeGreaterThan(10);
      expect(lab.detection(n, f).length).toBeGreaterThanOrEqual(3);
    });
  }
  it("English finding 1 quotes the file's own numbers", () => {
    const f = makeFmt("en");
    const body = LAB_EN.findings(n, f)[0].body;
    expect(body).toContain("6.07%");
    expect(body).toContain("Raw rates (not adjusted): about 26 times the rate of all");
    expect(LAB_EN.oneSentence(n, f)).toContain("about 26 times as likely");
    expect(body).toContain("Adjusted: with age, field and type held equal, the odds are 21.75 (12.74 to 37.15)");
  });

  it("finding 1's plain line labels raw vs adjusted and says the file starts at about $500", () => {
    const plain = LAB_EN.findings(n, makeFmt("en"))[0].plain;
    expect(plain).toContain("Raw rates: about 26 times the average");
    expect(plain).toContain("odds are 21.75 (12.74 to 37.15) times");
    expect(plain).toContain("about $500 and up");
    expect(LAB_EN.oneSentence(n, makeFmt("en"))).toContain("(raw rates)");
  });
});

describe("CITATION.cff", () => {
  it("the repo file parses and matches what the page prints", () => {
    const c = readCitation()!;
    expect(c.authors).toBe("Mellamputi, V.");
    expect(c.year).toBe(c.released.slice(0, 4));
    expect(LAB_EN.citeApa(c)).toContain(c.url);
    expect(bibtex(c)).toContain("author  = {Mellamputi, Vedhanth}");
  });
  it("returns null when a field is missing", () => {
    expect(parseCitation('title: "x"\n')).toBeNull();
  });
});
