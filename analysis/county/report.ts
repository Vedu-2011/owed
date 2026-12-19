// Writes analysis/county/REPORT.md from county-rates.json numbers. Do not edit REPORT.md by hand.

import type { Cell, Partition } from "../lib/tables";
import type { Area } from "./lib";

type OE = { observed: number; expected: number; ratio: number; lo: number; hi: number };
export type CountyOut = {
  stateFileDate: string; irsFileDate: string; seed: number; bootstrapResamples: number; suppressBelow: number;
  rural: { source: string; rule: string; fileSha256: string; counties: { county: string; fips: string; rucc: number; area: Area; population2020: number | null }[] };
  inputs: { irsParquetSha256: string; countyOnFile: number; orgs: number };
  partitions: Partition[];
  compare: {
    nonmetroVsMetroRateRatio: { rr: number; lo: number; hi: number } | null;
    shareIncome5mPlus: { metro: number; nonmetro: number };
    sizeAdjusted: { method: string; metro: OE | null; nonmetro: OE | null };
  };
};

const int = (n: number): string => n.toLocaleString("en-US");
const pct = (x: number, digits = 2): string => `${(x * 100).toFixed(digits)}%`;
const usd = (x: number): string => `$${Math.round(x).toLocaleString("en-US")}`;
const usd2 = (x: number): string => `$${x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const x2 = (x: number): string => x.toFixed(2);
const unreliable = (c: Cell): boolean => (c.topOrgShare ?? 0) > 0.5 || (c.confirmed ?? 0) < 20;

const rateText = (c: Cell): string =>
  c.rate === null ? "hidden" : `${pct(c.rate)} (${pct(c.rateLo ?? 0)} to ${pct(c.rateHi ?? 0)})`;

function dollarsText(c: Cell): string {
  if (c.dollarsPerOrg === null) return "hidden";
  if (c.confirmed === 0) return "$0";
  return `${usd2(c.dollarsPerOrg)} (${usd2(c.dollarsPerOrgLo ?? 0)} to ${usd2(c.dollarsPerOrgHi ?? 0)})${unreliable(c) ? " †" : ""}`;
}

function table(p: Partition, extra?: (c: Cell) => string): string {
  const head = `| Group |${extra ? " Area |" : ""} Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |\n|---|${extra ? "---|" : ""}---:|---:|---|---|---:|`;
  const rows = p.cells.map((c) => {
    const k = c.confirmed === null ? "hidden" : int(c.confirmed);
    const med = c.medianPerConfirmedOrg === null ? (c.suppressed ? "hidden" : "-") : usd(c.medianPerConfirmedOrg);
    return `| ${c.label} |${extra ? ` ${extra(c)} |` : ""} ${int(c.orgs)} | ${k} | ${rateText(c)} | ${dollarsText(c)} | ${med} |`;
  });
  return [`### ${p.title}`, head, ...rows, ""].join("\n");
}

const part = (r: CountyOut, id: string): Partition => {
  const p = r.partitions.find((x) => x.id === id);
  if (!p) throw new Error(`missing partition ${id}`);
  return p;
};
const cellOf = (p: Partition, id: string): Cell => {
  const c = p.cells.find((x) => x.id === id);
  if (!c) throw new Error(`missing cell ${id} in ${p.id}`);
  return c;
};

/** Plain-words verdict on a ratio interval. */
export function differs(lo: number, hi: number): "higher" | "lower" | "no clear difference" {
  if (lo > 1) return "higher";
  if (hi < 1) return "lower";
  return "no clear difference";
}

function findings(r: CountyOut): string[] {
  const area = part(r, "area");
  const m = cellOf(area, "metro");
  const n = cellOf(area, "nonmetro");
  const rr = r.compare.nonmetroVsMetroRateRatio;
  const { metro: oeM, nonmetro: oeN } = r.compare.sizeAdjusted;
  const county = part(r, "county");
  const shown = county.cells.filter((c) => c.id !== "_none" && !c.suppressed && (c.confirmed ?? 0) >= 20 && c.rate !== null);
  const hi = [...shown].sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0))[0];
  const lo = [...shown].sort((a, b) => (a.rate ?? 0) - (b.rate ?? 0))[0];
  const hidden = county.cells.filter((c) => c.suppressed).length;
  const zero = county.cells.filter((c) => c.confirmed === 0).length;
  const out: string[] = [];
  if (rr && m.rate !== null && n.rate !== null) {
    out.push(`**Rural and urban counties, raw:** ${pct(n.rate)} of organizations in nonmetro (rural) counties have Confirmed money, against ${pct(m.rate)} in metro (urban) counties. Rural divided by urban = ${x2(rr.rr)} (range ${x2(rr.lo)} to ${x2(rr.hi)}): ${differs(rr.lo, rr.hi) === "no clear difference" ? "no clear difference" : `rural is clearly ${differs(rr.lo, rr.hi)}`}.`);
  }
  if (oeM && oeN) {
    out.push(`**After allowing for size:** big organizations are far more likely to have money at the State (see analysis/REPORT.md), and ${pct(r.compare.shareIncome5mPlus.metro, 1)} of urban organizations have $5 million or more in income against ${pct(r.compare.shareIncome5mPlus.nonmetro, 1)} of rural ones. If every income band had the statewide rate, rural counties would have ${oeN.expected.toFixed(1)} organizations with Confirmed money; they have ${oeN.observed} (observed / expected ${x2(oeN.ratio)}, range ${x2(oeN.lo)} to ${x2(oeN.hi)}: ${differs(oeN.lo, oeN.hi) === "no clear difference" ? "no clear difference from what size predicts" : `${differs(oeN.lo, oeN.hi)} than size predicts`}). Urban counties: ${oeM.observed} against ${oeM.expected.toFixed(1)} expected (${x2(oeM.ratio)}, range ${x2(oeM.lo)} to ${x2(oeM.hi)}).`);
  }
  if (hi && lo && hi !== lo) {
    out.push(`**Counties differ, but most are too small to rank.** Among counties with at least 20 Confirmed organizations, the highest share is ${hi.label} at ${rateText(hi)} and the lowest is ${lo.label} at ${rateText(lo)}. ${hidden} of the 59 rows are hidden (1 to 4 Confirmed organizations, or hidden so one cannot be worked back out) and ${zero} have none at all, so a county ranking would mostly be noise.`);
  }
  return out;
}

export function renderCountyReport(r: CountyOut): string {
  const area = part(r, "area");
  const ruralBy = new Map(r.rural.counties.map((c) => [c.county, c]));
  const areaLabel = (c: Cell) => {
    const k = ruralBy.get(c.id);
    return k ? `${k.area === "metro" ? "Urban" : "Rural"} (${k.rucc})` : "-";
  };
  const nonmetroCounties = r.rural.counties.filter((c) => c.area === "nonmetro").length;
  return [
    "# Where is the money? California nonprofits with Confirmed money, by county (detail tables)",
    "",
    "*The full county tables behind the consolidated report, [analysis/REPORT.md](../REPORT.md). Read that first. Generated from county-rates.json; do not edit by hand.*",
    "",
    "*Owed, Global FinTech. For learning and checking only. Not financial or legal advice. Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.*",
    "",
    "*Made by an AI builder (Claude Code) and checked by an AI reviewer. No person has reviewed the statistics.*",
    "",
    "## Findings",
    "",
    ...findings(r).map((f, i) => `${i + 1}. ${f}`),
    "",
    "## Data",
    "",
    `- **All California organizations:** the IRS Exempt Organizations Business Master File for California, file dated ${r.irsFileDate}: ${int(r.inputs.orgs)} organizations. ${int(r.inputs.countyOnFile)} have a county; it comes from Owed's own step that looks up each 5-digit ZIP in HUD's ZIP-to-county list (docs/ORGS-NOTES.md). The other ${int(r.inputs.orgs - r.inputs.countyOnFile)} have a ZIP that spans more than one county, or one the list does not place in California, so Owed leaves the county blank rather than guess. They are shown as "No county on file" and left out of the rural and urban comparison.`,
    `- **Organizations with Confirmed money:** the organizations Owed publishes with Confirmed money above $0, State Controller file dated ${r.stateFileDate}. Same set as analysis/REPORT.md.`,
    `- **Rural or urban:** ${r.rural.source}. ${r.rural.rule} California has ${r.rural.counties.length} counties; ${nonmetroCounties} are nonmetro. File SHA-256 ${r.rural.fileSha256.slice(0, 16)}…`,
    "- **Why there is no table by single code (1 to 9):** some codes hold only a few counties, so a code total minus its shown counties would give away a hidden county's count. Each county's code is in the county table instead.",
    "- **Unit:** one organization (one EIN), placed in the county of its IRS mailing address. That is not always where it works.",
    "",
    "## Method",
    "",
    "- **Share:** organizations with Confirmed money divided by all organizations in the group, with the Wilson 95% score interval.",
    `- **Dollars per organization:** Confirmed dollars divided by ALL organizations in the group (zeros included), bootstrap 95% range (${int(r.bootstrapResamples)} resamples, seed ${r.seed}). Median per Confirmed organization too.`,
    "- **Rural vs urban:** rate ratio with the log (Katz) interval, then the size-adjusted check: observed / expected, where expected uses the statewide share of each IRS income band (indirect standardization), Byar 95% range.",
    `- **Small cells:** groups with 1 to ${r.suppressBelow - 1} Confirmed organizations are hidden; if only one in a table is hidden, the next smallest is hidden too. Zero is shown.`,
    "- **Reproduce:** `npx tsx analysis/county/run.ts`. Same files in, same JSON and report out.",
    "",
    "## Results",
    "",
    "† = one organization holds more than half of that group's Confirmed dollars, or the group has fewer than 20 Confirmed organizations. Read that dollar range as unreliable.",
    "",
    table(area),
    table(part(r, "county"), areaLabel),
    "## Limits",
    "",
    "- The county is where the IRS mailing address is. A charity can mail from a city office and work in a rural county.",
    "- Owed only sees properties of about $500 and up, and only names it can Confirm. Groups with odd names or old addresses are missed more, and that may not be the same in every county.",
    "- Organizations whose ZIP spans two or more counties have no county here and are left out of rural vs urban. Rural ZIPs often span counties, so rural counties may be undercounted, and the rural numbers are small (see the table).",
    "- Rural and urban is one federal list (metro vs nonmetro). Other lists draw the line differently.",
    "- This shows where the money is, not why. It is an association, not proof.",
    "",
  ].join("\n");
}
