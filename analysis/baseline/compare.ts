// Pure comparison logic for the plain-search baseline. No file or network access here (run.ts does that).

import { MISS_REASONS, missReason, plainKey, type MissReason } from "./normalize";

export interface StateRow { id: string; ownerName: string | null; ownerCity: string | null; ownerZip?: string | null; ownerStreet?: string | null; amount: number | null; claimState: string | null }
export interface IrsOrg { ein: string; name: string; altName: string | null; city: string | null }
export interface OwedMatch { propertyId: string; ein: string; tier: string; reasonCodes: string[] }
export interface ConfirmedProperty { id: string; ownerName: string; amount: number }
export interface ConfirmedGroup { ein: string; name: string; altName: string | null; properties: ConfirmedProperty[] }
export type Label = "same" | "different" | "cant_tell";

export interface WholeFile {
  rows: number;
  sqlHitRowsInOwedInput: number;
  outside: { rows: number; properties: number; unpaidProperties: number; unpaidReportedCash: number; sharedNameProperties: number;
    unpaidOneGroupSameCity: number; unpaidOneGroupSameCityCash: number };
}

export interface ReasonRow { reason: MissReason; label: string; properties: number; dollars: number; groups: number }
export interface Example { reason: MissReason; stateName: string; irsName: string; irsOtherName: string | null }

export interface Part1 {
  groups: number; dollars: number; properties: number;
  foundGroups: number; foundGroupsAllProperties: number; foundProperties: number; foundDollars: number;
  missedGroups: number; missedProperties: number; missedDollars: number;
  /** Dollars of the groups the plain search misses entirely (missedDollars also holds partial misses of found groups). */
  missedGroupsDollars: number;
  reasons: ReasonRow[]; examples: Example[];
}

export type ExtraCategory =
  | "published_for_other_group" | "owed_confirmed_not_published" | "owed_likely_same_group" | "owed_points_to_other_group"
  | "name_shared_by_several_groups" | "one_group_different_city" | "one_group_same_city" | "one_group_city_unknown";

export const EXTRA_LABELS: Record<ExtraCategory, string> = {
  published_for_other_group: "Owed already confirmed this property for a DIFFERENT group (the plain hit is the wrong group)",
  owed_confirmed_not_published: "Owed agrees (Confirmed) but did not publish it (held back for a safety check, or already paid)",
  owed_likely_same_group: "Owed calls it Likely for the same group (shown, never added to the headline)",
  owed_points_to_other_group: "Owed's best match for this property is a different group (Confirmed or Likely)",
  name_shared_by_several_groups: "Two or more California nonprofits have this exact legal name: the plain search cannot tell which one",
  one_group_different_city: "Only one nonprofit has the name, but the State city is different (look-alike risk; can't tell)",
  one_group_same_city: "Only one nonprofit has the name and the city agrees, but no ZIP or street backs it up (can't tell)",
  one_group_city_unknown: "Only one nonprofit has the name; the State row or the IRS record has no usable city (can't tell)",
};

export interface LabelCounts { pairs: number; same: number; different: number; cantTell: number }
export interface ExtraRow { category: ExtraCategory; label: string; pairs: number; properties: number; dollars: number; labelled: LabelCounts; owedReasons: Record<string, number> }
export interface Part2 {
  hitPairs: number; hitProperties: number; extraPairs: number; extraProperties: number; extraDollars: number;
  paidOrNoAmountPairs: number; categories: ExtraRow[];
  labelled: LabelCounts;
}

const isPayable = (r: { amount: number | null; claimState: string | null }) => r.amount !== null && r.claimState !== "paid";
const sameCity = (a: string | null, b: string | null) => {
  const x = (a ?? "").trim().toUpperCase();
  return x.length > 0 && x !== "UNKNOWN" && x === (b ?? "").trim().toUpperCase();
};
const round2 = (x: number) => Math.round(x * 100) / 100;

export function comparePart1(groups: readonly ConfirmedGroup[], examplesPerReason = 2): Part1 {
  const reasons = new Map<MissReason, { properties: number; dollars: number; groups: number }>();
  const examples: Example[] = [];
  let foundGroups = 0, foundAll = 0, foundProps = 0, foundDollars = 0, props = 0, dollars = 0, missedGroupsDollars = 0;
  for (const g of groups) {
    const key = plainKey(g.name);
    const hits = g.properties.filter((p) => key.length > 0 && plainKey(p.ownerName) === key);
    props += g.properties.length;
    dollars += g.properties.reduce((s, p) => s + p.amount, 0);
    foundProps += hits.length;
    foundDollars += hits.reduce((s, p) => s + p.amount, 0);
    if (hits.length > 0) foundGroups += 1;
    if (hits.length === g.properties.length) foundAll += 1;
    const missed = g.properties.filter((p) => !hits.includes(p));
    for (const p of missed) {
      const reason = missReason(p.ownerName, g);
      const row = reasons.get(reason) ?? { properties: 0, dollars: 0, groups: 0 };
      reasons.set(reason, { ...row, properties: row.properties + 1, dollars: row.dollars + p.amount });
      if (examples.filter((e) => e.reason === reason).length < examplesPerReason
        && !examples.some((e) => e.irsName === g.name)) {
        examples.push({ reason, stateName: p.ownerName, irsName: g.name, irsOtherName: g.altName });
      }
    }
    if (hits.length === 0 && missed.length > 0) {
      missedGroupsDollars += missed.reduce((s, p) => s + p.amount, 0);
      const biggest = [...missed].sort((a, b) => b.amount - a.amount || a.id.localeCompare(b.id))[0];
      const reason = missReason(biggest.ownerName, g);
      const row = reasons.get(reason)!;
      reasons.set(reason, { ...row, groups: row.groups + 1 });
    }
  }
  const order = Object.keys(MISS_REASONS) as MissReason[];
  return {
    groups: groups.length, dollars: round2(dollars), properties: props,
    foundGroups, foundGroupsAllProperties: foundAll, foundProperties: foundProps, foundDollars: round2(foundDollars),
    missedGroups: groups.length - foundGroups, missedProperties: props - foundProps, missedDollars: round2(dollars - foundDollars),
    missedGroupsDollars: round2(missedGroupsDollars),
    reasons: order.filter((r) => reasons.has(r)).map((r) => ({ reason: r, label: MISS_REASONS[r], ...reasons.get(r)!, dollars: round2(reasons.get(r)!.dollars) })),
    examples: examples.sort((a, b) => order.indexOf(a.reason) - order.indexOf(b.reason)),
  };
}

export interface Part2Input {
  stateRows: readonly StateRow[];
  irs: readonly IrsOrg[];
  matches: readonly OwedMatch[];
  published: ReadonlyMap<string, string>; // propertyId -> ein Owed published as Confirmed
  labels: ReadonlyMap<string, Label>; // `${propertyId}|${ein}` -> blind label
  /** Owed's own reason codes for this exact (row, group) pair when re-scored; null = Owed's search never offers that group. */
  verdict?: (row: StateRow, ein: string) => string[] | null;
}

export function comparePart2(inp: Part2Input): Part2 {
  const byKey = new Map<string, IrsOrg[]>();
  for (const o of inp.irs) {
    const k = plainKey(o.name);
    if (k) byKey.set(k, [...(byKey.get(k) ?? []), o]);
  }
  const owed = new Map<string, OwedMatch[]>();
  for (const m of inp.matches) owed.set(m.propertyId, [...(owed.get(m.propertyId) ?? []), m]);

  const pairs = new Map<string, { row: StateRow; org: IrsOrg; shared: boolean }>();
  for (const row of inp.stateRows) {
    const orgs = byKey.get(plainKey(row.ownerName));
    if (!orgs) continue;
    for (const org of orgs) {
      const id = `${row.id}|${org.ein}`;
      if (!pairs.has(id)) pairs.set(id, { row, org, shared: orgs.length > 1 });
    }
  }
  const cat = new Map<ExtraCategory, { pairs: number; props: Map<string, number>; labelled: LabelCounts; reasons: Record<string, number> }>();
  const extraProps = new Map<string, number>();
  let labelled = emptyLabels();
  let extraPairs = 0, paidOrNone = 0;
  for (const [id, { row, org, shared }] of pairs) {
    if (inp.published.get(row.id) === org.ein) continue;
    if (!isPayable(row)) { paidOrNone += 1; continue; }
    extraPairs += 1;
    extraProps.set(row.id, row.amount!);
    const c = categorize(row, org, shared, inp.published.get(row.id), owed.get(row.id) ?? []);
    const slot = cat.get(c) ?? { pairs: 0, props: new Map<string, number>(), labelled: emptyLabels(), reasons: {} };
    const label = inp.labels.get(id);
    cat.set(c, {
      pairs: slot.pairs + 1,
      props: new Map([...slot.props, [row.id, row.amount!]]),
      labelled: addLabel(slot.labelled, label),
      reasons: countReasons(slot.reasons, inp.verdict ? inp.verdict(row, org.ein) : savedCodes(org.ein, owed.get(row.id) ?? [])),
    });
    labelled = addLabel(labelled, label);
  }
  const sum = (m: Map<string, number>) => round2([...m.values()].reduce((s, x) => s + x, 0));
  const placed = [...cat.values()].reduce((s, c) => s + c.props.size, 0);
  if (placed !== extraProps.size) throw new Error(`a property landed in two categories (${placed} vs ${extraProps.size}); give each property one category`);
  const order = Object.keys(EXTRA_LABELS) as ExtraCategory[];
  return {
    hitPairs: pairs.size, hitProperties: new Set([...pairs.values()].map((p) => p.row.id)).size,
    extraPairs, extraProperties: extraProps.size, extraDollars: sum(extraProps), paidOrNoAmountPairs: paidOrNone,
    categories: order.filter((c) => cat.has(c)).map((c) => ({
      category: c, label: EXTRA_LABELS[c], pairs: cat.get(c)!.pairs, properties: cat.get(c)!.props.size, dollars: sum(cat.get(c)!.props), labelled: cat.get(c)!.labelled, owedReasons: cat.get(c)!.reasons,
    })),
    labelled,
  };
}

function savedCodes(ein: string, owed: readonly OwedMatch[]): string[] | null {
  return owed.find((m) => m.ein === ein)?.reasonCodes ?? null;
}

/** Counts Owed's reason codes for a pair; "no_reason" = Owed sees nothing wrong with this pair on its own. */
function countReasons(acc: Record<string, number>, codes: string[] | null): Record<string, number> {
  const list = codes === null ? ["not_offered_by_owed_search"] : codes.length ? [...new Set(codes)] : ["no_reason"];
  return list.reduce((a, code) => ({ ...a, [code]: (a[code] ?? 0) + 1 }), acc);
}

const emptyLabels = (): LabelCounts => ({ pairs: 0, same: 0, different: 0, cantTell: 0 });
function addLabel(c: LabelCounts, label: Label | undefined): LabelCounts {
  if (!label) return c;
  return {
    pairs: c.pairs + 1,
    same: c.same + (label === "same" ? 1 : 0),
    different: c.different + (label === "different" ? 1 : 0),
    cantTell: c.cantTell + (label === "cant_tell" ? 1 : 0),
  };
}

function categorize(row: StateRow, org: IrsOrg, shared: boolean, publishedEin: string | undefined, owed: readonly OwedMatch[]): ExtraCategory {
  if (publishedEin && publishedEin !== org.ein) return "published_for_other_group";
  if (owed.some((m) => m.ein === org.ein && m.tier === "confirmed")) return "owed_confirmed_not_published";
  if (owed.some((m) => m.ein === org.ein && m.tier === "likely")) return "owed_likely_same_group";
  if (owed.some((m) => m.ein !== org.ein && (m.tier === "confirmed" || m.tier === "likely"))) return "owed_points_to_other_group";
  if (shared) return "name_shared_by_several_groups";
  const usable = (c: string | null) => { const x = (c ?? "").trim().toUpperCase(); return x.length > 0 && x !== "UNKNOWN"; };
  if (!usable(row.ownerCity) || !usable(org.city)) return "one_group_city_unknown";
  return sameCity(row.ownerCity, org.city) ? "one_group_same_city" : "one_group_different_city";
}
