// County study (gf6, Dec 18, 2026). One command:  npx tsx analysis/county/run.ts
// Reads the IRS California file (county comes from the pipeline's HUD ZIP-to-county step), the published
// Confirmed organizations (public-data/live/orgs) and the USDA ERS Rural-Urban Continuum Codes 2023 CSV, then writes
//   analysis/county/county-rates.json   (aggregates only; Confirmed counts of 1 to 4 hidden)
//   analysis/county/REPORT.md           (generated from the numbers; do not edit by hand)
// Paths can be set with IRS_PARQUET and RUCC_CSV. Fixed seed, no clock, no network.

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BAND_CODES, BAND_LABELS } from "../lib/codes";
import { readPublishedConfirmed, sha256File, type OrgRow } from "../lib/load";
import { cents, mulberry32, rateRatio } from "../lib/stats";
import { BOOTSTRAP_RESAMPLES, SUPPRESS_BELOW, buildPartition, type Partition, type Spec } from "../lib/tables";
import { areaOf, assertNoDifferencing, observedOverExpected, parseRucc, UNKNOWN_COUNTY, type Area } from "./lib";
import { renderCountyReport, type CountyOut } from "./report";

export const SEED = 20261218;
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const dataDir = `${process.env.HOME}/Hackathons/_data/owed/gf`;
const irsParquet = process.env.IRS_PARQUET ?? join(dataDir, "gf2/run-dec16/parquet/irs_ca_orgs.parquet");
const ruccCsv = process.env.RUCC_CSV ?? join(dataDir, "gf6/county/rucc2023.csv");

type Base = { ein: string; county: string | null; income: string | null };

function readIrs(path: string): Base[] {
  const env = { ...process.env };
  delete env.AI_AGENT;
  delete env.CLAUDECODE;
  const sql = `select ein, county, INCOME_CD income from '${path.replace(/'/g, "''")}' order by ein`;
  const out = execFileSync("duckdb", ["-json", "-c", sql], { encoding: "utf8", maxBuffer: 1 << 30, env }).trim();
  return out ? (JSON.parse(out) as Base[]) : [];
}

const band = (code: string | null) => ((code ?? "").trim() in BAND_LABELS ? (code ?? "").trim() : "0");

function main() {
  const stats = JSON.parse(readFileSync(join(root, "public-data/live/stats.json"), "utf8")) as { fileDate: string; irsDate: string };
  const rucc = parseRucc(readFileSync(ruccCsv, "utf8"), "CA");
  if (rucc.length !== 58) throw new Error(`expected 58 California counties in the RUCC file, got ${rucc.length}`);
  const ruccBy = new Map(rucc.map((r) => [r.county, r]));
  const confirmed = readPublishedConfirmed(join(root, "public-data/live/orgs"));
  const base = readIrs(irsParquet);

  const unknownNames = new Set(base.map((b) => b.county).filter((c): c is string => c !== null && !ruccBy.has(c)));
  if (unknownNames.size > 0) throw new Error(`IRS county names not in the RUCC file: ${[...unknownNames].join(", ")}`);
  const known = new Set(base.map((b) => b.ein));
  const missing = [...confirmed.keys()].filter((e) => !known.has(e));
  if (missing.length > 0) throw new Error(`${missing.length} published Confirmed orgs are not in the IRS file`);

  // Only the fields the tables read are real; the rest of OrgRow is not used here.
  const rows: (OrgRow & { county: string | null })[] = base.map((b) => ({
    ein: b.ein, county: b.county, income: b.income, ntee: null, subsection: null, status: null, ruling: null, asset: null,
    filing: null, taxPeriod: null, sameNameCount: 1, addressChanged: null, confirmedDollars: confirmed.get(b.ein) ?? null,
    inConfirmedTier: false, nearMiss: false,
  }));
  const countyOf = new Map(rows.map((r) => [r.ein, r.county]));
  const areaByEin = (ein: string): Area => areaOf(ruccBy.get(countyOf.get(ein) ?? "")?.rucc);

  const specs: Spec[] = [
    {
      id: "county",
      title: "By county (where the IRS address is)",
      groups: [
        ...rucc.map((r) => ({ id: r.county, label: title(r.county) })),
        { id: UNKNOWN_COUNTY, label: "No county on file" },
      ],
      keyOf: (r) => countyOf.get(r.ein) ?? UNKNOWN_COUNTY,
    },
    {
      id: "area",
      title: "Metro (urban) vs nonmetro (rural) counties, USDA ERS 2023",
      groups: [
        { id: "metro", label: "Metro counties (codes 1 to 3)" },
        { id: "nonmetro", label: "Nonmetro counties (codes 4 to 9)" },
        { id: "unknown", label: "No county on file" },
      ],
      keyOf: (r) => areaByEin(r.ein),
    },
  ];
  const rnd = mulberry32(SEED);
  const partitions: Partition[] = specs.map((s) => buildPartition(rows, s, rnd));
  // A shown area total minus its shown counties must not give away a hidden county's count.
  const countyCells = partitions[0].cells;
  for (const g of partitions[1].cells) {
    if (g.id === "unknown") continue;
    const members = countyCells.filter((c) => areaOf(ruccBy.get(c.id)?.rucc) === g.id);
    assertNoDifferencing(`${g.id} counties`, g.confirmed, members);
  }

  // Rural vs urban: raw rate ratio, then size-adjusted (indirect standardization by income band).
  const count = (a: Area) => {
    const g = rows.filter((r) => areaByEin(r.ein) === a);
    return { n: g.length, k: g.filter((r) => r.confirmedDollars !== null).length, g };
  };
  const metro = count("metro");
  const non = count("nonmetro");
  const rr = rateRatio(non.k, non.n, metro.k, metro.n);
  const stateRate = new Map<string, number>(BAND_CODES.map((c) => {
    const g = rows.filter((r) => band(r.income) === c);
    return [c, g.filter((r) => r.confirmedDollars !== null).length / g.length];
  }));
  const asBand = (g: typeof rows) => g.map((r) => ({ band: band(r.income), hit: r.confirmedDollars !== null }));
  const oeMetro = observedOverExpected(asBand(metro.g), stateRate);
  const oeNon = observedOverExpected(asBand(non.g), stateRate);
  const bigShare = (g: typeof rows) => g.filter((r) => ["7", "8", "9"].includes(band(r.income))).length / g.length;

  const out: CountyOut & Record<string, unknown> = {
    title: "California nonprofits with Confirmed money, by county",
    generatedBy: "analysis/county/run.ts",
    seed: SEED,
    bootstrapResamples: BOOTSTRAP_RESAMPLES,
    suppressBelow: SUPPRESS_BELOW,
    stateFileDate: stats.fileDate,
    irsFileDate: stats.irsDate,
    rural: {
      source: "USDA ERS Rural-Urban Continuum Codes 2023 (https://www.ers.usda.gov/data-products/rural-urban-continuum-codes)",
      rule: "Codes 1 to 3 = metro (urban); 4 to 9 = nonmetro (rural).",
      fileSha256: sha256File(ruccCsv),
      counties: rucc.map((r) => ({ county: r.county, fips: r.fips, rucc: r.rucc, area: areaOf(r.rucc), population2020: r.population2020 })),
    },
    inputs: { irsParquetSha256: sha256File(irsParquet), countyOnFile: rows.filter((r) => r.county !== null).length, orgs: rows.length },
    partitions,
    compare: {
      nonmetroVsMetroRateRatio: rr && { rr: round3(rr.rr), lo: round3(rr.lo), hi: round3(rr.hi) },
      shareIncome5mPlus: { metro: round3(bigShare(metro.g)), nonmetro: round3(bigShare(non.g)) },
      sizeAdjusted: {
        method: "Observed / expected, where expected uses the statewide rate of each IRS income band (indirect standardization). Byar 95% range.",
        metro: oeMetro && roundOe(oeMetro),
        nonmetro: oeNon && roundOe(oeNon),
      },
    },
  };
  writeFileSync(join(root, "analysis/county/county-rates.json"), JSON.stringify(out, null, 1) + "\n");
  writeFileSync(join(root, "analysis/county/REPORT.md"), renderCountyReport(out));
  console.log(`county study: ${rows.length} orgs, ${confirmed.size} Confirmed; wrote county-rates.json + REPORT.md`);
}

const round3 = (x: number) => Math.round(x * 1000) / 1000;
const roundOe = (o: { observed: number; expected: number; ratio: number; lo: number; hi: number }) => ({
  observed: o.observed, expected: cents(o.expected), ratio: round3(o.ratio), lo: round3(o.lo), hi: round3(o.hi),
});
export const title = (s: string) => s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());


if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
