import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { publishedCountNote } from "../../analysis/baseline/report";

const read = (p: string) => readFileSync(p, "utf8");
const results = JSON.parse(read("analysis/baseline/results.json")) as { part1: { properties: number }; publishedProperties: { published: number; withCash: number; withoutCash: number } };
const index = JSON.parse(read("public-data/live/index.json")) as { totals: { confirmed: { properties: number } } };

describe("baseline report: 782 published properties vs 772 with cash", () => {
  test("the published count equals the headline count in index.json", () => {
    expect(results.publishedProperties.published).toBe(index.totals.confirmed.properties);
  });
  test("with-cash plus without-cash adds up to the published count", () => {
    const pp = results.publishedProperties;
    expect(pp.withCash).toBe(results.part1.properties);
    expect(pp.withCash + pp.withoutCash).toBe(pp.published);
  });
  test("REPORT.md carries the sentence that names both counts", () => {
    expect(read("analysis/baseline/REPORT.md")).toContain(publishedCountNote(results.publishedProperties));
  });
  test("the note names both numbers", () => {
    const note = publishedCountNote({ published: 782, withCash: 772, withoutCash: 10 });
    expect(note).toContain("782");
    expect(note).toContain("772");
  });
});
