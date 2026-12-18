// /research "Who is left behind?": the three findings, the size chart rows, the detection note and the citation,
// all computed from public-data/live/research/left-behind.json and CITATION.cff. No number is typed by hand.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { LeftBehind } from "@/lib/ui/research";

interface Range { value: number; lo: number; hi: number }
export interface FindingNumbers {
  all: { rate: number; confirmed: number; orgs: number };
  size: { top: Range; topOrgs: number; topConfirmed: number; bottomRate: number; timesAll: number; timesBottom: number; odds: Range };
  age: { oldRate: number; newRate: number; oldOdds: Range; oddsTeens: Range; oddsNew: Range };
  health: { rate: number; confirmed: number; orgs: number; groups: number; isHighest: boolean; odds: Range; topOrgShare: number | null };
  detection: { movedOdds: Range | null; sharedNameOdds: Range | null; publishedOrgs: number; upperBoundOrgs: number | null };
}
export interface BandRow { id: string; label: string; orgs: number; confirmed: number; rate: number; lo: number; hi: number }

function cell(d: LeftBehind, partition: string, id: string) {
  const c = d.partitions.find((p) => p.id === partition)?.cells.find((x) => x.id === id);
  return c && !c.suppressed && c.rate !== null && c.rateLo !== null && c.rateHi !== null && c.confirmed !== null ? c : null;
}

function term(d: LeftBehind, model: string, test: (label: string) => boolean): Range | null {
  const t = d.models?.find((m) => m.id === model && m.converged)?.terms.find((x) => test(x.label));
  return t ? { value: t.oddsRatio, lo: t.oddsLo, hi: t.oddsHi } : null;
}

/** Income bands 0 to 9, in order, for the chart. A band that is hidden is left out (never guessed). */
export function sizeBands(d: LeftBehind): BandRow[] {
  const cells = d.partitions.find((p) => p.id === "size-income")?.cells ?? [];
  return cells.flatMap((c) =>
    c.suppressed || c.rate === null || c.rateLo === null || c.rateHi === null || c.confirmed === null
      ? []
      : [{ id: c.id, label: c.label, orgs: c.orgs, confirmed: c.confirmed, rate: c.rate, lo: c.rateLo, hi: c.rateHi }],
  );
}

/** Null when any piece the three findings need is missing or hidden: the page then shows only the tables. */
export function findingNumbers(d: LeftBehind): FindingNumbers | null {
  const top = cell(d, "size-income", "9");
  const bottom = cell(d, "size-income", "0");
  const old = cell(d, "age", "pre1950");
  const fresh = cell(d, "age", "2020s");
  const health = cell(d, "field", "E");
  const sizeOdds = term(d, "primary", (l) => l === "$50 million or more");
  const oldOdds = term(d, "primary", (l) => l === "Ruled exempt before 1950");
  const oddsTeens = term(d, "primary", (l) => l === "2010s");
  const oddsNew = term(d, "primary", (l) => l === "2020 to 2026");
  const healthOdds = term(d, "primary", (l) => l.startsWith("Health care"));
  if (!top || !bottom || !old || !fresh || !health || !sizeOdds || !oldOdds || !oddsTeens || !oddsNew || !healthOdds) return null;
  if (bottom.rate === 0 || d.headline.rate === 0) return null;
  const fieldRates = (d.partitions.find((p) => p.id === "field")?.cells ?? []).flatMap((c) => (c.suppressed || c.rate === null ? [] : [c.rate]));
  return {
    all: { rate: d.headline.rate, confirmed: d.headline.confirmedOrgs, orgs: d.headline.orgs },
    size: {
      top: { value: top.rate!, lo: top.rateLo!, hi: top.rateHi! }, topOrgs: top.orgs, topConfirmed: top.confirmed!,
      bottomRate: bottom.rate!, timesAll: top.rate! / d.headline.rate, timesBottom: top.rate! / bottom.rate!, odds: sizeOdds,
    },
    age: { oldRate: old.rate!, newRate: fresh.rate!, oldOdds, oddsTeens, oddsNew },
    health: {
      rate: health.rate!, confirmed: health.confirmed!, orgs: health.orgs, groups: fieldRates.length,
      isHighest: health.rate! >= Math.max(...fieldRates), odds: healthOdds, topOrgShare: health.topOrgShare ?? null,
    },
    detection: {
      movedOdds: term(d, "moved", (l) => l.startsWith("IRS address changed")),
      sharedNameOdds: term(d, "shared-name", (l) => l.startsWith("Shares its exact name")),
      publishedOrgs: d.sensitivity?.find((s) => s.id === "published")?.hits ?? d.headline.confirmedOrgs,
      upperBoundOrgs: d.sensitivity?.find((s) => s.id === "upper-bound")?.hits ?? null,
    },
  };
}

// ---------- CITATION.cff ----------
export interface Citation { authors: string; year: string; title: string; version: string; url: string; repo: string; released: string }

/** Reads the few fields the cite box needs from CITATION.cff. Null when the file is missing or a field is not there. */
export function parseCitation(text: string): Citation | null {
  const top = (key: string) => new RegExp(`^${key}:\\s*"?([^"\\n]+?)"?\\s*$`, "m").exec(text)?.[1] ?? null;
  const family = /family-names:\s*"?([^"\n]+?)"?\s*$/m.exec(text)?.[1];
  const given = /given-names:\s*"?([^"\n]+?)"?\s*$/m.exec(text)?.[1];
  const title = top("title");
  const released = top("date-released");
  const version = top("version");
  const url = top("url");
  if (!family || !given || !title || !released || !version || !url) return null;
  return {
    authors: `${family}, ${given[0]}.`, year: released.slice(0, 4), title, version, url, released,
    repo: top("repository-code") ?? url,
  };
}

export function readCitation(file = path.join(process.cwd(), "CITATION.cff")): Citation | null {
  return existsSync(file) ? parseCitation(readFileSync(file, "utf8")) : null;
}
