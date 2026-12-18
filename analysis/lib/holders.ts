// Round 5 finding 4: which companies (the "holders" that sent the money to the State) report the most Confirmed nonprofit money?
// Pure functions over a list of Confirmed properties. No files here (holders-load.ts reads them), so every function is easy to test.
//
// Unit of resampling = one organization. A nonprofit can have several properties at several holders, so resampling single properties
// would pretend they are independent. We resample whole organizations (with all their properties) instead.
// The bootstrap range answers one question: "if a different set of organizations had happened to be Confirmed, how far could
// this number move?" It is NOT a measurement error: the dollars themselves are exactly what the State file says.

import { mulberry32, percentileSorted, cents as roundCents, type Interval } from "./stats";

export const HOLDER_SEED = 20261219;
export const HOLDER_RESAMPLES = 2000;
export const HOLDER_SUPPRESS_BELOW = 5;
/** A group is flagged "one property drives it" when its single largest property is more than this share of its dollars. */
export const ONE_PROPERTY_ABOVE = 0.5;
export const TOP_N = 10;

export type Prop = {
  id: string;
  ein: string;
  /** Holder name exactly as the State wrote it (spaces tidied), upper-cased as the key. */
  holder: string;
  kind: string;
  typeCode: string;
  typeLabel: string;
  cents: number;
};

export type Range = { lo: number; hi: number };

export type Concentration = {
  /** Holders with at least 1 in this measure. */
  holders: number;
  top1Share: number;
  top10Share: number;
  /** Herfindahl-Hirschman index on shares 0 to 1 (1 = one holder has everything). */
  hhi: number;
  /** 1 / HHI: how many equal-sized holders would give the same HHI. */
  equivalentHolders: number;
  /** Point value only: its bootstrap range is not given, because the number of holders changes in every resample and the point value fell outside its own range. */
  gini: number;
  top1Range: Range;
  top10Range: Range;
  hhiRange: Range;
};

export type MeasureName = "cash" | "properties" | "orgLinks";

export type HolderRow = {
  rank: number;
  /** null = the name is withheld because it could look like a person (never published). */
  name: string | null;
  kind: string;
  properties: number;
  orgs: number;
  cash: number;
  shareOfCash: number;
  shareOfCashRange: Range;
  shareOfOrgs: number;
  /** How often this holder is among the 10 largest by dollars in the resamples (0 to 1). */
  inTop10ByCash: number;
  /** How often this holder is among the 10 that touch the most organizations in the resamples (0 to 1). */
  inTop10ByOrgs: number;
  largestPropertyShare: number;
  largestPropertyCash: number;
  /** more than ONE_PROPERTY_ABOVE of the holder's dollars is one property, and the holder has 2 or more properties */
  oneProperty: boolean;
  singleProperty: boolean;
  cashWithoutLargest: number;
};

export type GroupRow = {
  id: string;
  label: string;
  holders: number;
  properties: number | null;
  orgs: number | null;
  cash: number | null;
  shareOfCash: number | null;
  shareOfCashRange: Range | null;
  shareOfOrgs: number | null;
  shareOfOrgsRange: Range | null;
  /** Share of this group's dollars from its single largest property. */
  largestPropertyShare: number | null;
  largestPropertyCash: number | null;
  oneProperty: boolean;
  /** Share of this group's dollars held by its largest holder. */
  largestHolderShare: number | null;
  cashWithoutLargest: number | null;
  suppressed: boolean;
};

export type KindTypeCell = { kind: string; type: string; orgs: number | null; cash: number | null; properties: number | null };

export type HolderResults = {
  totals: { properties: number; orgs: number; cash: number; holders: number; holdersPerCompanyName: number };
  concentration: Record<MeasureName, Concentration>;
  /** Same measures after merging names that differ only by a legal ending (INC, LLC, N A, ...). */
  concentrationMergedNames: Record<MeasureName, Concentration>;
  /** Same cash measure after removing the single largest property. */
  withoutLargestProperty: {
    removed: { cash: number; typeLabel: string; kind: string; shareOfAllCash: number };
    concentration: Concentration;
    topHolderBefore: { name: string | null; cash: number };
    topHolderAfter: { name: string | null; cash: number };
  };
  /** Share of all dollars held by the biggest 10 holders, counting only holders that touch at least 5 organizations. */
  topHolders: HolderRow[];
  byKind: GroupRow[];
  byType: GroupRow[];
  kindByType: { types: { id: string; label: string }[]; cells: KindTypeCell[]; hiddenCells: number };
  flags: { id: string; where: string; label: string; share: number; propertyCash: number }[];
};

// ---------- small helpers ----------

export function percentile95(values: readonly number[]): Range {
  const s = [...values].sort((a, b) => a - b);
  return { lo: percentileSorted(s, 0.025), hi: percentileSorted(s, 0.975) };
}

/** Gini coefficient of non-negative numbers: 0 = all equal, close to 1 = one holder has nearly everything. */
export function gini(values: ArrayLike<number>): number {
  const xs = Array.from(values).filter((v) => v > 0).sort((a, b) => a - b);
  const n = xs.length;
  const total = xs.reduce((s, v) => s + v, 0);
  if (n === 0 || total === 0) return 0;
  let weighted = 0;
  xs.forEach((v, i) => { weighted += (i + 1) * v; });
  return (2 * weighted) / (n * total) - (n + 1) / n;
}

/** Point values: shares of the biggest holder and the ten biggest, HHI and Gini over holders with a positive amount. */
export function concentrationOf(values: ArrayLike<number>) {
  const xs = Array.from(values).filter((v) => v > 0).sort((a, b) => b - a);
  const total = xs.reduce((s, v) => s + v, 0);
  if (xs.length === 0 || total === 0) return { holders: 0, top1Share: 0, top10Share: 0, hhi: 0, equivalentHolders: 0, gini: 0 };
  const hhi = xs.reduce((s, v) => s + (v / total) ** 2, 0);
  return {
    holders: xs.length,
    top1Share: xs[0] / total,
    top10Share: xs.slice(0, TOP_N).reduce((s, v) => s + v, 0) / total,
    hhi,
    equivalentHolders: 1 / hhi,
    gini: gini(xs),
  };
}

const LEGAL_WORDS = new Set(["INC", "INCORPORATED", "LLC", "LP", "LLP", "LTD", "CORP", "CORPORATION", "CO", "COMPANY", "NA", "NATL", "ASSOCIATION", "NATIONAL"]);

/**
 * "PAYPAL" and "PAYPAL INC" are the same company under two spellings. For the sensitivity check only, a name key that drops
 * text in brackets, punctuation and legal-ending words at the end ("N A", "NA", "INC", "LLC", ...). It is deliberately plain:
 * no hand-made list of company names.
 */
export function companyKey(holder: string): string {
  const cleaned = holder.toUpperCase().replace(/\([^)]*\)/g, " ").replace(/&/g, " AND ").replace(/[^A-Z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  const words = cleaned.split(" ").filter(Boolean);
  // "N A" is how some holders write NA; fold it before trimming.
  const folded: string[] = [];
  for (let i = 0; i < words.length; i++) {
    if (words[i] === "N" && words[i + 1] === "A" && i + 2 >= words.length) { folded.push("NA"); i++; } else folded.push(words[i]);
  }
  while (folded.length > 1 && LEGAL_WORDS.has(folded[folded.length - 1])) folded.pop();
  // codes like "- 01" or "(APECS 1009)" after the name are branch codes; a trailing 1 to 4 digit number is dropped.
  while (folded.length > 1 && /^\d{1,4}$/.test(folded[folded.length - 1])) folded.pop();
  return folded.join(" ");
}

// ---------- organization-level structure for the bootstrap ----------

type OrgBlock = { ein: string; rows: { h: number; k: number; t: number; c: number }[]; holders: number[] };

type Index = {
  holders: string[]; // key per holder id
  holderKind: string[];
  kinds: string[];
  types: { id: string; label: string }[];
  orgs: OrgBlock[]; // only organizations with Confirmed cash above 0
};

function buildIndex(props: readonly Prop[], keyOf: (p: Prop) => string): Index {
  const holderId = new Map<string, number>();
  const holders: string[] = [];
  const holderKind: string[] = [];
  const kindId = new Map<string, number>();
  const kinds: string[] = [];
  const typeId = new Map<string, number>();
  const types: { id: string; label: string }[] = [];
  const byOrg = new Map<string, OrgBlock>();
  for (const p of [...props].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))) {
    const key = keyOf(p);
    if (!holderId.has(key)) { holderId.set(key, holders.length); holders.push(key); holderKind.push(p.kind); }
    if (!kindId.has(p.kind)) { kindId.set(p.kind, kinds.length); kinds.push(p.kind); }
    if (!typeId.has(p.typeCode)) { typeId.set(p.typeCode, types.length); types.push({ id: p.typeCode, label: p.typeLabel }); }
    const org = byOrg.get(p.ein) ?? { ein: p.ein, rows: [], holders: [] };
    byOrg.set(p.ein, org);
    org.rows.push({ h: holderId.get(key)!, k: kindId.get(p.kind)!, t: typeId.get(p.typeCode)!, c: p.cents });
  }
  const orgs = [...byOrg.values()]
    .filter((o) => o.rows.some((r) => r.c > 0))
    .sort((a, b) => (a.ein < b.ein ? -1 : a.ein > b.ein ? 1 : 0))
    .map((o) => ({ ...o, holders: [...new Set(o.rows.filter((r) => r.c > 0).map((r) => r.h))] }));
  return { holders, holderKind, kinds, types, orgs };
}

type Tally = {
  cash: Float64Array; // per holder
  props: Float64Array;
  orgs: Float64Array; // organizations with cash above 0 at the holder (counted once per draw)
  kindCash: Float64Array;
  kindOrgs: Float64Array;
  typeCash: Float64Array;
  typeOrgs: Float64Array;
  totalCash: number;
  totalOrgs: number;
};

function tally(ix: Index, draw: readonly OrgBlock[]): Tally {
  const H = ix.holders.length, K = ix.kinds.length, T = ix.types.length;
  const t: Tally = {
    cash: new Float64Array(H), props: new Float64Array(H), orgs: new Float64Array(H),
    kindCash: new Float64Array(K), kindOrgs: new Float64Array(K), typeCash: new Float64Array(T), typeOrgs: new Float64Array(T),
    totalCash: 0, totalOrgs: draw.length,
  };
  for (const o of draw) {
    const kSeen = new Set<number>();
    const tSeen = new Set<number>();
    const hSeen = new Set<number>();
    for (const r of o.rows) {
      t.cash[r.h] += r.c;
      t.props[r.h] += 1;
      t.kindCash[r.k] += r.c;
      t.typeCash[r.t] += r.c;
      t.totalCash += r.c;
      if (r.c > 0) { hSeen.add(r.h); kSeen.add(r.k); tSeen.add(r.t); }
    }
    for (const h of hSeen) t.orgs[h] += 1;
    for (const k of kSeen) t.kindOrgs[k] += 1;
    for (const x of tSeen) t.typeOrgs[x] += 1;
  }
  return t;
}

function drawOrgs(ix: Index, rnd: () => number): OrgBlock[] {
  const n = ix.orgs.length;
  const out: OrgBlock[] = [];
  for (let i = 0; i < n; i++) out.push(ix.orgs[Math.floor(rnd() * n)]);
  return out;
}

const MEASURES: MeasureName[] = ["cash", "properties", "orgLinks"];

function measureValues(t: Tally, m: MeasureName): Float64Array {
  return m === "cash" ? t.cash : m === "properties" ? t.props : t.orgs;
}

function rangeOf(rows: readonly ReturnType<typeof concentrationOf>[], pick: (c: ReturnType<typeof concentrationOf>) => number): Range {
  return percentile95(rows.map(pick));
}

function concentrationWithRanges(ix: Index, resamples: number, rnd: () => number, measures: MeasureName[]): Record<MeasureName, Concentration> {
  const point = tally(ix, ix.orgs);
  const boots: Record<MeasureName, ReturnType<typeof concentrationOf>[]> = { cash: [], properties: [], orgLinks: [] };
  for (let r = 0; r < resamples; r++) {
    const t = tally(ix, drawOrgs(ix, rnd));
    for (const m of measures) boots[m].push(concentrationOf(measureValues(t, m)));
  }
  const out = {} as Record<MeasureName, Concentration>;
  for (const m of MEASURES) {
    const c = concentrationOf(measureValues(point, m));
    const b = boots[m];
    out[m] = {
      ...c,
      top1Range: b.length ? rangeOf(b, (x) => x.top1Share) : { lo: c.top1Share, hi: c.top1Share },
      top10Range: b.length ? rangeOf(b, (x) => x.top10Share) : { lo: c.top10Share, hi: c.top10Share },
      hhiRange: b.length ? rangeOf(b, (x) => x.hhi) : { lo: c.hhi, hi: c.hhi },
    };
  }
  return out;
}

const dollars = (c: number) => roundCents(c / 100);
const r4 = (x: number) => Math.round(x * 10000) / 10000;
const rr = (x: Range): Range => ({ lo: r4(x.lo), hi: r4(x.hi) });

function roundConc(c: Concentration): Concentration {
  return {
    ...c, top1Share: r4(c.top1Share), top10Share: r4(c.top10Share), hhi: r4(c.hhi), equivalentHolders: Math.round(c.equivalentHolders * 10) / 10, gini: r4(c.gini),
    top1Range: rr(c.top1Range), top10Range: rr(c.top10Range), hhiRange: rr(c.hhiRange),
  };
}

/** Only the people-check result matters here: true = may be published by name. Supplied by the caller (loader). */
export type NameCheck = (holder: string, kind: string) => boolean;

type Largest = { cents: number; p: Prop } | null;
function largest(props: readonly Prop[]): Largest {
  let best: Largest = null;
  for (const p of props) if (!best || p.cents > best.cents || (p.cents === best.cents && p.id < best.p.id)) best = { cents: p.cents, p };
  return best;
}

export function analyzeHolders(props: readonly Prop[], nameOk: NameCheck, resamples: number = HOLDER_RESAMPLES, seed: number = HOLDER_SEED): HolderResults {
  if (!props.some((p) => p.cents > 0)) throw new Error("analyzeHolders: no Confirmed cash properties to analyze");
  const keyAsWritten = (p: Prop) => p.holder;
  const ix = buildIndex(props, keyAsWritten);
  const ixMerged = buildIndex(props, (p) => companyKey(p.holder));
  const rnd = mulberry32(seed);

  // 1) The main bootstrap: one pass gives everything per holder, kind and type, so all ranges come from the same resamples.
  const point = tally(ix, ix.orgs);
  const H = ix.holders.length, K = ix.kinds.length, T = ix.types.length;
  const shareCashH: number[][] = Array.from({ length: H }, () => []);
  const topCash = new Float64Array(H);
  const topOrgs = new Float64Array(H);
  const shareKind: number[][] = Array.from({ length: K }, () => []);
  const shareKindOrgs: number[][] = Array.from({ length: K }, () => []);
  const shareType: number[][] = Array.from({ length: T }, () => []);
  const shareTypeOrgs: number[][] = Array.from({ length: T }, () => []);
  const conc: Record<MeasureName, ReturnType<typeof concentrationOf>[]> = { cash: [], properties: [], orgLinks: [] };
  const idx = Array.from({ length: H }, (_, i) => i);
  for (let r = 0; r < resamples; r++) {
    const t = tally(ix, drawOrgs(ix, rnd));
    for (const m of MEASURES) conc[m].push(concentrationOf(measureValues(t, m)));
    for (let h = 0; h < H; h++) shareCashH[h].push(t.totalCash > 0 ? t.cash[h] / t.totalCash : 0);
    // top 10 by dollars and by organizations touched (ties broken by holder id, so the run is repeatable)
    [...idx].sort((a, b) => t.cash[b] - t.cash[a] || a - b).slice(0, TOP_N).forEach((h) => { topCash[h] += 1; });
    [...idx].sort((a, b) => t.orgs[b] - t.orgs[a] || t.cash[b] - t.cash[a] || a - b).slice(0, TOP_N).forEach((h) => { topOrgs[h] += 1; });
    for (let k = 0; k < K; k++) { shareKind[k].push(t.totalCash > 0 ? t.kindCash[k] / t.totalCash : 0); shareKindOrgs[k].push(t.kindOrgs[k] / t.totalOrgs); }
    for (let x = 0; x < T; x++) { shareType[x].push(t.totalCash > 0 ? t.typeCash[x] / t.totalCash : 0); shareTypeOrgs[x].push(t.typeOrgs[x] / t.totalOrgs); }
  }

  const concentration = {} as Record<MeasureName, Concentration>;
  for (const m of MEASURES) {
    const c = concentrationOf(measureValues(point, m));
    const b = conc[m];
    concentration[m] = roundConc({
      ...c,
      top1Range: rangeOf(b, (x) => x.top1Share), top10Range: rangeOf(b, (x) => x.top10Share),
      hhiRange: rangeOf(b, (x) => x.hhi),
    });
  }
  const mergedRnd = mulberry32(seed + 1);
  const concentrationMergedNames = Object.fromEntries(
    Object.entries(concentrationWithRanges(ixMerged, resamples, mergedRnd, MEASURES)).map(([k, v]) => [k, roundConc(v)]),
  ) as Record<MeasureName, Concentration>;

  // 2) Property-level facts for the flags.
  const cashProps = props.filter((p) => p.cents > 0);
  const totalCents = cashProps.reduce((s, p) => s + p.cents, 0);
  const orgsWithCash = new Set(cashProps.map((p) => p.ein));
  const byHolderProps = new Map<string, Prop[]>();
  for (const p of props) (byHolderProps.get(p.holder) ?? byHolderProps.set(p.holder, []).get(p.holder)!).push(p);

  // 3) Holder rows: top 10 by dollars plus top 10 by organizations touched, plus anything the resamples often put in a top 10.
  const order = (a: number, b: number) => point.cash[b] - point.cash[a] || a - b;
  const byCash = [...idx].sort(order);
  const byOrgs = [...idx].sort((a, b) => point.orgs[b] - point.orgs[a] || order(a, b));
  // insights.json ranks only holders whose names pass the people check, so its top 15 can reach past ours: include the same list.
  const eligible = (h: number) => nameOk(ix.holders[h], ix.holderKind[h]);
  const chosen = new Set<number>([...byCash.slice(0, TOP_N + 5), ...byOrgs.slice(0, TOP_N), ...byCash.filter(eligible).slice(0, TOP_N + 5)]);
  const rankOf = new Map(byCash.map((h, i) => [h, i + 1]));
  const nameFor = (h: number) => (nameOk(ix.holders[h], ix.holderKind[h]) ? displayName(byHolderProps.get(ix.holders[h])![0]) : null);
  const topHolders: HolderRow[] = [...chosen].sort(order).map((h) => {
    const hp = byHolderProps.get(ix.holders[h])!;
    const big = largest(hp)!;
    const cashC = point.cash[h];
    const largestShare = cashC > 0 ? big.cents / cashC : 0;
    return {
      rank: rankOf.get(h)!,
      name: nameFor(h),
      kind: ix.holderKind[h],
      properties: hp.length,
      orgs: point.orgs[h],
      cash: dollars(cashC),
      shareOfCash: r4(cashC / point.totalCash),
      shareOfCashRange: rr(percentile95(shareCashH[h])),
      shareOfOrgs: r4(point.orgs[h] / point.totalOrgs),
      inTop10ByCash: r4(topCash[h] / resamples),
      inTop10ByOrgs: r4(topOrgs[h] / resamples),
      largestPropertyShare: r4(largestShare),
      largestPropertyCash: dollars(big.cents),
      oneProperty: hp.length >= 2 && largestShare > ONE_PROPERTY_ABOVE,
      singleProperty: hp.length === 1,
      cashWithoutLargest: dollars(cashC - big.cents),
    };
  });

  // 4) Kind and type tables (hidden when fewer than 5 organizations).
  const groupRows = (
    kind: "kind" | "type", labels: { id: string; label: string }[], cashArr: Float64Array, orgsArr: Float64Array,
    shareCash: number[][], shareOrgs: number[][],
  ): GroupRow[] => labels.map((g, i) => {
    const members = props.filter((p) => (kind === "kind" ? p.kind === g.id : p.typeCode === g.id));
    const holdersHere = new Set(members.map((p) => p.holder));
    const big = largest(members);
    const orgsN = orgsArr[i];
    const hidden = orgsN > 0 && orgsN < HOLDER_SUPPRESS_BELOW;
    const cashC = cashArr[i];
    const perHolder = new Map<string, number>();
    for (const p of members) perHolder.set(p.holder, (perHolder.get(p.holder) ?? 0) + p.cents);
    const topHolderCash = Math.max(0, ...perHolder.values());
    const row: GroupRow = {
      id: g.id, label: g.label, holders: holdersHere.size,
      properties: members.length, orgs: orgsN, cash: dollars(cashC),
      shareOfCash: r4(cashC / point.totalCash), shareOfCashRange: rr(percentile95(shareCash[i])),
      shareOfOrgs: r4(orgsN / point.totalOrgs), shareOfOrgsRange: rr(percentile95(shareOrgs[i])),
      largestPropertyShare: big && cashC > 0 ? r4(big.cents / cashC) : null,
      largestPropertyCash: big && cashC > 0 ? dollars(big.cents) : null,
      oneProperty: !!big && cashC > 0 && members.length >= 2 && big.cents / cashC > ONE_PROPERTY_ABOVE,
      largestHolderShare: cashC > 0 ? r4(topHolderCash / cashC) : null,
      cashWithoutLargest: big ? dollars(cashC - big.cents) : null,
      suppressed: false,
    };
    return hidden
      ? { ...row, properties: null, orgs: null, cash: null, shareOfCash: null, shareOfCashRange: null, shareOfOrgs: null, shareOfOrgsRange: null,
          largestPropertyShare: null, largestPropertyCash: null, oneProperty: false, largestHolderShare: null, cashWithoutLargest: null, suppressed: true }
      : row;
  }).sort((a, b) => (b.cash ?? -1) - (a.cash ?? -1) || a.id.localeCompare(b.id));

  const kindLabels = ix.kinds.map((k) => ({ id: k, label: k }));
  const byKind = groupRows("kind", kindLabels, point.kindCash, point.kindOrgs, shareKind, shareKindOrgs);
  const byType = groupRows("type", ix.types, point.typeCash, point.typeOrgs, shareType, shareTypeOrgs);

  // Kind x type: only the types with the most dollars get a column; a cell with 1 to 4 organizations is hidden.
  const shownTypes = byType.filter((t) => !t.suppressed).slice(0, 6).map((t) => ({ id: t.id, label: t.label }));
  const cells: KindTypeCell[] = [];
  let hiddenCells = 0;
  for (const k of byKind.map((g) => g.id)) {
    for (const t of shownTypes) {
      const m = props.filter((p) => p.kind === k && p.typeCode === t.id);
      const orgsN = new Set(m.filter((p) => p.cents > 0).map((p) => p.ein)).size;
      if (orgsN > 0 && orgsN < HOLDER_SUPPRESS_BELOW) { hiddenCells += 1; cells.push({ kind: k, type: t.id, orgs: null, cash: null, properties: null }); continue; }
      cells.push({ kind: k, type: t.id, orgs: orgsN, cash: dollars(m.reduce((s, p) => s + p.cents, 0)), properties: m.length });
    }
  }

  // 5) One property drives it: remove the single largest property and look again.
  const big = largest(props)!;
  const without = props.filter((p) => p.id !== big.p.id);
  const ixWithout = buildIndex(without, keyAsWritten);
  const pointWithout = tally(ixWithout, ixWithout.orgs);
  const wRnd = mulberry32(seed + 2);
  const wBoot: ReturnType<typeof concentrationOf>[] = [];
  for (let r = 0; r < resamples; r++) wBoot.push(concentrationOf(tally(ixWithout, drawOrgs(ixWithout, wRnd)).cash));
  const wc = concentrationOf(pointWithout.cash);
  const withoutConc = roundConc({
    ...wc, top1Range: rangeOf(wBoot, (x) => x.top1Share), top10Range: rangeOf(wBoot, (x) => x.top10Share),
    hhiRange: rangeOf(wBoot, (x) => x.hhi),
  });
  const topAfter = [...Array(ixWithout.holders.length).keys()].sort((a, b) => pointWithout.cash[b] - pointWithout.cash[a] || a - b)[0];
  const holderRow = (key: string) => {
    const p = byHolderProps.get(key)![0];
    return nameOk(key, p.kind) ? displayName(p) : null;
  };
  const topBefore = byCash[0];

  const flags: HolderResults["flags"] = [];
  for (const g of byKind) if (g.oneProperty && g.largestPropertyShare !== null) flags.push({ id: g.id, where: "holder kind", label: g.label, share: g.largestPropertyShare, propertyCash: g.largestPropertyCash ?? 0 });
  for (const g of byType) if (g.oneProperty && g.largestPropertyShare !== null) flags.push({ id: g.id, where: "property type", label: g.label, share: g.largestPropertyShare, propertyCash: g.largestPropertyCash ?? 0 });
  for (const h of topHolders) if (h.oneProperty) flags.push({ id: h.name ?? `rank-${h.rank}`, where: "holder", label: h.name ?? "(name withheld)", share: h.largestPropertyShare, propertyCash: h.largestPropertyCash });

  return {
    totals: {
      properties: props.length, orgs: orgsWithCash.size, cash: dollars(totalCents), holders: new Set(cashProps.map((p) => p.holder)).size,
      holdersPerCompanyName: new Set(cashProps.map((p) => companyKey(p.holder))).size,
    },
    concentration,
    concentrationMergedNames,
    withoutLargestProperty: {
      removed: { cash: dollars(big.cents), typeLabel: big.p.typeLabel, kind: big.p.kind, shareOfAllCash: r4(big.cents / totalCents) },
      concentration: withoutConc,
      topHolderBefore: { name: nameFor(topBefore), cash: dollars(point.cash[topBefore]) },
      topHolderAfter: { name: holderRow(ixWithout.holders[topAfter]), cash: dollars(pointWithout.cash[topAfter]) },
    },
    topHolders,
    byKind,
    byType,
    kindByType: { types: shownTypes, cells, hiddenCells },
    flags,
  };
}

/** The holder name as the State wrote it, with spaces tidied (the same cleaning insights.json uses). */
function displayName(p: Prop): string {
  return p.holder;
}

export type { Interval };
