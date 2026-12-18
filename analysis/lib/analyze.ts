// The whole analysis, from rows to one results object. No file reading here: easy to test.

import { mulberry32, rateRatio, wilson, cents } from "./stats";
import { buildPartition, SUPPRESS_BELOW, type Cell, type Partition } from "./tables";
import { SPECS, MOVED_SPEC, SHARED_NAME_SPEC } from "./specs";
import { fitModel, plainOdds, type ModelResult, type SizeBy } from "./model";
import type { OrgRow } from "./load";

export const SEED = 20261218;

export type ModelOut = {
  id: string;
  title: string;
  n: number;
  events: number;
  converged: boolean;
  iterations: number;
  logLik: number;
  nullLogLik: number;
  excluded: { name: string; label: string; orgs: number }[];
  /** Terms left out of the output because fewer than 5 Confirmed organizations are in their level. */
  omittedSmallTerms: number;
  terms: {
    name: string;
    block: string;
    label: string;
    reference: string;
    oddsRatio: number;
    oddsLo: number;
    oddsHi: number;
    beta: number;
    se: number;
    plain: string;
  }[];
};

export type Sensitivity = {
  id: string;
  title: string;
  definition: string;
  orgs: number;
  hits: number;
  rate: number;
  rateLo: number;
  rateHi: number;
  /** Rate by field and by income band, counts only (no dollars). */
  partitions: Partition[];
};

export type Results = {
  headline: { orgs: number; confirmedOrgs: number; confirmedDollars: number; rate: number; rateLo: number; rateHi: number };
  partitions: Partition[];
  detection: {
    moved: { partition: Partition; rateRatio: { rr: number; lo: number; hi: number } | null; expectedIfNoBias: number | null };
    sharedName: { partition: Partition; rateRatio: { rr: number; lo: number; hi: number } | null; shareOfAllOrgs: number };
    nearMissOrgs: number;
    confirmedTierOrgs: number;
  };
  sensitivity: Sensitivity[];
  models: ModelOut[];
};

const round = (x: number, d = 4) => Math.round(x * 10 ** d) / 10 ** d;

function toModelOut(m: ModelResult): ModelOut {
  const byName = new Map(m.fit.coefficients.map((c) => [c.name, c]));
  return {
    id: m.id,
    title: m.title,
    n: m.fit.n,
    events: m.fit.events,
    converged: m.fit.converged,
    iterations: m.fit.iterations,
    logLik: round(m.fit.logLik, 3),
    nullLogLik: round(m.fit.nullLogLik, 3),
    excluded: m.excluded,
    omittedSmallTerms: m.terms.filter((t) => (m.termEvents[t.name] ?? 0) < SUPPRESS_BELOW).map((t) => t.name).length,
    terms: m.terms.filter((t) => (m.termEvents[t.name] ?? 0) >= SUPPRESS_BELOW).map((t) => {
      const c = byName.get(t.name)!;
      return {
        name: t.name,
        block: t.block,
        label: t.label,
        reference: t.reference,
        oddsRatio: round(c.oddsRatio),
        oddsLo: round(c.oddsLo),
        oddsHi: round(c.oddsHi),
        beta: round(c.beta),
        se: round(c.se),
        plain: plainOdds(c.oddsRatio, c.oddsLo, c.oddsHi),
      };
    }),
  };
}

/** Counts-only partitions for a different definition of "has money". Dollars are dropped. */
function countsOnly(p: Partition): Partition {
  return {
    ...p,
    cells: p.cells.map(
      (c): Cell => ({
        ...c,
        dollars: null,
        dollarsPerOrg: null,
        dollarsPerOrgLo: null,
        dollarsPerOrgHi: null,
        medianPerConfirmedOrg: null,
        medianLo: null,
        medianHi: null,
        topOrgShare: null,
      }),
    ),
  };
}

function sensitivity(rows: readonly OrgRow[], id: string, title: string, definition: string, hit: (r: OrgRow) => boolean, seed: number): Sensitivity {
  const rnd = mulberry32(seed);
  const pick = (specId: string) => SPECS.find((s) => s.id === specId)!;
  const asHit = (r: OrgRow) => (hit(r) ? 0 : null);
  const parts = ["field", "size-income", "age"].map((sid) => countsOnly(buildPartition(rows, pick(sid), rnd, asHit)));
  const hits = rows.filter(hit).length;
  const w = wilson(hits, rows.length)!;
  return { id, title, definition, orgs: rows.length, hits, rate: round(w.p, 6), rateLo: round(w.lo, 6), rateHi: round(w.hi, 6), partitions: parts };
}

export function analyze(rows: readonly OrgRow[]): Results {
  const rnd = mulberry32(SEED);
  const isConfirmed = (r: OrgRow) => r.confirmedDollars !== null;

  const partitions = SPECS.map((s) => buildPartition(rows, s, rnd));
  const all = partitions[0].cells[0];

  // Detection checks
  const movedPart = buildPartition(rows, MOVED_SPEC, rnd);
  const ch = movedPart.cells.find((c) => c.id === "changed")!;
  const same = movedPart.cells.find((c) => c.id === "same")!;
  const movedRR = ch.confirmed !== null && same.confirmed !== null ? rateRatio(ch.confirmed, ch.orgs, same.confirmed, same.orgs) : null;
  const expected = same.rate !== null ? round(same.rate * ch.orgs, 1) : null;
  const sharedPart = buildPartition(rows, SHARED_NAME_SPEC, rnd);
  const sh = sharedPart.cells.find((c) => c.id === "shared")!;
  const un = sharedPart.cells.find((c) => c.id === "unique")!;
  const sharedRR = sh.confirmed !== null && un.confirmed !== null && sh.confirmed > 0 ? rateRatio(sh.confirmed, sh.orgs, un.confirmed, un.orgs) : null;

  // Sensitivity sets
  const sens: Sensitivity[] = [
    sensitivity(rows, "published", "Published Confirmed (the headline set)", "Organizations the site publishes with Confirmed money > $0.", isConfirmed, SEED + 1),
    sensitivity(rows, "tier513", "Every organization in the match output's Confirmed tier, before the people check", "Includes organizations whose names look like a person, which the site withholds.", (r) => r.inConfirmedTier, SEED + 2),
    sensitivity(
      rows,
      "upper-bound",
      "Upper bound: Confirmed plus exact-name matches whose address conflicts",
      "Published Confirmed, plus organizations with an exact name match whose street, ZIP or city conflicts (and nothing else is wrong). Never verified. Shows how much the answer could move if every one of them is real.",
      (r) => isConfirmed(r) || r.inConfirmedTier || r.nearMiss,
      SEED + 3,
    ),
    sensitivity(
      rows.filter((r) => r.status === "01" && (r.subsection ?? "").trim() === "03"),
      "c3-active",
      "Only active 501(c)(3) charities (STATUS 01, SUBSECTION 03)",
      "Same Confirmed set, but the group is only organizations with unconditional exemption status as charities.",
      isConfirmed,
      SEED + 4,
    ),
  ];

  // Models
  const confirmedOutcome = isConfirmed;
  const models: ModelResult[] = [
    fitModel(rows, confirmedOutcome, { id: "primary", title: "Primary: Confirmed ~ income band + ruling decade + field + type + filing", size: "income" }),
    fitModel(rows, confirmedOutcome, { id: "assets", title: "Same model with ASSET band instead of income band", size: "asset" as SizeBy }),
    fitModel(rows, confirmedOutcome, { id: "moved", title: "Primary + IRS address changed (only organizations in both IRS files)", size: "income", withMoved: true }),
    fitModel(rows, confirmedOutcome, { id: "shared-name", title: "Primary + name shared with another organization", size: "income", withDup: true }),
    fitModel(rows, (r) => isConfirmed(r) || r.inConfirmedTier || r.nearMiss, { id: "upper-bound", title: "Primary, outcome = upper-bound set", size: "income" }),
    fitModel(
      rows.filter((r) => r.status === "01" && (r.subsection ?? "").trim() === "03"),
      confirmedOutcome,
      { id: "c3-active", title: "Primary, only active 501(c)(3) charities (type term dropped)", size: "income", noType: true },
    ),
  ];

  return {
    headline: {
      orgs: all.orgs,
      confirmedOrgs: all.confirmed ?? 0,
      confirmedDollars: all.dollars ?? 0,
      rate: all.rate ?? 0,
      rateLo: all.rateLo ?? 0,
      rateHi: all.rateHi ?? 0,
    },
    partitions,
    detection: {
      moved: { partition: movedPart, rateRatio: movedRR ? { rr: round(movedRR.rr, 3), lo: round(movedRR.lo, 3), hi: round(movedRR.hi, 3) } : null, expectedIfNoBias: expected },
      sharedName: {
        partition: sharedPart,
        rateRatio: sharedRR ? { rr: round(sharedRR.rr, 3), lo: round(sharedRR.lo, 3), hi: round(sharedRR.hi, 3) } : null,
        shareOfAllOrgs: round(sh.orgs / rows.length, 4),
      },
      nearMissOrgs: rows.filter((r) => r.nearMiss).length,
      confirmedTierOrgs: rows.filter((r) => r.inConfirmedTier).length,
    },
    sensitivity: sens,
    models: models.map(toModelOut),
  };
}

export { cents };
