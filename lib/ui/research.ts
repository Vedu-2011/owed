// /research: everything the page reads, in one place. Server only (reads files).
// Rule: every number on the page comes from a data file. When a file another lane makes is not there yet
// (download pack, validation report, left-behind analysis), the loader returns null and the page says "coming soon".
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { DATA_DIR } from "@/lib/ui/data";
import { loadBench, loadFresh, loadStreetFold } from "@/components/method/bench";

const ROOT = process.cwd();

// ---------- Wilson 95% range ----------
export const Z95 = 1.959963984540054;

/** Wilson score interval for k successes out of n, as fractions 0–1. Null when n is 0. */
export function wilson(k: number, n: number, z = Z95): { p: number; lo: number; hi: number } | null {
  if (!Number.isInteger(k) || !Number.isInteger(n) || n <= 0 || k < 0 || k > n) return null;
  const p = k / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / denom;
  return { p, lo: Math.max(0, center - half), hi: Math.min(1, center + half) };
}

// ---------- Accuracy checks ----------
export interface AccuracyCheck {
  id: "first" | "fresh" | "street" | "gf";
  date: string; // as written in the source
  /** Pairs the reviewers read in this check (Confirmed only). */
  shown: number;
  same: number;
  different: number;
  cantTell: number;
  /** Reviewers agreed on this many of `agreeOf` pairs; null when the source does not say. */
  agree: number | null;
  agreeOf: number | null;
  beforeFix: boolean;
  /** Where the counts are written down. */
  source: string;
}

/**
 * The newest check (Dec 17, on the Dec 16 State file) is written in docs/DATA-NOTES.md, not in bench/results.json.
 * tests/ui/research.test.ts checks these counts are still in that file.
 */
export const GF_CHECK: AccuracyCheck = {
  id: "gf", date: "December 17, 2026", shown: 100, same: 100, different: 0, cantTell: 0, agree: 100, agreeOf: 100,
  beforeFix: false, source: "docs/DATA-NOTES.md, Fresh accuracy check: 100 new random Confirmed pairs (Dec 17 2026)",
};

/** Agreement percent like "95.0" back to a count of pairs. Null when it does not land on a whole pair. */
function agreeCount(percent: string, of: number): number | null {
  const n = Math.round((Number(percent) / 100) * of);
  return Number.isFinite(n) && Math.abs((n / of) * 100 - Number(percent)) < 0.05 ? n : null;
}

/** Every Confirmed accuracy check so far, oldest first. Reads bench/results.json; skips a part that is missing. */
export function accuracyChecks(benchFile?: string): AccuracyCheck[] {
  const out: AccuracyCheck[] = [];
  const first = loadBench(benchFile);
  if (first) {
    out.push({
      id: "first", date: first.date, shown: first.confirmedShown, same: first.confirmedRight,
      different: first.misses.filter((m) => m.ourTier === "confirmed" && m.label === "different").length,
      cantTell: first.misses.filter((m) => m.ourTier === "confirmed" && m.label === "cant_tell").length,
      agree: first.context ? agreeCount(first.context.agreementPercent, first.pairs) : null,
      agreeOf: first.context ? first.pairs : null,
      beforeFix: first.context?.scoredBeforeFix ?? true, source: "bench/results.json (previous)",
    });
  }
  const fresh = loadFresh(benchFile);
  if (fresh) {
    const c = fresh.confirmed;
    out.push({
      id: "fresh", date: fresh.date, shown: c.shown, same: c.right, different: c.different, cantTell: c.cantTell,
      agree: agreeCount(fresh.agreementPercent, fresh.pairs), agreeOf: fresh.pairs, beforeFix: false, source: "bench/results.json (fresh)",
    });
  }
  const street = loadStreetFold(benchFile);
  if (street) {
    out.push({
      id: "street", date: street.date, shown: street.checked, same: street.same, different: street.different, cantTell: street.cantTell,
      agree: null, agreeOf: null, beforeFix: false, source: "bench/results.json (streetFold)",
    });
  }
  out.push(GF_CHECK);
  return out;
}

/** Precision = same ÷ (same + different), with its Wilson range. Can't-tell pairs are left out of both. */
export function precision(c: AccuracyCheck) {
  return wilson(c.same, c.same + c.different);
}

// ---------- Headline facts ----------
const InsightsLite = z.object({
  fileDate: z.string(), irsDate: z.string(),
  totals: z.object({ cash: z.number(), properties: z.number().int(), groups: z.number().int() }),
});
const PipelineLite = z.object({
  stateRows: z.number().int(), stateProperties: z.number().int(), irsGroups: z.number().int(),
  pairsScored: z.number().int(), pairsIfAll: z.number().int(),
  tiers: z.object({ confirmed: z.number().int(), likely: z.number().int(), cantTell: z.number().int() }),
  twice: z.object({ onlyInFirst: z.number().int(), onlyInSecond: z.number().int() }).optional(),
  groupRows: z.number().int().optional(), ownerRowsMatched: z.number().int().optional(),
  heldBack: z.object({ groups: z.number().int(), confirmed: z.number().int() }).optional(),
  published: z.object({
    confirmedProperties: z.number().int(), confirmedGroups: z.number().int(), groupsWithCash: z.number().int(), likelyProperties: z.number().int(),
  }).optional(),
});
export type ResearchFacts = z.infer<typeof InsightsLite> & { pipeline: z.infer<typeof PipelineLite> | null };

function readJsonSafe(file: string): unknown {
  try {
    return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  } catch {
    return null;
  }
}

export function readResearchFacts(dir = DATA_DIR): ResearchFacts | null {
  const ins = InsightsLite.safeParse(readJsonSafe(path.join(dir, "insights.json")));
  if (!ins.success) return null;
  const pipe = PipelineLite.safeParse(readJsonSafe(path.join(dir, "pipeline.json")));
  return { ...ins.data, pipeline: pipe.success ? pipe.data : null };
}

// ---------- Downloads ----------
export type DownloadId = "paper" | "report" | "confirmed" | "groups" | "likely" | "codebook" | "validation" | "reproduce" | "citation" | "sums";

/** The files the page offers, and where each may be found (first one that exists wins). Nothing else can be served. */
export const DOWNLOADS: ReadonlyArray<{ id: DownloadId; file: string; type: string; places: (dir: string) => string[] }> = [
  { id: "paper", file: "PAPER.pdf", type: "application/pdf", places: () => [path.join(ROOT, "docs", "gf", "PAPER.pdf")] },
  { id: "report", file: "REPORT.md", type: "text/markdown; charset=utf-8", places: () => [path.join(ROOT, "analysis", "REPORT.md")] },
  { id: "confirmed", file: "confirmed.csv", type: "text/csv; charset=utf-8", places: (d) => [path.join(d, "download", "confirmed.csv")] },
  { id: "groups", file: "groups.csv", type: "text/csv; charset=utf-8", places: (d) => [path.join(d, "download", "groups.csv")] },
  { id: "likely", file: "likely.csv", type: "text/csv; charset=utf-8", places: (d) => [path.join(d, "download", "likely.csv")] },
  { id: "codebook", file: "CODEBOOK.md", type: "text/markdown; charset=utf-8", places: (d) => [path.join(d, "download", "CODEBOOK.md")] },
  { id: "validation", file: "VALIDATION.md", type: "text/markdown; charset=utf-8",
    places: (d) => [path.join(d, "download", "VALIDATION.md"), path.join(ROOT, "docs", "VALIDATION.md")] },
  { id: "reproduce", file: "REPRODUCE.md", type: "text/markdown; charset=utf-8",
    places: (d) => [path.join(d, "download", "REPRODUCE.md"), path.join(ROOT, "docs", "REPRODUCE.md"), path.join(ROOT, "REPRODUCE.md")] },
  { id: "citation", file: "CITATION.cff", type: "text/plain; charset=utf-8",
    places: (d) => [path.join(d, "download", "CITATION.cff"), path.join(ROOT, "CITATION.cff")] },
  { id: "sums", file: "SHA256SUMS.txt", type: "text/plain; charset=utf-8", places: (d) => [path.join(d, "download", "SHA256SUMS.txt")] },
];

export interface DownloadFile { id: DownloadId; file: string; href: string; bytes: number; sha256: string | null }

/** Where a download lives on disk, or null. Only names in DOWNLOADS are ever looked up. */
export function downloadPath(file: string, dir = DATA_DIR): { path: string; type: string } | null {
  const d = DOWNLOADS.find((x) => x.file === file);
  if (!d) return null;
  const hit = d.places(dir).find((p) => existsSync(p) && statSync(p).isFile());
  return hit ? { path: hit, type: d.type } : null;
}

/** "sha  name" lines (sha256sum format) → name → sha. */
export function parseSums(text: string): Map<string, string> {
  const m = new Map<string, string>();
  for (const line of text.split(/\r?\n/)) {
    const hit = /^([a-f0-9]{64})\s+\*?(.+)$/i.exec(line.trim());
    if (hit) m.set(path.basename(hit[2].trim()), hit[1].toLowerCase());
  }
  return m;
}

/** Every offered file with its size and SHA-256 (from SHA256SUMS.txt when listed). Missing files are left out. */
export function listDownloads(dir = DATA_DIR): DownloadFile[] {
  const sumsAt = downloadPath("SHA256SUMS.txt", dir);
  const sums = sumsAt ? parseSums(readFileSync(sumsAt.path, "utf8")) : new Map<string, string>();
  return DOWNLOADS.flatMap((d) => {
    const at = downloadPath(d.file, dir);
    if (!at) return [];
    return [{ id: d.id, file: d.file, href: `/research/download/${d.file}`, bytes: statSync(at.path).size, sha256: sums.get(d.file) ?? null }];
  });
}

// ---------- Who is left behind (gf3's aggregates) ----------
const num = z.number().finite();
const CellZ = z.object({
  id: z.string(), label: z.string(), orgs: z.number().int().nonnegative(),
  confirmed: z.number().int().nonnegative().nullable(),
  rate: num.nullable(), rateLo: num.nullable(), rateHi: num.nullable(),
  suppressed: z.boolean(),
  topOrgShare: num.nullable().optional(),
});
const PartitionZ = z.object({ id: z.string(), title: z.string(), note: z.string().optional(), cells: z.array(CellZ) });
const TermZ = z.object({ label: z.string(), reference: z.string(), oddsRatio: num, oddsLo: num, oddsHi: num, plain: z.string().optional() });
const ModelZ = z.object({ id: z.string(), title: z.string(), n: z.number().int(), events: z.number().int(), converged: z.boolean(), terms: z.array(TermZ) });
export const LeftBehindZ = z.object({
  title: z.string(),
  dataDates: z.object({ controllerFile: z.string(), irsFile: z.string() }),
  disclosure: z.string(),
  reproduce: z.object({ command: z.string(), seed: z.number().int() }),
  headline: z.object({ orgs: z.number().int().positive(), confirmedOrgs: z.number().int().nonnegative(), rate: num, rateLo: num, rateHi: num }),
  partitions: z.array(PartitionZ),
  models: z.array(ModelZ).optional(),
  sensitivity: z.array(z.object({ id: z.string(), hits: z.number().int().nonnegative() })).optional(),
});
export type LeftBehind = z.infer<typeof LeftBehindZ>;

/** Small cells are never shown: a cell with 1 to 4 Confirmed must come in as suppressed with nulls. */
function suppressionHolds(d: LeftBehind): boolean {
  return d.partitions.every((p) => p.cells.every((c) => (c.suppressed ? c.confirmed === null : c.confirmed !== null && (c.confirmed === 0 || c.confirmed >= 5))));
}

export function readLeftBehind(dir = DATA_DIR): LeftBehind | null {
  const parsed = LeftBehindZ.safeParse(readJsonSafe(path.join(dir, "research", "left-behind.json")));
  if (!parsed.success || !suppressionHolds(parsed.data)) return null;
  return parsed.data;
}
