// County study helpers (gf6, Dec 18, 2026). Pure functions only; tested in tests/analysis/county.test.ts.
// The rural/urban split is the USDA ERS Rural-Urban Continuum Codes 2023: codes 1 to 3 = metro, 4 to 9 = nonmetro.

import { Z95, type Interval } from "../lib/stats";

export const UNKNOWN_COUNTY = "_none";

export type RuccRow = { fips: string; county: string; rucc: number; population2020: number | null };

/** Turn a county name into the key the IRS file uses ("San Luis Obispo County" -> "SAN LUIS OBISPO"). */
export function countyKey(name: string): string {
  return name.toUpperCase().replace(/\s+COUNTY$/, "").replace(/\s+/g, " ").trim();
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (const ch of line) {
    if (ch === '"') quoted = !quoted;
    else if (ch === "," && !quoted) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

/** Read the ERS long-format CSV (FIPS,State,County_Name,Attribute,Value) and keep one state's counties. */
export function parseRucc(csv: string, state: string): RuccRow[] {
  const byFips = new Map<string, { county: string; rucc: number | null; pop: number | null }>();
  const lines = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim().length > 0);
  const header = splitCsvLine(lines[0]).map((h) => h.trim());
  const at = (n: string) => {
    const i = header.indexOf(n);
    if (i < 0) throw new Error(`RUCC file: column ${n} missing`);
    return i;
  };
  const [iF, iS, iC, iA, iV] = [at("FIPS"), at("State"), at("County_Name"), at("Attribute"), at("Value")];
  for (const line of lines.slice(1)) {
    const f = splitCsvLine(line);
    if (f[iS] !== state) continue;
    const slot = byFips.get(f[iF]) ?? { county: f[iC], rucc: null, pop: null };
    if (f[iA] === "RUCC_2023") slot.rucc = Number(f[iV]);
    if (f[iA] === "Population_2020") slot.pop = Number(f[iV]);
    byFips.set(f[iF], slot);
  }
  return [...byFips.entries()]
    .map(([fips, s]) => {
      if (s.rucc === null || !Number.isInteger(s.rucc) || s.rucc < 1 || s.rucc > 9) throw new Error(`RUCC file: bad code for ${fips}`);
      return { fips, county: countyKey(s.county), rucc: s.rucc, population2020: s.pop };
    })
    .sort((a, b) => a.county.localeCompare(b.county));
}

export type Area = "metro" | "nonmetro" | "unknown";

export function areaOf(rucc: number | null | undefined): Area {
  if (rucc === null || rucc === undefined) return "unknown";
  return rucc <= 3 ? "metro" : "nonmetro";
}

/**
 * Indirect standardization: how many organizations in a group WOULD have Confirmed money if each
 * income band had the statewide rate for that band. Observed / expected > 1 means more than its size mix predicts.
 * The interval treats the observed count as Poisson (Byar's approximation) and the expected count as fixed.
 */
export function observedOverExpected(
  group: readonly { band: string; hit: boolean }[],
  statewideRate: ReadonlyMap<string, number>,
  z: number = Z95,
): ({ observed: number; expected: number; ratio: number } & Interval) | null {
  let observed = 0;
  let expected = 0;
  for (const r of group) {
    const rate = statewideRate.get(r.band);
    if (rate === undefined) throw new Error(`no statewide rate for band ${r.band}`);
    expected += rate;
    if (r.hit) observed += 1;
  }
  if (expected <= 0) return null;
  const o = observed;
  const lo = o === 0 ? 0 : o * Math.pow(1 - 1 / (9 * o) - z / (3 * Math.sqrt(o)), 3);
  const o1 = o + 1;
  const hi = o1 * Math.pow(1 - 1 / (9 * o1) + z / (3 * Math.sqrt(o1)), 3);
  return { observed, expected, ratio: observed / expected, lo: lo / expected, hi: hi / expected };
}

/**
 * Throws if a shown group total, minus its shown member cells, would reveal hidden members:
 * one hidden member (its count is the remainder), or hidden members that must all be 1 or all be 4.
 * Hidden "small" cells hold 1 to 4 each.
 */
export function assertNoDifferencing(
  label: string,
  groupTotal: number | null,
  members: readonly { confirmed: number | null; suppressed: boolean; suppressedReason?: string }[],
): void {
  if (groupTotal === null) return;
  const hidden = members.filter((m) => m.suppressed);
  if (hidden.length === 0) return;
  const shown = members.reduce((s, m) => s + (m.suppressed ? 0 : m.confirmed ?? 0), 0);
  const rest = groupTotal - shown;
  const allSmall = hidden.every((m) => m.suppressedReason === "small");
  if (hidden.length === 1 || (allSmall && (rest === hidden.length || rest === 4 * hidden.length))) {
    throw new Error(`${label}: hidden cells can be worked back out (${hidden.length} hidden, ${rest} left over)`);
  }
}
