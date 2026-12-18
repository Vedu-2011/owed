// /explore: turns the published aggregate files into one small table per view. Server only (reads files).
// Aggregates only: no raw rows, no organization names, no holder names. Hidden cells (fewer than 5 organizations) stay hidden.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";

export const VIEW_IDS = ["size", "age", "field", "county", "type", "holder"] as const;
export type ViewId = (typeof VIEW_IDS)[number];
export const DEFAULT_VIEW: ViewId = "size";

export const SORT_KEYS = ["label", "base", "count", "dollars", "measure"] as const;
export type SortKey = (typeof SORT_KEYS)[number];
export type SortDir = "asc" | "desc";
/** Which columns each view has (the address may only sort by one of these). */
export const VIEW_COLUMNS: Record<ViewId, readonly SortKey[]> = {
  size: ["label", "base", "count", "dollars", "measure"],
  age: ["label", "base", "count", "dollars", "measure"],
  field: ["label", "base", "count", "dollars", "measure"],
  county: ["label", "count", "dollars"],
  type: ["label", "count", "dollars", "measure"],
  holder: ["label", "count", "dollars", "measure"],
};
/** Counts of 1 to 4 groups are hidden, the same rule as the published research files. */
export const SUPPRESS_BELOW = 5;
export interface Sort { key: SortKey | null; dir: SortDir }

/** "per1000" = Confirmed groups per 1,000 on the IRS list (Wilson range). "percent" = share of all Confirmed dollars (bootstrap range). */
export type MeasureUnit = "per1000" | "percent" | null;

export interface ExploreRow {
  /** The id in the source file (used to look up the Spanish label and the holder kind). */
  id: string;
  label: string;
  base: number | null;
  count: number | null;
  dollars: number | null;
  measure: number | null;
  lo: number | null;
  hi: number | null;
  /** Fewer than 5 organizations: the numbers are not shown. */
  hidden: boolean;
  /** "One payment is most of this row": share 0–1 and dollars of the biggest single payment. */
  oneProperty: { share: number; dollars: number } | null;
}

export interface ExploreTable {
  view: ViewId;
  unit: MeasureUnit;
  columns: readonly SortKey[];
  rows: ExploreRow[];
  /** Rows left out because they are hidden (fewer than 5 organizations) and have nothing to show. */
  hiddenLeftOut: number;
  /** Date of the State file the numbers come from, "YYYY-MM-DD". */
  fileDate: string | null;
  /** How many times the bootstrap counted again (holder views only). */
  resamples: number | null;
}

// ---------- reading ----------
function readJson(file: string): unknown {
  if (!existsSync(file)) return null;
  try { return JSON.parse(readFileSync(file, "utf8")); } catch { return null; }
}

const Range = z.number().nullable();
const CellZ = z.object({
  id: z.string(), label: z.string(), orgs: z.number(), confirmed: z.number().nullable(), dollars: z.number().nullable(),
  rate: z.number().nullable(), rateLo: Range, rateHi: Range, suppressed: z.boolean(),
});
const LeftBehindZ = z.object({
  dataDates: z.object({ controllerFile: z.string() }),
  partitions: z.array(z.object({ id: z.string(), cells: z.array(CellZ) })),
});
const HolderGroupZ = z.object({
  id: z.string(), label: z.string(), orgs: z.number().nullable(), cash: z.number().nullable(), suppressed: z.boolean(),
  shareOfCash: z.number().nullable(), shareOfCashRange: z.object({ lo: z.number(), hi: z.number() }).nullable(),
  largestPropertyShare: z.number().nullable(), largestPropertyCash: z.number().nullable(), oneProperty: z.boolean().nullable(),
});
const HoldersZ = z.object({
  dataDates: z.object({ controllerFile: z.string() }),
  reproduce: z.object({ bootstrapResamples: z.number() }),
  byKind: z.array(HolderGroupZ), byType: z.array(HolderGroupZ),
});
const PlacesZ = z.object({
  fileDate: z.string(),
  places: z.array(z.object({ slug: z.string(), name: z.string(), kind: z.string(), confirmedDollars: z.number(), confirmedOrgCount: z.number() })),
});

const roundTo = (x: number, digits: number) => { const f = 10 ** digits; return Math.round(x * f) / f; };
const nullish = (n: number | null | undefined) => n === null || n === undefined;

function hiddenRow(id: string, label: string, base: number | null): ExploreRow {
  return { id, label, base, count: null, dollars: null, measure: null, lo: null, hi: null, hidden: true, oneProperty: null };
}

function fromLeftBehind(dir: string, partition: string, view: ViewId): ExploreTable | null {
  const parsed = LeftBehindZ.safeParse(readJson(path.join(dir, "research", "left-behind.json")));
  if (!parsed.success) return null;
  const part = parsed.data.partitions.find((p) => p.id === partition);
  if (!part) return null;
  const rows = part.cells.map((c): ExploreRow => {
    if (c.suppressed || nullish(c.confirmed) || nullish(c.rate)) return hiddenRow(c.id, c.label, c.orgs);
    return {
      id: c.id, label: c.label, base: c.orgs, count: c.confirmed, dollars: c.dollars,
      measure: roundTo(c.rate * 1000, 3), lo: nullish(c.rateLo) ? null : roundTo(c.rateLo * 1000, 3), hi: nullish(c.rateHi) ? null : roundTo(c.rateHi * 1000, 3),
      hidden: false, oneProperty: null,
    };
  });
  return { view, unit: "per1000", columns: VIEW_COLUMNS[view], rows, hiddenLeftOut: 0, fileDate: parsed.data.dataDates.controllerFile, resamples: null };
}

function fromHolders(dir: string, which: "byKind" | "byType", view: ViewId): ExploreTable | null {
  const parsed = HoldersZ.safeParse(readJson(path.join(dir, "research", "holders.json")));
  if (!parsed.success) return null;
  const all = parsed.data[which];
  const rows = all.filter((g) => !g.suppressed && g.orgs !== null && g.cash !== null && g.shareOfCash !== null).map((g): ExploreRow => ({
    id: g.id, label: g.label, base: null, count: g.orgs, dollars: g.cash,
    measure: roundTo((g.shareOfCash ?? 0) * 100, 2), lo: g.shareOfCashRange ? roundTo(g.shareOfCashRange.lo * 100, 2) : null, hi: g.shareOfCashRange ? roundTo(g.shareOfCashRange.hi * 100, 2) : null,
    hidden: false,
    oneProperty: g.oneProperty && g.largestPropertyShare !== null && g.largestPropertyCash !== null ? { share: g.largestPropertyShare, dollars: g.largestPropertyCash } : null,
  }));
  // A hidden kind keeps its row (so the reader sees it exists); the many hidden property types are counted instead.
  const hiddenRows = all.filter((g) => g.suppressed);
  const keepHidden = which === "byKind" ? hiddenRows.map((g) => hiddenRow(g.id, g.label, null)) : [];
  return {
    view, unit: "percent", columns: VIEW_COLUMNS[view], rows: [...rows, ...keepHidden],
    hiddenLeftOut: which === "byKind" ? 0 : hiddenRows.length, fileDate: parsed.data.dataDates.controllerFile, resamples: parsed.data.reproduce.bootstrapResamples,
  };
}

function fromPlaces(dir: string): ExploreTable | null {
  const parsed = PlacesZ.safeParse(readJson(path.join(dir, "places", "index.json")));
  if (!parsed.success) return null;
  const rows = parsed.data.places.filter((p) => p.kind === "county").map((p): ExploreRow =>
    p.confirmedOrgCount > 0 && p.confirmedOrgCount < SUPPRESS_BELOW
      ? hiddenRow(p.slug, p.name, null)
      : { id: p.slug, label: p.name, base: null, count: p.confirmedOrgCount, dollars: p.confirmedDollars, measure: null, lo: null, hi: null, hidden: false, oneProperty: null },
  );
  return { view: "county", unit: null, columns: VIEW_COLUMNS.county, rows, hiddenLeftOut: 0, fileDate: parsed.data.fileDate, resamples: null };
}

/** One view's table, or null when its data file is missing or not the shape we expect. */
export function loadTable(dir: string, view: ViewId): ExploreTable | null {
  switch (view) {
    case "size": return fromLeftBehind(dir, "size-income", view);
    case "age": return fromLeftBehind(dir, "age", view);
    case "field": return fromLeftBehind(dir, "field", view);
    case "county": return fromPlaces(dir);
    case "type": return fromHolders(dir, "byType", view);
    case "holder": return fromHolders(dir, "byKind", view);
  }
}

// ---------- the address (works without JS) ----------
export function parseView(v: unknown): ViewId {
  const s = Array.isArray(v) ? v[0] : v;
  return (VIEW_IDS as readonly string[]).includes(s as string) ? (s as ViewId) : DEFAULT_VIEW;
}

/** The order a view opens in when nobody picked one: size and age read best in their natural order, the rest by dollars. */
export function defaultSort(view: ViewId): Sort {
  return view === "size" || view === "age" ? { key: null, dir: "asc" } : { key: "dollars", dir: "desc" };
}

export function parseSort(view: ViewId, key: unknown, dir: unknown): Sort {
  const k = Array.isArray(key) ? key[0] : key;
  const d = Array.isArray(dir) ? dir[0] : dir;
  if (!(VIEW_COLUMNS[view] as readonly string[]).includes(k as string)) return defaultSort(view);
  return { key: k as SortKey, dir: d === "asc" ? "asc" : "desc" };
}

/** Rows in the chosen order. Hidden rows and empty cells always go last, whatever the direction. Returns a new list. */
export function sortRows(rows: readonly ExploreRow[], sort: Sort): ExploreRow[] {
  if (!sort.key) return [...rows];
  const key = sort.key;
  const sign = sort.dir === "asc" ? 1 : -1;
  const value = (r: ExploreRow): number | string | null => (key === "label" ? r.label : r.hidden && key !== "base" ? null : r[key]);
  return rows
    .map((r, i) => ({ r, i, v: value(r) }))
    .sort((a, b) => {
      if (a.v === null && b.v === null) return a.i - b.i;
      if (a.v === null) return 1;
      if (b.v === null) return -1;
      const c = typeof a.v === "string" && typeof b.v === "string" ? a.v.localeCompare(b.v, "en") : (a.v as number) - (b.v as number);
      return c === 0 ? a.i - b.i : c * sign;
    })
    .map((x) => x.r);
}

export function exploreHref(base: string, view: ViewId, sort: Sort | null): string {
  const q = new URLSearchParams({ view });
  if (sort?.key) { q.set("sort", sort.key); q.set("dir", sort.dir); }
  return `${base}?${q.toString()}`;
}

/** Clicking a column: the first click sorts it (text A to Z, numbers biggest first); a second click flips it. */
export function nextSort(current: Sort, key: SortKey): Sort {
  if (current.key === key) return { key, dir: current.dir === "asc" ? "desc" : "asc" };
  return { key, dir: key === "label" ? "asc" : "desc" };
}

// ---------- CSV ----------
const CSV_HEADER = ["view", "label", "organizations_on_irs_list", "organizations_with_confirmed_money", "dollars", "measure", "range_low", "range_high", "measure_unit", "hidden"] as const;

/** A cell that spreadsheets would run as a formula gets a leading apostrophe; quotes, commas and line breaks are escaped. */
export function csvCell(value: string | number | boolean | null): string {
  if (value === null) return "";
  let s = String(value);
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function tableToCsv(table: ExploreTable, sorted: readonly ExploreRow[]): string {
  const unit = table.unit ?? "";
  const lines = sorted.map((r) => [
    table.view, r.label, r.base, r.count, r.dollars === null ? null : r.dollars.toFixed(2), r.measure, r.lo, r.hi, r.measure === null ? "" : unit, r.hidden,
  ].map((v) => csvCell(v as string | number | boolean | null)).join(","));
  return [CSV_HEADER.join(","), ...lines].join("\r\n") + "\r\n";
}
