import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync, existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { loadCredits } from "@/components/method/credits";
import { METHOD_ES } from "@/components/method/es";
import { MethodPage } from "@/components/method/MethodPage";
import { PipelineDiagram } from "@/components/method/PipelineDiagram";
import { pipelineStrings } from "@/components/method/pipeline-strings";
import { confirmedAddsUp, pairsOneIn, readPipeline, sameBothWays, type PipelineStats } from "@/lib/ui/pipeline";

const root = fileURLToPath(new URL("../..", import.meta.url));
const credits = loadCredits();
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");

// Made-up numbers (not the real run), so the test does not depend on the private data.
const FAKE: PipelineStats = {
  fileDate: "2026-12-02", irsDate: "2026-11-10",
  stateRows: 1_234_567, stateProperties: 1_000_001, groupRows: 76_543, ownerRowsMatched: 70_000, irsGroups: 50_000,
  pairsScored: 3_500_000, pairsIfAll: 3_500_000_000,
  tiers: { confirmed: 321, likely: 54, cantTell: 9_876 },
  heldBack: { groups: 7, confirmed: 9, properties: 11 },
  published: { confirmedProperties: 312, confirmedGroups: 211, groupsWithCash: 205, likelyProperties: 50, groupFiles: 260, placeFiles: 90, megabytes: 0.42, people: 0 },
  runKey: "abc123def456",
  run: { seconds: 299.6, peakMiB: 700 },
  twice: { rows: 10_251, secondRows: 10_251, onlyInFirst: 0, onlyInSecond: 0, seconds: 301.2, peakMiB: 710 },
  tests: { passed: 123, regressionFile: "tests/engine/decide.test.ts", regressionTest: "a campus name in SORT_NAME of a different student group is not a match" },
};

describe("pipeline section on /method", () => {
  const en = text(renderToStaticMarkup(<MethodPage bench={null} credits={credits} pipeline={FAKE} />));
  const es = text(renderToStaticMarkup(<MethodPage t={METHOD_ES} lang="es" bench={null} credits={credits} pipeline={FAKE} />));

  it("shows each number from pipeline.json in English and Spanish", () => {
    for (const [page, oneIn] of [[en, "1 in 1,000"], [es, "1 de cada 1,000"]]) {
      for (const n of ["1,234,567", "70,000", "50,000", "3,500,000", "321", "54", "9,876", "312", "211", "10,251", "123"]) {
        expect(page, n).toContain(n);
      }
      expect(page).toContain(oneIn);
    }
  });

  it("states the four engineer facts with the computed numbers", () => {
    expect(en).toContain("How the pipeline works");
    expect(en).toContain("For engineers");
    expect(en).toContain("All 10,251 output rows came out the same, checked both ways with DuckDB (0 differences)");
    expect(en).toContain("about 5 minutes (300 seconds)");
    expect(en).toContain("less than 1 GB");
    expect(en).toContain("123 automated tests pass");
    expect(en).toContain("3 wrong Confirmed matches became Can't tell");
    expect(es).toContain("Para ingenieros");
    expect(es).toContain("Cómo funciona el proceso");
  });

  it("the rows box shows the rows actually compared, so rows × IRS groups ÷ pairs gives the '1 in N' on the picture", () => {
    const t = pipelineStrings("en", FAKE);
    expect(t.stages.groups.value).toBe("70,000");
    expect(FAKE.pairsIfAll).toBe(FAKE.ownerRowsMatched * FAKE.irsGroups);
    expect(Math.round((70_000 * 50_000) / 3_500_000)).toBe(pairsOneIn(FAKE));
  });

  it("says how Confirmed, held back, published and the home page number connect, only when they add up", () => {
    expect(en).toContain("321 Confirmed records, minus 9 held back for privacy, leaves 312 published, for 211 groups. 205 of those groups are owed cash.");
    expect(es).toContain("321 registros Confirmados, menos 9 retenidos por privacidad, dejan 312 publicados, para 211 grupos. 205 de esos grupos");
    const off = { ...FAKE, heldBack: { ...FAKE.heldBack, confirmed: 8 } };
    expect(confirmedAddsUp(off)).toBe(false);
    expect(pipelineStrings("en", off).reconcile).toBeNull();
  });

  it("names the run fingerprint in the same-answer fact", () => {
    expect(en).toContain("same fingerprint (abc123def456), a SHA-256 of the code and both input files");
    expect(es).toContain("misma huella (abc123def456)");
  });

  it("never claims the same answer twice when the runs differ", () => {
    const differ = { ...FAKE, twice: { ...FAKE.twice, onlyInFirst: 2, onlyInSecond: 2 } };
    expect(sameBothWays(differ)).toBe(false);
    const page = text(renderToStaticMarkup(<MethodPage bench={null} credits={credits} pipeline={differ} />));
    expect(page).not.toContain("came out the same");
    expect(page).toContain("4 different rows");
  });

  it("without pipeline.json shows the steps but no numbers and no engineer facts", () => {
    const html = renderToStaticMarkup(<MethodPage bench={null} credits={credits} />);
    const start = html.indexOf(">", html.indexOf('id="pipeline"')) + 1;
    const section = text(html.slice(start, html.indexOf("<section", start)));
    expect(section).toContain("Blocking:");
    expect(section).not.toMatch(/\d/);
    expect(section).not.toContain("For engineers");
  });

  it("draws both layouts with every step and no hairline borders", () => {
    const t = pipelineStrings("en", FAKE);
    for (const layout of ["wide", "tall"] as const) {
      const svg = renderToStaticMarkup(<PipelineDiagram t={t} layout={layout} />);
      for (const word of ["State file", "Pairs scored", "Rules decide", "Confirmed", "Likely", "Can&#x27;t tell", "Privacy check", "Published files"]) {
        expect(svg, `${layout}: ${word}`).toContain(word);
      }
      expect(svg).not.toMatch(/<rect[^>]*stroke/);
    }
    expect(pairsOneIn(FAKE)).toBe(1000);
  });

  it("keeps every line short enough for its box (the picture does not wrap text)", () => {
    const big = { ...FAKE, stateRows: 9_999_999, pairsScored: 99_999_999, tiers: { confirmed: 9_999, likely: 999, cantTell: 999_999 } };
    for (const lang of ["en", "es"] as const) {
      const t = pipelineStrings(lang, big);
      for (const [key, s] of Object.entries(t.stages)) {
        if (key !== "irs") for (const l of s.label) expect(l.length, `${lang} ${key} label "${l}"`).toBeLessThanOrEqual(22);
        for (const l of s.detail) expect(l.length, `${lang} ${key} detail "${l}"`).toBeLessThanOrEqual(29);
        expect((s.value ?? "").length, `${lang} ${key} value`).toBeLessThanOrEqual(12);
      }
      for (const l of t.strip) expect(l.length, `${lang} strip "${l}"`).toBeLessThanOrEqual(31);
    }
  });

  it("English and Spanish have the same steps, lines and facts", () => {
    const shape = (lang: "en" | "es") => {
      const t = pipelineStrings(lang, FAKE);
      return Object.fromEntries(Object.entries(t.stages).map(([k, s]) => [k, [s.label.length, s.value !== null, s.detail.length]]));
    };
    expect(shape("es")).toEqual(shape("en"));
    expect(pipelineStrings("es", FAKE).facts).toHaveLength(pipelineStrings("en", FAKE).facts.length);
  });

  it("the regression test named on the page exists", () => {
    expect(readFileSync(path.join(root, FAKE.tests.regressionFile), "utf8")).toContain(FAKE.tests.regressionTest);
  });
});

const LIVE = path.join(root, "public-data", "live");
describe.skipIf(!existsSync(path.join(LIVE, "pipeline.json")))("public-data/live/pipeline.json", () => {
  it("parses and agrees with stats.json and index.json", () => {
    const p = readPipeline(LIVE);
    expect(p).not.toBeNull();
    const stats = JSON.parse(readFileSync(path.join(LIVE, "stats.json"), "utf8"));
    const index = JSON.parse(readFileSync(path.join(LIVE, "index.json"), "utf8"));
    expect(p!.pairsScored).toBe(stats.pairsCompared);
    expect(p!.irsGroups).toBe(stats.nonprofitsChecked);
    expect(p!.stateProperties).toBe(stats.propertiesScanned);
    expect(p!.fileDate).toBe(index.fileDate);
    expect(p!.published.confirmedProperties).toBe(index.totals.confirmed.properties);
    expect(p!.published.confirmedGroups).toBe(index.totals.confirmed.orgs);
    expect(p!.tiers.confirmed - p!.published.confirmedProperties).toBeLessThanOrEqual(p!.heldBack.properties);
    expect(confirmedAddsUp(p!)).toBe(true);
    expect(p!.published.groupsWithCash).toBe(index.totals.confirmed.orgsWithCash);
    expect(p!.pairsIfAll).toBe(p!.ownerRowsMatched * p!.irsGroups);
  });
});
