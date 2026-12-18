// Group tables: how many California organizations in each group, how many have Confirmed money,
// the rate with a Wilson interval, and dollars per organization. Small cells are suppressed.

import type { OrgRow } from "./load";
import { bootstrapDollarsPerOrg, bootstrapMedian, cents, median, wilson, type Interval } from "./stats";

export const SUPPRESS_BELOW = 5;
export const BOOTSTRAP_RESAMPLES = 2000;

export type Cell = {
  id: string;
  label: string;
  /** All California organizations in the IRS file that fall in this group. Public IRS data, never suppressed. */
  orgs: number;
  /** Organizations with Confirmed money. null when suppressed (1 to 4). */
  confirmed: number | null;
  /** Share of the group's organizations with Confirmed money (0 to 1). */
  rate: number | null;
  rateLo: number | null;
  rateHi: number | null;
  /** Confirmed dollars in the group. */
  dollars: number | null;
  /** Dollars per organization, over ALL organizations in the group (zeros included). */
  dollarsPerOrg: number | null;
  dollarsPerOrgLo: number | null;
  dollarsPerOrgHi: number | null;
  /** Dollars per Confirmed organization: median, with a bootstrap interval. */
  medianPerConfirmedOrg: number | null;
  medianLo: number | null;
  medianHi: number | null;
  /** Share of the group's Confirmed dollars held by its single largest organization (0 to 1). */
  topOrgShare: number | null;
  suppressed: boolean;
  /** Why it was suppressed: "small" (1 to 4) or "complement" (hidden so a small cell cannot be subtracted back). */
  suppressedReason?: "small" | "complement";
};

export type Partition = { id: string; title: string; note?: string; cells: Cell[] };

export type Spec = { id: string; title: string; note?: string; groups: { id: string; label: string }[]; keyOf: (r: OrgRow) => string };

type Hit = (r: OrgRow) => number | null; // dollars when the org counts as "has money", else null

export const confirmedHit: Hit = (r) => r.confirmedDollars;

/** Build one partition. `rnd` makes the bootstrap reproducible. */
export function buildPartition(rows: readonly OrgRow[], spec: Spec, rnd: () => number, hit: Hit = confirmedHit): Partition {
  const byGroup = new Map<string, { n: number; amounts: number[] }>();
  for (const g of spec.groups) byGroup.set(g.id, { n: 0, amounts: [] });
  for (const r of rows) {
    const key = spec.keyOf(r);
    const slot = byGroup.get(key);
    if (!slot) throw new Error(`partition ${spec.id}: row ${r.ein} fell in unknown group "${key}"`);
    slot.n += 1;
    const d = hit(r);
    if (d !== null) slot.amounts.push(d);
  }
  const cells: Cell[] = spec.groups.map((g) => {
    const { n, amounts } = byGroup.get(g.id)!;
    return makeCell(g.id, g.label, n, amounts, rnd);
  });
  return { id: spec.id, title: spec.title, note: spec.note, cells: applySuppression(cells) };
}

function makeCell(id: string, label: string, n: number, amounts: number[], rnd: () => number): Cell {
  const k = amounts.length;
  const w = wilson(k, n);
  const total = amounts.reduce((s, x) => s + x, 0);
  const richEnough = k >= SUPPRESS_BELOW;
  const dpo: Interval | null = richEnough ? bootstrapDollarsPerOrg(n, amounts, BOOTSTRAP_RESAMPLES, rnd) : null;
  const med: Interval | null = richEnough ? bootstrapMedian(amounts, BOOTSTRAP_RESAMPLES, rnd) : null;
  return {
    id,
    label,
    orgs: n,
    confirmed: k,
    rate: w ? w.p : null,
    rateLo: w ? w.lo : null,
    rateHi: w ? w.hi : null,
    dollars: cents(total),
    dollarsPerOrg: n > 0 ? cents(total / n) : null,
    dollarsPerOrgLo: dpo ? cents(dpo.lo) : null,
    dollarsPerOrgHi: dpo ? cents(dpo.hi) : null,
    medianPerConfirmedOrg: k > 0 ? cents(median(amounts)) : null,
    medianLo: med ? cents(med.lo) : null,
    medianHi: med ? cents(med.hi) : null,
    topOrgShare: total > 0 ? Math.round((Math.max(...amounts) / total) * 1000) / 1000 : null,
    suppressed: false,
  };
}

function blank(c: Cell, reason: "small" | "complement"): Cell {
  return {
    ...c,
    confirmed: null,
    rate: null,
    rateLo: null,
    rateHi: null,
    dollars: null,
    dollarsPerOrg: null,
    dollarsPerOrgLo: null,
    dollarsPerOrgHi: null,
    medianPerConfirmedOrg: null,
    medianLo: null,
    medianHi: null,
    topOrgShare: null,
    suppressed: true,
    suppressedReason: reason,
  };
}

/**
 * Suppress cells whose Confirmed count is 1 to 4. A zero is shown (it names no organization).
 * If exactly one cell was hidden, the total would let a reader subtract it back, so the next
 * smallest non-zero cell is hidden too.
 */
export function applySuppression(cells: readonly Cell[]): Cell[] {
  const small = cells.map((c) => c.confirmed !== null && c.confirmed > 0 && c.confirmed < SUPPRESS_BELOW);
  const hidden = small.filter(Boolean).length;
  const out = cells.map((c, i) => (small[i] ? blank(c, "small") : c));
  if (hidden === 1) {
    let pick = -1;
    cells.forEach((c, i) => {
      if (small[i] || c.confirmed === null || c.confirmed === 0) return;
      if (pick < 0 || c.confirmed < (cells[pick].confirmed ?? Infinity)) pick = i;
    });
    if (pick >= 0) out[pick] = blank(cells[pick], "complement");
  }
  return out;
}
