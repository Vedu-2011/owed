// Round 6: robustness checks for "who is left behind".
// Answers three objections: (1) the denominator includes organizations that may be inactive, (2) the State file only lists
// properties of about $500 and up, (3) the health care result may be one organization's, or one company's, dollars.
// Pure functions over rows and Confirmed properties. No files here, so every function is easy to test.

import { BAND_CODES, BAND_LABELS, nteeRollup } from "./codes";
import { fitModel, rowVector, type ModelResult, type SizeBy, type SizeLevel } from "./model";
import type { OrgRow } from "./load";
import type { Prop } from "./holders";
import { bootstrapDollarsPerOrg, cents, mulberry32, median, percentileSorted, rateRatio, wilson, Z95 } from "./stats";
import { SUPPRESS_BELOW } from "./tables";

export const ROBUST_SEED = 20261220;
export const ROBUST_RESAMPLES = 2000;
/** The file is dated December 2026. A latest return for tax year 2023 or later was filed within about the last three years. */
export const RECENT_RETURN_FROM_YEAR = 2023;
/** IRS FILING_REQ_CD values that mean "must file a Form 990-series return every year" (990/990-EZ, 990-N, group return, 990-BL). */
export const MUST_FILE_CODES: readonly string[] = ["01", "02", "03", "04"];
export const THRESHOLDS: readonly number[] = [500, 1000, 2500, 5000];

const round = (x: number, d = 4) => Math.round(x * 10 ** d) / 10 ** d;

// ---------- the key estimates every robustness table reports ----------

export type KeyTermId = "income9" | "age2020s" | "agePre1950" | "healthCare";
export const KEY_TERMS: { id: KeyTermId; name: string; label: string }[] = [
  { id: "income9", name: "income:9", label: "Size: $50 million or more in income" },
  { id: "agePre1950", name: "age:pre1950", label: "Age: ruled exempt before 1950 (vs the 1990s)" },
  { id: "age2020s", name: "age:2020s", label: "Age: ruled exempt 2020 to 2026 (vs the 1990s)" },
  { id: "healthCare", name: "field:E", label: "Field: health care (vs youth and human services)" },
];

export type OddsOut = { oddsRatio: number; oddsLo: number; oddsHi: number };
export type KeyOdds = Record<KeyTermId, OddsOut | null>;

/** Odds ratio of one term, or null when the term is not in the model or has fewer than 5 Confirmed organizations (hidden). */
export function keyOdds(m: ModelResult): KeyOdds {
  const out = {} as KeyOdds;
  for (const k of KEY_TERMS) {
    const c = m.fit.coefficients.find((x) => x.name === k.name);
    const events = m.termEvents[k.name] ?? 0;
    out[k.id] = c && events >= SUPPRESS_BELOW ? { oddsRatio: round(c.oddsRatio), oddsLo: round(c.oddsLo), oddsHi: round(c.oddsHi) } : null;
  }
  return out;
}

// ---------- 1. the denominator: which organizations look active? ----------

export function taxYear(taxPeriod: string | null): number | null {
  const m = /^(\d{4})\d{2}$/.exec((taxPeriod ?? "").trim());
  return m ? Number(m[1]) : null;
}

export const hasIncome = (r: OrgRow): boolean => Number((r.income ?? "0").trim() || "0") >= 1;
export const mustFile = (r: OrgRow): boolean => MUST_FILE_CODES.includes((r.filing ?? "").trim());
export const hasRecentReturn = (r: OrgRow): boolean => {
  const y = taxYear(r.taxPeriod);
  return y !== null && y >= RECENT_RETURN_FROM_YEAR;
};

export type ActiveDef = { id: string; title: string; definition: string; keep: (r: OrgRow) => boolean };

export const ACTIVE_DEFS: readonly ActiveDef[] = [
  {
    id: "all",
    title: "Every organization in the IRS file (what the main report uses)",
    definition: "All California organizations in the IRS file, active or not.",
    keep: () => true,
  },
  {
    id: "income",
    title: "Reported income above $0",
    definition: "INCOME_CD is 1 or higher: the most recent Form 990-series return shows income above $0. This is the strict set. It also drops real $0 filers and every Form 990-N filer, because the IRS file gives no income code to them.",
    keep: hasIncome,
  },
  {
    id: "income-or-must-file",
    title: "Reported income above $0, or must file a return every year",
    definition: "INCOME_CD is 1 or higher, OR FILING_REQ_CD is 01, 02, 03 or 04 (the IRS says the organization must file Form 990, 990-EZ, 990-N, a group return or 990-BL). Churches and other organizations not required to file stay out unless they reported income.",
    keep: (r) => hasIncome(r) || mustFile(r),
  },
  {
    id: "recent-return",
    title: `Latest return is for tax year ${RECENT_RETURN_FROM_YEAR} or later`,
    definition: `TAX_PERIOD (the tax period of the latest return filed) is ${RECENT_RETURN_FROM_YEAR} or later. Organizations with no return on file are out.`,
    keep: hasRecentReturn,
  },
  {
    id: "must-file-and-recent",
    title: "Reported income or must file, AND a recent return",
    definition: `Both of the two sets above: (INCOME_CD 1 or higher, or must file) and a latest return for tax year ${RECENT_RETURN_FROM_YEAR} or later. The strictest set.`,
    keep: (r) => (hasIncome(r) || mustFile(r)) && hasRecentReturn(r),
  },
];

export type SetSummary = {
  id: string;
  title: string;
  definition: string;
  orgs: number;
  confirmed: number;
  rate: number;
  rateLo: number;
  rateHi: number;
  /** The organizations this set leaves out, and how many of them have Confirmed money. */
  leftOutOrgs: number;
  leftOutConfirmed: number;
  /** Rate for organizations with $50 million or more income inside this set (null when hidden). */
  bigBandRate: number | null;
  /** Odds ratios, reference = income $1 to $24,999 (always present in every set). */
  vsLowIncome: KeyOdds;
  /** Odds ratios, reference = income code 0 (null terms when band 0 is empty or has fewer than 5 Confirmed organizations). */
  vsCodeZero: KeyOdds;
  /** Model rows after dropping levels no Confirmed organization is in. */
  modelOrgs: number;
  modelEvents: number;
};

const isConfirmed = (r: OrgRow): boolean => r.confirmedDollars !== null;

export function fitBoth(rows: readonly OrgRow[], hasMoney: (r: OrgRow) => boolean, id: string, size: SizeBy = "income") {
  const low = fitModel(rows, hasMoney, { id: `${id}-low`, title: id, size, sizeReference: "1-2" as SizeLevel });
  const zero = fitModel(rows, hasMoney, { id: `${id}-zero`, title: id, size, sizeReference: "0" as SizeLevel });
  return { low, zero };
}

export function summarizeSet(rows: readonly OrgRow[], def: ActiveDef, all: readonly OrgRow[]): SetSummary {
  const inSet = rows.filter(def.keep);
  const confirmed = inSet.filter(isConfirmed).length;
  const w = wilson(confirmed, inSet.length)!;
  const big = inSet.filter((r) => (r.income ?? "").trim() === "9");
  const bigK = big.filter(isConfirmed).length;
  const { low, zero } = fitBoth(inSet, isConfirmed, def.id);
  return {
    id: def.id,
    title: def.title,
    definition: def.definition,
    orgs: inSet.length,
    confirmed,
    rate: round(w.p, 6),
    rateLo: round(w.lo, 6),
    rateHi: round(w.hi, 6),
    leftOutOrgs: all.length - inSet.length,
    leftOutConfirmed: all.filter(isConfirmed).length - confirmed,
    bigBandRate: bigK >= SUPPRESS_BELOW && big.length > 0 ? round(bigK / big.length, 6) : null,
    vsLowIncome: keyOdds(low),
    vsCodeZero: keyOdds(zero),
    modelOrgs: low.fit.n,
    modelEvents: low.fit.events,
  };
}

// ---------- 2. the $500 floor: threshold ladder and property sizes ----------

/** The largest Confirmed, unpaid property of each organization, in dollars. */
export function largestPropertyByOrg(props: readonly Prop[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const p of props) out.set(p.ein, Math.max(out.get(p.ein) ?? 0, p.cents / 100));
  return out;
}

export type LadderStep = {
  /** An organization counts when its largest Confirmed property is at least this many dollars. */
  atLeast: number;
  orgs: number;
  rate: number;
  rateLo: number;
  rateHi: number;
  /** Rate ratio: income $10 million or more (codes 8 and 9) against income under $100,000 (codes 0 to 3). null when a side has no hits. */
  rateRatioBigVsSmall: { rr: number; lo: number; hi: number } | null;
  bigRate: number | null;
  smallRate: number | null;
  vsLowIncome: KeyOdds;
  vsCodeZero: KeyOdds;
};

const BIG = new Set(["8", "9"]);
const SMALL = new Set(["0", "1", "2", "3"]);
const incomeCode = (r: OrgRow) => ((r.income ?? "").trim() in BAND_LABELS ? (r.income ?? "").trim() : "0");

export function ladderStep(rows: readonly OrgRow[], largest: ReadonlyMap<string, number>, atLeast: number): LadderStep {
  const hit = (r: OrgRow) => (largest.get(r.ein) ?? 0) >= atLeast;
  const hits = rows.filter(hit).length;
  const w = wilson(hits, rows.length)!;
  const big = rows.filter((r) => BIG.has(incomeCode(r)));
  const small = rows.filter((r) => SMALL.has(incomeCode(r)));
  const bigK = big.filter(hit).length;
  const smallK = small.filter(hit).length;
  const rr = bigK >= SUPPRESS_BELOW && smallK >= SUPPRESS_BELOW ? rateRatio(bigK, big.length, smallK, small.length) : null;
  const { low, zero } = fitBoth(rows, hit, `ladder-${atLeast}`);
  return {
    atLeast,
    orgs: hits,
    rate: round(w.p, 6),
    rateLo: round(w.lo, 6),
    rateHi: round(w.hi, 6),
    rateRatioBigVsSmall: rr ? { rr: round(rr.rr, 3), lo: round(rr.lo, 3), hi: round(rr.hi, 3) } : null,
    bigRate: bigK >= SUPPRESS_BELOW ? round(bigK / big.length, 6) : null,
    smallRate: smallK >= SUPPRESS_BELOW ? round(smallK / small.length, 6) : null,
    vsLowIncome: keyOdds(low),
    vsCodeZero: keyOdds(zero),
  };
}

/** Size groups for the property-size table (merged so none is tiny). */
export const SIZE_GROUPS: readonly { id: string; label: string; codes: readonly string[] }[] = [
  { id: "g0", label: "Income $0 (code 0)", codes: ["0"] },
  { id: "g1", label: "Income $1 to $99,999 (codes 1 to 3)", codes: ["1", "2", "3"] },
  { id: "g2", label: "Income $100,000 to $999,999 (codes 4, 5)", codes: ["4", "5"] },
  { id: "g3", label: "Income $1 million to $9.99 million (codes 6, 7)", codes: ["6", "7"] },
  { id: "g4", label: "Income $10 million or more (codes 8, 9)", codes: ["8", "9"] },
];

export type PropertySizeRow = {
  id: string;
  label: string;
  /** Confirmed organizations in the group. */
  orgs: number;
  /** null when fewer than 5 Confirmed organizations (hidden). */
  properties: number | null;
  propertiesPerOrg: number | null;
  medianProperty: number | null;
  shareAtLeast1000: number | null;
  shareAtLeast5000: number | null;
};

export function propertySizeRows(rows: readonly OrgRow[], props: readonly Prop[]): PropertySizeRow[] {
  const groupOf = new Map<string, string>();
  for (const r of rows) {
    const code = incomeCode(r);
    groupOf.set(r.ein, SIZE_GROUPS.find((g) => g.codes.includes(code))!.id);
  }
  return SIZE_GROUPS.map((g) => {
    const mine = props.filter((p) => groupOf.get(p.ein) === g.id);
    const orgs = new Set(mine.map((p) => p.ein)).size;
    const shown = orgs >= SUPPRESS_BELOW;
    const dollars = mine.map((p) => p.cents / 100);
    const share = (t: number) => round(dollars.filter((d) => d >= t).length / dollars.length, 4);
    return {
      id: g.id,
      label: g.label,
      orgs,
      properties: shown ? mine.length : null,
      propertiesPerOrg: shown ? round(mine.length / orgs, 2) : null,
      medianProperty: shown ? cents(median(dollars)) : null,
      shareAtLeast1000: shown ? share(1000) : null,
      shareAtLeast5000: shown ? share(5000) : null,
    };
  });
}

// ---------- 3. health care: top organizations removed, holders removed, holder-clustered intervals ----------

/** Cluster-robust (sandwich) odds ratios. Each Confirmed organization sits in the cluster of the holder of its largest property. Everyone else is their own cluster. */
export function clusterRobustOdds(
  model: ModelResult,
  size: SizeBy,
  hasMoney: (r: OrgRow) => boolean,
  clusterOf: (r: OrgRow) => string | null,
): { name: string; oddsRatio: number; oddsLo: number; oddsHi: number; modelOddsLo: number; modelOddsHi: number }[] {
  const names = model.fit.coefficients.map((c) => c.name);
  const beta = model.fit.coefficients.map((c) => c.beta);
  const m = names.length;
  const meat = Array.from({ length: m }, () => new Array<number>(m).fill(0));
  const eta = (x: readonly number[]) => x.reduce((s, v, j) => s + v * beta[j], 0);
  const sigmoid = (e: number) => 1 / (1 + Math.exp(-e));

  // Organizations without money: one cluster each, grouped by identical design rows.
  for (const pt of model.design) {
    const nonEvents = pt.n - pt.k;
    if (nonEvents <= 0) continue;
    const p = sigmoid(eta(pt.x));
    const w = nonEvents * p * p;
    for (let a = 0; a < m; a++) {
      if (pt.x[a] === 0) continue;
      for (let b = 0; b < m; b++) meat[a][b] += w * pt.x[a] * pt.x[b];
    }
  }
  // Organizations with money: scores added up per holder cluster.
  const clusters = new Map<string, number[]>();
  let singles = 0;
  for (const r of model.used) {
    if (!hasMoney(r)) continue;
    const x = rowVector(r, model.terms, size);
    const score = x.map((v) => v * (1 - sigmoid(eta(x))));
    const key = clusterOf(r);
    if (key === null) {
      singles += 1;
      for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) meat[a][b] += score[a] * score[b];
      continue;
    }
    const acc = clusters.get(key) ?? new Array<number>(m).fill(0);
    for (let a = 0; a < m; a++) acc[a] += score[a];
    clusters.set(key, acc);
  }
  for (const s of clusters.values()) for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) meat[a][b] += s[a] * s[b];

  const nonEventRows = model.design.reduce((s, pt) => s + (pt.n - pt.k), 0);
  const groups = nonEventRows + singles + clusters.size;
  const factor = groups / (groups - 1);
  const cov = model.fit.cov;
  // V = cov * meat * cov
  const tmp = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => cov[i].reduce((s, v, t) => s + v * meat[t][j], 0)));
  return names.map((name, j) => {
    const v = tmp[j].reduce((s, val, t) => s + val * cov[t][j], 0) * factor;
    const se = Math.sqrt(v);
    const c = model.fit.coefficients[j];
    return {
      name,
      oddsRatio: Math.exp(c.beta),
      oddsLo: Math.exp(c.beta - Z95 * se),
      oddsHi: Math.exp(c.beta + Z95 * se),
      modelOddsLo: c.oddsLo,
      modelOddsHi: c.oddsHi,
    };
  });
}

export type HoldersByOrg = {
  /** Holder of each organization's largest Confirmed property (ties: the name that sorts first). */
  primaryHolder: Map<string, string>;
  /** Holders sorted by number of organizations they sent Confirmed money to, then by name. */
  byOrgCount: string[];
  /** Holders sorted by Confirmed dollars, then by name. */
  byDollars: string[];
  /** Confirmed properties of each organization. */
  propsOf: Map<string, Prop[]>;
};

export function indexHolders(props: readonly Prop[]): HoldersByOrg {
  const propsOf = new Map<string, Prop[]>();
  const orgsOf = new Map<string, Set<string>>();
  const dollars = new Map<string, number>();
  for (const p of props) {
    propsOf.set(p.ein, [...(propsOf.get(p.ein) ?? []), p]);
    orgsOf.set(p.holder, (orgsOf.get(p.holder) ?? new Set()).add(p.ein));
    dollars.set(p.holder, (dollars.get(p.holder) ?? 0) + p.cents);
  }
  const primaryHolder = new Map<string, string>();
  for (const [ein, list] of propsOf) {
    const best = [...list].sort((a, b) => b.cents - a.cents || (a.holder < b.holder ? -1 : 1))[0];
    primaryHolder.set(ein, best.holder);
  }
  const byName = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  return {
    primaryHolder,
    byOrgCount: [...orgsOf.keys()].sort((a, b) => orgsOf.get(b)!.size - orgsOf.get(a)!.size || byName(a, b)),
    byDollars: [...dollars.keys()].sort((a, b) => dollars.get(b)! - dollars.get(a)! || byName(a, b)),
    propsOf,
  };
}

/** An organization still has Confirmed money when it keeps a property whose holder is not in `dropped`. */
export function hasMoneyWithout(idx: HoldersByOrg, dropped: ReadonlySet<string>): (r: OrgRow) => boolean {
  return (r) => (idx.propsOf.get(r.ein) ?? []).reduce((s, p) => s + (dropped.has(p.holder) ? 0 : p.cents), 0) > 0;
}

export type HealthScenario = {
  id: string;
  title: string;
  orgsInModel: number;
  confirmedInModel: number;
  odds: KeyOdds;
};

export type HealthDollarsRow = {
  id: string;
  title: string;
  orgs: number;
  confirmed: number;
  dollars: number;
  dollarsPerOrg: number;
  /** Plain bootstrap over organizations (same method as the main tables). */
  perOrgRange: { lo: number; hi: number };
  /** Bootstrap over holders: how far the dollars move if a different set of companies had been the ones paying. */
  perOrgRangeByHolder: { lo: number; hi: number };
  topOrgShare: number;
  /** Share of this group's dollars held by its biggest single holder. */
  topHolderShare: number;
  holders: number;
};

export type ClusteredTerm = { id: KeyTermId; label: string; oddsRatio: number; modelLo: number; modelHi: number; holderLo: number; holderHi: number };

export type HealthResults = {
  scenarios: HealthScenario[];
  /** Leave-one-holder-out over the 10 holders that sent Confirmed money to the most organizations. */
  dropEachWidest: { holders: number; healthCareOddsMin: number; healthCareOddsMax: number; healthCareLowestLo: number; healthCareHighestHi: number; allKeepLowerBoundAboveOne: boolean };
  dollars: HealthDollarsRow[];
  clustered: ClusteredTerm[];
  clusterCount: number;
};

function holderBootstrapPerOrg(byHolder: readonly number[], orgs: number, rnd: () => number): { lo: number; hi: number } {
  const out: number[] = [];
  for (let b = 0; b < ROBUST_RESAMPLES; b++) {
    let sum = 0;
    for (let i = 0; i < byHolder.length; i++) sum += byHolder[Math.floor(rnd() * byHolder.length)];
    out.push(sum / 100 / orgs);
  }
  out.sort((a, c) => a - c);
  return { lo: cents(percentileSorted(out, 0.025)), hi: cents(percentileSorted(out, 0.975)) };
}

function dollarsRow(id: string, title: string, rows: readonly OrgRow[], props: readonly Prop[], rnd: () => number): HealthDollarsRow {
  const einSet = new Set(rows.map((r) => r.ein));
  const mine = props.filter((p) => einSet.has(p.ein));
  const perOrg = new Map<string, number>();
  const perHolder = new Map<string, number>();
  for (const p of mine) {
    perOrg.set(p.ein, (perOrg.get(p.ein) ?? 0) + p.cents);
    perHolder.set(p.holder, (perHolder.get(p.holder) ?? 0) + p.cents);
  }
  const amounts = [...perOrg.values()].map((c) => c / 100);
  const total = amounts.reduce((s, v) => s + v, 0);
  const range = bootstrapDollarsPerOrg(rows.length, amounts, ROBUST_RESAMPLES, rnd)!;
  const holderCents = [...perHolder.values()];
  return {
    id,
    title,
    orgs: rows.length,
    confirmed: amounts.length,
    dollars: cents(total),
    dollarsPerOrg: cents(total / rows.length),
    perOrgRange: { lo: cents(range.lo), hi: cents(range.hi) },
    perOrgRangeByHolder: holderBootstrapPerOrg(holderCents, rows.length, rnd),
    topOrgShare: round(Math.max(...amounts) / total, 3),
    topHolderShare: round(Math.max(...holderCents) / 100 / total, 3),
    holders: perHolder.size,
  };
}

export function healthCare(rows: readonly OrgRow[], props: readonly Prop[]): HealthResults {
  const idx = indexHolders(props);
  const rnd = mulberry32(ROBUST_SEED);
  const fit = (list: readonly OrgRow[], has: (r: OrgRow) => boolean, id: string) => fitModel(list, has, { id, title: id, size: "income" });
  const scen = (id: string, title: string, list: readonly OrgRow[], has: (r: OrgRow) => boolean): HealthScenario => {
    const m = fit(list, has, id);
    return { id, title, orgsInModel: m.fit.n, confirmedInModel: m.fit.events, odds: keyOdds(m) };
  };

  // Health care organizations ranked by Confirmed dollars.
  const health = rows.filter((r) => nteeRollup(r.ntee) === "E");
  const ranked = health.filter(isConfirmed).sort((a, b) => (b.confirmedDollars ?? 0) - (a.confirmedDollars ?? 0) || (a.ein < b.ein ? -1 : 1));
  const without = (n: number) => {
    const drop = new Set(ranked.slice(0, n).map((r) => r.ein));
    return { all: rows.filter((r) => !drop.has(r.ein)), health: health.filter((r) => !drop.has(r.ein)) };
  };
  const w1 = without(1);
  const w3 = without(3);

  const dollars = [
    dollarsRow("all-health", "All health care organizations", health, props, rnd),
    dollarsRow("health-minus-1", "Without the health care organization with the most Confirmed dollars", w1.health, props, rnd),
    dollarsRow("health-minus-3", "Without the 3 health care organizations with the most Confirmed dollars", w3.health, props, rnd),
  ];

  const widest = idx.byOrgCount.slice(0, 10);
  const biggest = idx.byDollars.slice(0, 3);
  const scenarios: HealthScenario[] = [
    scen("baseline", "As published (the main model)", rows, isConfirmed),
    scen("minus-1-org", "Without the top health care organization (by dollars)", w1.all, isConfirmed),
    scen("minus-3-orgs", "Without the top 3 health care organizations (by dollars)", w3.all, isConfirmed),
    scen("minus-3-dollar-holders", "Without the 3 companies that hold the most Confirmed dollars (their properties removed)", rows, hasMoneyWithout(idx, new Set(biggest))),
    scen("minus-10-widest-holders", "Without the 10 companies that sent money to the most organizations (their properties removed)", rows, hasMoneyWithout(idx, new Set(widest))),
    scen("minus-both", "Without the top 3 health care organizations AND the 13 holders above", w3.all, hasMoneyWithout(idx, new Set([...widest, ...biggest]))),
  ];

  // Leave one of the 10 widest holders out at a time.
  const single = widest.map((h) => {
    const m = fit(rows, hasMoneyWithout(idx, new Set([h])), "drop-one");
    const c = m.fit.coefficients.find((x) => x.name === "field:E")!;
    return { or: c.oddsRatio, lo: c.oddsLo, hi: c.oddsHi };
  });

  // Holder-clustered intervals on the main model.
  const base = fit(rows, isConfirmed, "primary");
  const robust = clusterRobustOdds(base, "income", isConfirmed, (r) => idx.primaryHolder.get(r.ein) ?? null);
  const clustered: ClusteredTerm[] = KEY_TERMS.map((k) => {
    const c = robust.find((x) => x.name === k.name)!;
    return { id: k.id, label: k.label, oddsRatio: round(c.oddsRatio), modelLo: round(c.modelOddsLo), modelHi: round(c.modelOddsHi), holderLo: round(c.oddsLo), holderHi: round(c.oddsHi) };
  });

  return {
    scenarios,
    dropEachWidest: {
      holders: widest.length,
      healthCareOddsMin: round(Math.min(...single.map((s) => s.or))),
      healthCareOddsMax: round(Math.max(...single.map((s) => s.or))),
      healthCareLowestLo: round(Math.min(...single.map((s) => s.lo))),
      healthCareHighestHi: round(Math.max(...single.map((s) => s.hi))),
      allKeepLowerBoundAboveOne: single.every((s) => s.lo > 1),
    },
    dollars,
    clustered,
    clusterCount: new Set(idx.primaryHolder.values()).size,
  };
}

// ---------- everything together ----------

export type Robustness = {
  version: 1;
  seed: number;
  recentReturnFromYear: number;
  mustFileCodes: readonly string[];
  /** Part 1: same questions on organizations that look active. */
  denominator: SetSummary[];
  /** Part 2: the $500 floor. */
  threshold: {
    steps: LadderStep[];
    propertySizes: PropertySizeRow[];
    bandCodes: readonly string[];
  };
  /** Part 3: health care. */
  healthCare: HealthResults;
};

export function runRobustness(rows: readonly OrgRow[], allProps: readonly Prop[]): Robustness {
  // Properties with no readable amount add no dollars. An organization whose only properties are like that is not in the 487.
  const props = allProps.filter((p) => p.cents > 0);
  const confirmedEins = new Set(rows.filter(isConfirmed).map((r) => r.ein));
  const propEins = new Set(props.map((p) => p.ein));
  if (confirmedEins.size !== propEins.size || [...confirmedEins].some((e) => !propEins.has(e))) {
    throw new Error("robust: the Confirmed properties and the Confirmed organizations are not the same set");
  }
  const largest = largestPropertyByOrg(props);
  return {
    version: 1,
    seed: ROBUST_SEED,
    recentReturnFromYear: RECENT_RETURN_FROM_YEAR,
    mustFileCodes: MUST_FILE_CODES,
    denominator: ACTIVE_DEFS.map((d) => summarizeSet(rows, d, rows)),
    threshold: {
      steps: THRESHOLDS.map((t) => ladderStep(rows, largest, t)),
      propertySizes: propertySizeRows(rows, props),
      bandCodes: BAND_CODES,
    },
    healthCare: healthCare(rows, props),
  };
}
