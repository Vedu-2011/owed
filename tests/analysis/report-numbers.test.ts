// Checks every number in the hand-written consolidated report (analysis/REPORT.md) against the study outputs.
// Part A: each finding's estimate, 95% range and n, computed from the JSON, must appear in the report.
// Part B: every number token in the report must come from the JSON (or VALIDATION.md, or a listed derivation,
// or a listed structural number with a reason). A number typed by hand that no file backs fails the test.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const ROOT = join(__dirname, "..", "..");
const read = (p: string): string => readFileSync(join(ROOT, p), "utf8");
const json = (p: string): any => JSON.parse(read(p)); // eslint-disable-line @typescript-eslint/no-explicit-any

const REPORT = read("analysis/REPORT.md");
const LB = json("public-data/live/research/left-behind.json");
const HO = json("public-data/live/research/holders.json");
const CO = json("analysis/county/county-rates.json");
const RV = json("analysis/recall-variant/results.json");
const VALIDATION = read("docs/VALIDATION.md");

// ---- formatters (same rules as the report generators) ----
const int = (x: number): string => Math.round(x).toLocaleString("en-US");
const pct = (x: number, d = 2): string => `${(x * 100).toFixed(d)}%`;
const orText = (x: number): string => (x >= 10 ? x.toFixed(0) : x >= 2 ? x.toFixed(1) : x.toFixed(2));
const usd2 = (x: number): string =>
  `$${x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const usd = (x: number): string => `$${Math.round(x).toLocaleString("en-US")}`;
const range = (lo: string, hi: string): string => `${lo} to ${hi}`;

// ---- lookups ----
type Cell = { id: string; orgs: number; confirmed: number; rate: number; rateLo: number; rateHi: number; topOrgShare: number | null; suppressed: boolean };
const cell = (src: { partitions: Array<{ id: string; cells: Cell[] }> }, part: string, id: string): Cell => {
  const p = src.partitions.find((x) => x.id === part);
  const c = p?.cells.find((x) => x.id === id);
  if (!c) throw new Error(`missing cell ${part}/${id}`);
  return c;
};
type Term = { name: string; oddsRatio: number; oddsLo: number; oddsHi: number };
const term = (model: string, name: string): Term => {
  const m = LB.models.find((x: { id: string }) => x.id === model);
  const t = m?.terms.find((x: Term) => x.name === name);
  if (!t) throw new Error(`missing term ${model}/${name}`);
  return t;
};
const orRange = (t: Term): string => `${orText(t.oddsRatio)} (${range(orText(t.oddsLo), orText(t.oddsHi))})`;
const shareRange = (c: Cell): string => `${pct(c.rate)} (${range(pct(c.rateLo), pct(c.rateHi))})`;
const rv = (k: string): any => RV.variants[k]; // eslint-disable-line @typescript-eslint/no-explicit-any

function findingText(n: number): string {
  const start = REPORT.indexOf(`### Finding ${n}.`);
  if (start < 0) throw new Error(`Finding ${n} heading missing`);
  // a finding ends at the next heading of any level (finding 9 is followed by "## 2. Data")
  const rest = REPORT.slice(start + 5);
  const next = rest.search(/\n#{2,3} /);
  return REPORT.slice(start, next < 0 ? undefined : start + 5 + next);
}

// ---- Part A: targeted, per finding ----
const H = LB.headline;
const top = cell(LB, "size-income", "9");
const band0 = cell(LB, "size-income", "0");
const pre1950 = cell(LB, "age", "pre1950");
const new2020 = cell(LB, "age", "2020s");
const health = cell(LB, "field", "E");
const shared = LB.detection.sharedName.partition.cells.find((c: Cell) => c.id === "shared");
const unique = LB.detection.sharedName.partition.cells.find((c: Cell) => c.id === "unique");
const moved = LB.detection.moved.partition.cells.find((c: Cell) => c.id === "changed");
const upper = LB.sensitivity.find((s: { id: string }) => s.id === "upper-bound");
const metro = cell(CO, "area", "metro");
const nonmetro = cell(CO, "area", "nonmetro");
const sf = cell(CO, "county", "SAN FRANCISCO");
const orange = cell(CO, "county", "ORANGE");
const conc = HO.concentration;
const wl = HO.withoutLargestProperty;
const elev = HO.topHolders[0];
const widest = [...HO.topHolders].sort((a: { orgs: number }, b: { orgs: number }) => b.orgs - a.orgs)[0];
const V1 = rv("V1_same_city_zip_differs");
const V2 = rv("V2_more_short_forms");
const V3 = rv("V3_sort_name");
const comb = RV.combined;
const p1 = (x: number): string => pct(x, 1);

const EXPECTED: Record<number, string[]> = {
  1: [int(H.confirmedOrgs), int(H.orgs), pct(H.rate), usd2(H.confirmedDollars), int(HO.totals.properties),
    range(pct(H.rateLo), pct(H.rateHi)), `1 in ${Math.round(1 / H.rate)}`],
  2: [pct(top.rate), pct(band0.rate), range(pct(top.rateLo), pct(top.rateHi)), range(pct(band0.rateLo), pct(band0.rateHi)),
    int(top.orgs), `(${top.confirmed} with`, int(band0.orgs), `(${band0.confirmed})`,
    `about ${Math.round(top.rate / H.rate)} times`, `about ${Math.round(top.rate / band0.rate)} times`,
    `${orText(term("primary", "income:9").oddsRatio)} times`, range(orText(term("primary", "income:9").oddsLo), orText(term("primary", "income:9").oddsHi)),
    orRange(term("assets", "assets:9"))],
  3: [pct(pre1950.rate), pct(new2020.rate), range(pct(pre1950.rateLo), pct(pre1950.rateHi)), range(pct(new2020.rateLo), pct(new2020.rateHi)),
    int(pre1950.orgs), `(${pre1950.confirmed} with`, int(new2020.orgs), `(${new2020.confirmed})`,
    orText(term("primary", "age:pre1950").oddsRatio), range(orText(term("primary", "age:pre1950").oddsLo), orText(term("primary", "age:pre1950").oddsHi)),
    orText(term("primary", "age:2020s").oddsRatio), range(orText(term("primary", "age:2020s").oddsLo), orText(term("primary", "age:2020s").oddsHi)),
    orText(term("primary", "age:2010s").oddsRatio), range(orText(term("primary", "age:2010s").oddsLo), orText(term("primary", "age:2010s").oddsHi))],
  4: [pct(health.rate), range(pct(health.rateLo), pct(health.rateHi)), int(health.orgs), `(${health.confirmed} with`,
    `${orText(term("primary", "field:E").oddsRatio)} times`, range(orText(term("primary", "field:E").oddsLo), orText(term("primary", "field:E").oddsHi)),
    pct(health.topOrgShare ?? NaN, 0)],
  5: [p1(conc.cash.top1Share), p1(conc.cash.top10Share), conc.cash.hhi.toFixed(3), `${conc.cash.equivalentHolders.toFixed(1)} equal`,
    range(p1(conc.cash.top1Range.lo), p1(conc.cash.top1Range.hi)), range(p1(conc.cash.top10Range.lo), p1(conc.cash.top10Range.hi)),
    range(conc.cash.hhiRange.lo.toFixed(3), conc.cash.hhiRange.hi.toFixed(3)),
    `${pct(elev.largestPropertyShare, 0)} of that`, usd(wl.removed.cash), p1(wl.removed.shareOfAllCash),
    p1(wl.concentration.top1Share), p1(wl.concentration.top10Share),
    range(p1(wl.concentration.top1Range.lo), p1(wl.concentration.top1Range.hi)), range(p1(wl.concentration.top10Range.lo), p1(wl.concentration.top10Range.hi)),
    `${HO.totals.holders} holder names`, `${HO.totals.holdersPerCompanyName} when`,
    `${widest.orgs} of ${HO.totals.orgs}`, p1(widest.orgs / HO.totals.orgs), p1(conc.orgLinks.top10Share),
    range(p1(conc.orgLinks.top10Range.lo), p1(conc.orgLinks.top10Range.hi))],
  6: [`${V1.bothSame} of 50`, int(V1.population.properties), usd2(V1.population.cash), `${V2.bothSame} of 50`, pct(V2.precision, 0),
    usd2(V2.extraDollarsDollarWeighted), usd2(comb.v1v2.point), p1(comb.v1v2.shareOfHeadline), `${V3.bothSame} of 50`, pct(V3.precision, 0),
    usd2(V3.extraDollarsDollarWeighted),
    range(p1(V1.precisionRange.low), "100%"), range(p1(V2.precisionRange.low), p1(V2.precisionRange.high)),
    range(p1(V3.precisionRange.low), p1(V3.precisionRange.high)),
    range(usd2(comb.v1v2.low), usd2(comb.v1v2.high)), range(p1(comb.v1v2.shareLow), p1(comb.v1v2.shareHigh)),
    `${RV.reviewers.pairs} pairs`, `${RV.reviewers.agreement} of ${RV.reviewers.pairs}`,
    `${int(V2.population.properties)} (V2)`, `${int(V3.population.properties)} (V3)`,
    `about ${pct(V1.population.largestPropertyShare, 0)} of V1`, `about ${usd(RV.stress.v1v2WithoutLargestRounded)}`,
    `about ${pct(RV.stress.v1v2WithoutLargestShare, 0)} of the headline`, usd2(RV.overlaps[0].cash),
    `about ${V1.extraProperties + V2.extraProperties + V3.extraProperties} (at most about ${V1.extraPropertiesRange.high + V2.extraPropertiesRange.high + V3.extraPropertiesRange.high})`],
  7: [pct(shared.rate), pct(unique.rate), range(pct(shared.rateLo), pct(shared.rateHi)), range(pct(unique.rateLo), pct(unique.rateHi)),
    LB.detection.sharedName.rateRatio.rr.toFixed(2),
    range(LB.detection.sharedName.rateRatio.lo.toFixed(2), LB.detection.sharedName.rateRatio.hi.toFixed(2)),
    orText(term("shared-name", "dup:yes").oddsRatio), range(orText(term("shared-name", "dup:yes").oddsLo), orText(term("shared-name", "dup:yes").oddsHi)),
    int(shared.orgs), `(${shared.confirmed} with`, p1(LB.detection.sharedName.shareOfAllOrgs), int(unique.orgs), `(${unique.confirmed})`,
    orText(term("moved", "moved:yes").oddsRatio), range(orText(term("moved", "moved:yes").oddsLo), orText(term("moved", "moved:yes").oddsHi)),
    `${int(moved.orgs)} organizations changed`, `${upper.hits} organizations`, pct(upper.rate), range(pct(upper.rateLo), pct(upper.rateHi))],
  8: [pct(nonmetro.rate), pct(metro.rate), range(pct(nonmetro.rateLo), pct(nonmetro.rateHi)), range(pct(metro.rateLo), pct(metro.rateHi)),
    CO.compare.nonmetroVsMetroRateRatio.rr.toFixed(2),
    range(CO.compare.nonmetroVsMetroRateRatio.lo.toFixed(2), CO.compare.nonmetroVsMetroRateRatio.hi.toFixed(2)),
    p1(CO.compare.shareIncome5mPlus.metro), p1(CO.compare.shareIncome5mPlus.nonmetro),
    `${CO.compare.sizeAdjusted.nonmetro.observed} against ${CO.compare.sizeAdjusted.nonmetro.expected.toFixed(1)} expected`,
    `observed / expected ${CO.compare.sizeAdjusted.nonmetro.ratio.toFixed(2)}`,
    `${CO.compare.sizeAdjusted.metro.observed} against ${CO.compare.sizeAdjusted.metro.expected.toFixed(1)} expected`,
    `(${CO.compare.sizeAdjusted.metro.ratio.toFixed(2)})`,
    range(CO.compare.sizeAdjusted.nonmetro.lo.toFixed(2), CO.compare.sizeAdjusted.nonmetro.hi.toFixed(2)),
    range(CO.compare.sizeAdjusted.metro.lo.toFixed(2), CO.compare.sizeAdjusted.metro.hi.toFixed(2)),
    int(nonmetro.orgs), `(${nonmetro.confirmed} with`, int(metro.orgs), `(${metro.confirmed})`,
    int(cell(CO, "area", "unknown").orgs), `(${cell(CO, "area", "unknown").confirmed})`],
  9: [pct(sf.rate), pct(orange.rate), range(pct(sf.rateLo), pct(sf.rateHi)), range(pct(orange.rateLo), pct(orange.rateHi)),
    int(sf.orgs), `(${sf.confirmed} with`, int(orange.orgs), `(${orange.confirmed})`,
    `${CO.partitions.find((p: { id: string }) => p.id === "county").cells.filter((c: Cell) => c.suppressed).length} of the ${CO.partitions.find((p: { id: string }) => p.id === "county").cells.length} county rows`,
    `${CO.partitions.find((p: { id: string }) => p.id === "county").cells.filter((c: Cell) => c.confirmed === 0).length} have none`],
};

describe("consolidated report: each finding carries estimate, 95% range, n, meaning, caveat", () => {
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    test(`finding ${n} has all five parts`, () => {
      const t = findingText(n);
      for (const label of ["**Estimate:**", "**95% range:**", "**n:**", "**Plain meaning:**", "**Caveat:**"]) {
        expect(t, `finding ${n} lacks ${label}`).toContain(label);
      }
    });
    test(`finding ${n} numbers match the JSON`, () => {
      const t = findingText(n);
      const missing = EXPECTED[n].filter((s) => !t.includes(s));
      expect(missing, `finding ${n} lacks: ${missing.join(" | ")}`).toEqual([]);
    });
  }

  test("San Francisco and Orange are the highest and lowest share among counties with 20+ Confirmed", () => {
    const big = CO.partitions.find((p: { id: string }) => p.id === "county").cells.filter((c: Cell) => !c.suppressed && c.confirmed >= 20);
    const sorted = [...big].sort((a: Cell, b: Cell) => b.rate - a.rate);
    expect(sorted[0].id).toBe("SAN FRANCISCO");
    expect(sorted[sorted.length - 1].id).toBe("ORANGE");
  });

  test("health care has the highest share of the 14 field groups", () => {
    const f = LB.partitions.find((p: { id: string }) => p.id === "field").cells as Cell[];
    expect(f.length).toBe(14);
    expect([...f].sort((a, b) => b.rate - a.rate)[0].id).toBe("E");
  });

  test("the report has one methods, one limits and five joint studies", () => {
    expect(REPORT.match(/^## 3\. Methods$/gm)?.length).toBe(1);
    expect(REPORT.match(/^## 4\. Limits$/gm)?.length).toBe(1);
    const studies = REPORT.slice(REPORT.indexOf("## 5. Studies we could do together"), REPORT.indexOf("## 6."));
    const items = studies.match(/^\*\*[A-E]\. /gm) ?? [];
    expect(items.length).toBe(5);
    expect(studies.match(/\*Data needed:\*/g)?.length).toBe(5);
  });

  test("carries both disclaimers", () => {
    expect(REPORT).toContain("Owed is not the State");
    expect(REPORT).toContain("For learning and checking only");
  });
});

// ---- Part B: sweep every number token ----
function leaves(x: unknown, out: number[] = [], strs: string[] = []): { nums: number[]; strs: string[] } {
  if (typeof x === "number" && Number.isFinite(x)) out.push(x);
  else if (typeof x === "string") strs.push(x);
  else if (Array.isArray(x)) x.forEach((v) => leaves(v, out, strs));
  else if (x && typeof x === "object") Object.values(x).forEach((v) => leaves(v, out, strs));
  return { nums: out, strs };
}

function formsOf(x: number): string[] {
  const f = new Set<string>();
  for (let d = 0; d <= 3; d++) {
    f.add(x.toFixed(d));
    f.add(x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }));
  }
  f.add(orText(x));
  f.add(usd(x));
  f.add(usd2(x));
  if (Math.abs(x) <= 1) for (let d = 0; d <= 2; d++) f.add(pct(x, d));
  if (Math.abs(x) >= 1000) f.add(usd(Math.round(x / 1000) * 1000));
  return [...f];
}

// A number token: optional $, digits with commas, optional decimals, optional %. Not part of a word, code or date.
const TOKEN = /(?<![\w.$-])\$?\d[\d,]*(?:\.\d+)?%?(?![\w-])/g;
const tokensOf = (s: string): string[] =>
  (s.match(TOKEN) ?? []).map((t) => t.replace(/,$/, "").replace(/\.$/, ""));

// Numbers from the State-recall validation (docs/VALIDATION.md). Each must appear in that file.
const VALIDATION_NUMBERS = ["287", "3.5%", "23.5%", "3,951", "2,581", "22,360"];

// Numbers derived from the JSON by simple arithmetic, with the derivation.
const DERIVED: Record<string, number> = {
  // 1 in N, N = 1 / statewide share
  [String(Math.round(1 / H.rate))]: Math.round(1 / H.rate),
  // top-band share over the statewide share, and over band 0
  [String(Math.round(top.rate / H.rate))]: Math.round(top.rate / H.rate),
  [String(Math.round(top.rate / band0.rate))]: Math.round(top.rate / band0.rate),
  // band 0 as a share of all organizations
  [pct(band0.orgs / H.orgs, 0)]: band0.orgs / H.orgs,
  // widest holder's organizations over all organizations
  [p1(widest.orgs / HO.totals.orgs)]: widest.orgs / HO.totals.orgs,
  // properties the three rules reach (before overlaps), and shared properties across rules
  [String(V1.extraProperties + V2.extraProperties + V3.extraProperties)]: 0,
  [String(V1.extraPropertiesRange.high + V2.extraPropertiesRange.high + V3.extraPropertiesRange.high)]: 0,
  [String(RV.overlaps.reduce((s: number, o: { properties: number }) => s + o.properties, 0))]: 0,
  // sampled pairs across the three rules (3 × 50), and control pairs (6 + 6)
  [String(V1.sampled + V2.sampled + V3.sampled)]: 0,
  [String(RV.reviewers.confirmedControls.pairs + RV.reviewers.unrelatedControls.pairs)]: 0,
  // rule properties with no amount
  [String(V1.sampledMissingAmount + V2.sampledMissingAmount + V3.sampledMissingAmount)]: 0,
  // the "21 nonmetro of 58 counties" count from the county file's rural list
  [String(CO.rural.counties.filter((c: { area: string }) => c.area === "nonmetro").length)]: 0,
  [String(CO.rural.counties.length)]: 0,
};

// Structural numbers that are not results. Each has a reason.
const ALLOW: Record<string, string> = {
  "$500": "the State file's '$500 and up' threshold",
  "$300,000": "'over $300,000' stated in recall-variant/REPORT.md without the exact amount (privacy)",
  "17%": "VALIDATION.md recall 16.8%, said as 'about 17%'",
  "1950": "age group boundary (before 1950)",
  "2020": "age group boundary (2020 to 2026)",
  "2026": "years in dates and age groups",
  "2023": "USDA Rural-Urban Continuum Codes 2023 edition",
  "990": "IRS Form 990 name",
  "501": "IRS section 501(c)(3)",
  "2,000": "bootstrap resamples",
  "5,000": "bootstrap resamples",
  "20261218": "seed",
  "20261219": "seed",
  "20261280": "seed range start",
  "20261283": "seed",
  "20261284": "seed range end",
  "50": "50 sampled pairs per rule, and '$50 million' band label",
  "20": "'at least 20 Confirmed' display rule, and 'fewer than 20' dagger rule",
  "30": "'about 30 model terms per model'",
  "90": "90 days in the proposed study D",
  "100%": "precision upper bound / V1 precision",
  "1": "small structural counts (1 in N, odds ratio of 1, 'one')",
};
for (let i = 0; i <= 14; i++) ALLOW[String(i)] ??= "small structural count (finding, section, table or group numbers, codes 1 to 9)";

describe("consolidated report: every number is backed", () => {
  const backed = new Set<string>();
  const strings: string[] = [];
  for (const src of [LB, HO, CO, RV]) {
    const { nums, strs } = leaves(src);
    for (const n of nums) for (const f of formsOf(n)) backed.add(f);
    strings.push(...strs);
  }
  // numbers inside JSON labels ("$50 million or more", "codes 1 to 3", ...)
  for (const s of strings) for (const t of tokensOf(s)) backed.add(t);

  test("VALIDATION.md numbers really are in VALIDATION.md", () => {
    for (const v of VALIDATION_NUMBERS) expect(VALIDATION, v).toContain(v);
    expect(VALIDATION).toMatch(/16\.8%/);
  });

  test("no unbacked number token in REPORT.md", () => {
    const body = REPORT.replace(/`[^`]*`/g, " ") // code spans (commands, run ids)
      .replace(/\(https?:[^)]*\)/g, " ") // link targets
      .replace(/\b\d{4}-\d{2}-\d{2}\b/g, " "); // ISO dates
    const unbacked = new Set<string>();
    for (const t of tokensOf(body)) {
      const bare = t.replace(/^\$/, "").replace(/%$/, "");
      const ok =
        backed.has(t) ||
        t in DERIVED ||
        t in ALLOW ||
        VALIDATION_NUMBERS.includes(t) ||
        // a round year between 1950 and 2026 (decade words like "1990s" never reach here: the trailing "s" blocks the token)
        (/^\d{4}$/.test(bare) && Number(bare) >= 1950 && Number(bare) <= 2026 && Number(bare) % 10 === 0);
      if (!ok) unbacked.add(t);
    }
    expect([...unbacked], `numbers with no source: ${[...unbacked].join(", ")}`).toEqual([]);
  });
});
