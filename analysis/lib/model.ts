// Logistic model: does an organization have Confirmed money, given its size, age, field and type?

import { fitLogistic, type Fit, type Pattern } from "./logistic";
import {
  AGE_GROUPS, AGE_REFERENCE, FILING_GROUPS, INCOME_MODEL_LEVELS, NTEE_REFERENCE, NTEE_ROLLUP,
  ageGroup, ageLabel, filingGroup, incomeModelLevel, nteeRollup, subsectionGroup, BAND_LABELS,
} from "./codes";
import type { OrgRow } from "./load";

export type SizeBy = "income" | "asset";

export type Term = { name: string; block: "size" | "age" | "field" | "type" | "filing" | "moved" | "dup"; level: string; label: string; reference: string };

export type ModelResult = {
  id: string;
  title: string;
  fit: Fit;
  terms: Term[];
  patterns: number;
  /** Confirmed organizations in each term's level (used to keep small levels out of the published output). */
  termEvents: Record<string, number>;
  /** Levels left out because no organization in them has money (their rows are left out too). */
  excluded: { name: string; label: string; orgs: number }[];
  /** The grouped data the model was fitted on (used by the clustered intervals in robust.ts). */
  design: Pattern[];
  /** The rows the model was fitted on, after rows in left-out levels were dropped. */
  used: readonly OrgRow[];
};

function sizeLevel(r: OrgRow, by: SizeBy): string {
  return incomeModelLevel(by === "income" ? r.income : r.asset);
}

function sizeLabel(level: string): string {
  return level === "1-2" ? "$1 to $24,999" : (BAND_LABELS[level] ?? level);
}

/** Every non-reference level, in a fixed order, with the plain-word label of the group it stands for. */
export function buildTerms(opts: { size: SizeBy; withMoved: boolean; withDup?: boolean; noType?: boolean; sizeReference?: SizeLevel }): Term[] {
  const terms: Term[] = [];
  const sizeWord = opts.size === "income" ? "income" : "assets";
  const ref = opts.sizeReference ?? "0";
  const refText = ref === "0" ? `${sizeLabel("0")} (code 0)` : sizeLabel(ref);
  for (const l of INCOME_MODEL_LEVELS.filter((x) => x !== ref)) {
    terms.push({ name: `${sizeWord}:${l}`, block: "size", level: l, label: sizeLabel(l), reference: refText });
  }
  for (const g of AGE_GROUPS) {
    if (g.id === AGE_REFERENCE) continue;
    terms.push({ name: `age:${g.id}`, block: "age", level: g.id, label: g.label, reference: ageLabel(AGE_REFERENCE) });
  }
  const refField = NTEE_ROLLUP.find((g) => g.id === NTEE_REFERENCE)!.label;
  for (const g of NTEE_ROLLUP) {
    if (g.id === NTEE_REFERENCE) continue;
    terms.push({ name: `field:${g.id}`, block: "field", level: g.id, label: g.label, reference: refField });
  }
  if (!opts.noType) terms.push({ name: "type:other", block: "type", level: "other", label: "Not a 501(c)(3)", reference: "501(c)(3)" });
  for (const f of FILING_GROUPS.slice(1)) {
    terms.push({ name: `filing:${f}`, block: "filing", level: f, label: f, reference: FILING_GROUPS[0] });
  }
  if (opts.withMoved) {
    terms.push({ name: "moved:yes", block: "moved", level: "yes", label: "IRS address changed between the Nov and Dec files", reference: "address did not change" });
  }
  if (opts.withDup) {
    terms.push({ name: "dup:yes", block: "dup", level: "yes", label: "Shares its exact name with another California organization", reference: "name is unique in the IRS file" });
  }
  return terms;
}

export type SizeLevel = (typeof INCOME_MODEL_LEVELS)[number];

export function rowVector(r: OrgRow, terms: readonly Term[], size: SizeBy): number[] {
  const sz = sizeLevel(r, size);
  const age = ageGroup(r.ruling);
  const field = nteeRollup(r.ntee);
  const type = subsectionGroup(r.subsection) === "501(c)(3)" ? "c3" : "other";
  const filing = filingGroup(r.filing);
  const v = [1];
  for (const t of terms) {
    let on = false;
    if (t.block === "size") on = sz === t.level;
    else if (t.block === "age") on = age === t.level;
    else if (t.block === "field") on = field === t.level;
    else if (t.block === "type") on = type === "other";
    else if (t.block === "filing") on = filing === t.level;
    else if (t.block === "dup") on = r.sameNameCount > 1;
    else on = r.addressChanged === true;
    v.push(on ? 1 : 0);
  }
  return v;
}

/**
 * Fit "has money" ~ size + age + field + type + filing (+ moved). `hasMoney` picks the outcome, so
 * the same model can be run on the Confirmed set and on the sensitivity sets. Rows with an unknown
 * address-change status are dropped from a model that uses "moved".
 */
export function fitModel(
  rows: readonly OrgRow[],
  hasMoney: (r: OrgRow) => boolean,
  opts: { id: string; title: string; size: SizeBy; withMoved?: boolean; withDup?: boolean; noType?: boolean; sizeReference?: SizeLevel },
): ModelResult {
  const withMoved = opts.withMoved === true;
  const allTerms = buildTerms({ size: opts.size, withMoved, withDup: opts.withDup === true, noType: opts.noType === true, sizeReference: opts.sizeReference });
  // A level nobody falls in, or one with no Confirmed organization at all, cannot be estimated
  // (the odds ratio would run to zero). Leave the level out together with its rows and say so.
  let used = rows.filter((r) => !(withMoved && r.addressChanged === null));
  let terms = allTerms;
  const excluded: { name: string; label: string; orgs: number }[] = [];
  let tally = new Map<string, { n: number; k: number }>();
  for (;;) {
    tally = new Map<string, { n: number; k: number }>();
    for (const r of used) {
      const v = rowVector(r, terms, opts.size);
      terms.forEach((t, i) => {
        if (v[i + 1] !== 1) return;
        const s = tally.get(t.name) ?? { n: 0, k: 0 };
        s.n += 1;
        if (hasMoney(r)) s.k += 1;
        tally.set(t.name, s);
      });
    }
    const bad = terms.filter((t) => (tally.get(t.name)?.k ?? 0) === 0);
    if (bad.length === 0) break;
    for (const t of bad) excluded.push({ name: t.name, label: t.label, orgs: tally.get(t.name)?.n ?? 0 });
    const badNames = new Set(bad.map((t) => t.name));
    const badIdx = terms.map((t, i) => (badNames.has(t.name) ? i + 1 : -1)).filter((i) => i > 0);
    used = used.filter((r) => {
      const v = rowVector(r, terms, opts.size);
      return !badIdx.some((i) => v[i] === 1);
    });
    terms = terms.filter((t) => !badNames.has(t.name));
  }
  const bins = new Map<string, { x: number[]; n: number; k: number }>();
  for (const r of used) {
    const x = rowVector(r, terms, opts.size);
    const key = x.join("");
    const slot = bins.get(key) ?? { x, n: 0, k: 0 };
    slot.n += 1;
    if (hasMoney(r)) slot.k += 1;
    bins.set(key, slot);
  }
  const patterns: Pattern[] = [...bins.values()];
  const fit = fitLogistic(patterns, ["(intercept)", ...terms.map((t) => t.name)]);
  return { id: opts.id, title: opts.title, fit, terms, patterns: patterns.length, termEvents: Object.fromEntries(terms.map((t) => [t.name, tally.get(t.name)?.k ?? 0])), excluded, design: patterns, used };
}

/** Plain-word meaning of one odds ratio, e.g. "about 3.1 times the odds". */
export function plainOdds(or: number, lo: number, hi: number): string {
  const fmt = (x: number) => (x >= 10 ? x.toFixed(0) : x >= 2 ? x.toFixed(1) : x.toFixed(2));
  if (lo > 1) return `higher odds: about ${fmt(or)} times (range ${fmt(lo)} to ${fmt(hi)})`;
  if (hi < 1) return `lower odds: about 1/${fmt(1 / or)} of the odds (range 1/${fmt(1 / hi)} to 1/${fmt(1 / lo)})`;
  return `no clear difference (about ${fmt(or)} times, range ${fmt(lo)} to ${fmt(hi)}, includes 1)`;
}
