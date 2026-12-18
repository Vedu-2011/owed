// Checks docs/gf/PAPER.md: filled from the data files, every dollar traced, ranges beside accuracy, honest gaps, no contact details.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildPaper, buildPaperValues } from "../../docs/gf/paper";

const read = (p: string) => readFileSync(path.join(process.cwd(), p), "utf8");

describe("docs/gf/PAPER.md", () => {
  const built = buildPaper();
  it("is exactly what the fill script makes (re-run: node docs/gf/paper.ts)", () => {
    expect(read("docs/gf/PAPER.md")).toBe(built);
  });
  it("has no placeholder left", () => {
    expect(built).not.toMatch(/\{\{|\}\}|undefined|NaN|\$\$|%%/);
  });
  it("headline equals the live index to the cent", () => {
    const idx = JSON.parse(read("public-data/live/index.json"));
    expect(built).toContain(`$${Number(idx.totals.confirmed.cents).toLocaleString("en-US", { minimumFractionDigits: 2 })}`);
  });
  it("every dollar figure is computed by the script or quoted from a cited source", () => {
    const vals = buildPaperValues();
    const known = new Set([
      ...(Object.values(vals).join(" ").match(/\$[\d,]+(?:\.\d+)?/g) ?? []),
      `$${vals["totals.confirmed.cents"]}`,
      "$15", // the Controller's "$15 billion" in the cited Patch headline
      "$0", // paid claims count as $0
      "$2,000", // size cut-offs that match the bySize bucket edges
      "$10,000",
    ]);
    const stray = (built.match(/\$[\d,]+(?:\.\d+)?/g) ?? []).filter((d) => !known.has(d));
    expect(stray).toEqual([]);
  });
  it("says AI reviewers are not a person and gives a range", () => {
    expect(built).toMatch(/AI, \*\*not a person\*\*/);
    expect(built).toMatch(/95% range \d+\.\d%–\d+\.\d%/);
  });
  it("says recall is not measured, calls the fee number a ceiling, quotes the 10% rule", () => {
    expect(built).toContain("Recall is not measured");
    expect(built).toMatch(/up to \$[\d,.]+\*\*\. That number is a ceiling/);
    expect(built).toContain("10 percent");
  });
  it("names the author's school, has 3 to 5 proposed studies, never claims 'first'", () => {
    expect(built).toContain("Irvington High School");
    const studies = (built.split("## 8.")[1].split("## 9.")[0].match(/^\d\. \*\*/gm) ?? []).length;
    expect(studies).toBeGreaterThanOrEqual(3);
    expect(studies).toBeLessThanOrEqual(5);
    expect(built).not.toMatch(/the first (tool|app|checker)/i);
  });
  it("has no email address or phone number", () => {
    expect(built).not.toMatch(/\S+@\S+\.\S+|\b\d{3}[-. ]\d{3}[-. ]\d{4}\b/);
  });
  it("leaves no TODO or TBD; missing inputs are marked [GAP: ...]", () => {
    expect(built).not.toMatch(/TODO|TBD/);
  });
});
