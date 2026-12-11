// Loads the labelled pairs for the bench scripts. Names are read into memory to run the engine and are never printed.
// Errors use fixed text on purpose: a parser or database error could quote a line of owner data.
import { readFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { readState } from "../components/label/files";
import { decide } from "../engine";
import type { OrganizationInput, OwnerInput } from "../engine";
import { duckRows, sqlText } from "../scripts/match/duck";
import { DEV_PAIRS, TOTAL_PAIRS } from "../scripts/pairs/export-pairs";
import { parseCents } from "./tally";
import type { Answer, BenchRow, Split } from "./tally";

export class BenchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BenchError";
  }
}

export interface SplitPair {
  id: string;
  split: Split;
  band: number;
  ownerRow: number;
  ein: string;
}

export function dataDirOf(env: NodeJS.ProcessEnv = process.env): string {
  const dir = env.DATA_DIR;
  if (!dir || !isAbsolute(dir)) throw new BenchError("Point DATA_DIR at an absolute local data folder.");
  return dir;
}

/** Checks the private split file against the pairs the label tool showed. Pure, so tests can feed it made-up data. */
export function parseSplit(raw: unknown, pairIds: readonly string[]): { run: string; pairs: SplitPair[] } {
  const bad = (why: string) => new BenchError(`split.json does not fit the pairs file (${why}).`);
  if (typeof raw !== "object" || raw === null) throw bad("not an object");
  const file = raw as Record<string, unknown>;
  if (file.version !== 1 || !Array.isArray(file.pairs)) throw bad("wrong version");
  if (typeof file.run !== "string" || !/^[0-9a-f]{64}$/.test(file.run)) throw bad("no run id");
  const pairs: SplitPair[] = file.pairs.map((entry: unknown) => {
    const p = (entry ?? {}) as Record<string, unknown>;
    if (typeof p.id !== "string" || (p.split !== "dev" && p.split !== "frozen")
      || !Number.isInteger(p.band) || !Number.isInteger(p.ownerRow)
      || typeof p.ein !== "string" || !/^\d{9}$/.test(p.ein)) throw bad("a row is malformed");
    return { id: p.id, split: p.split, band: p.band as number, ownerRow: p.ownerRow as number, ein: p.ein };
  });
  const ids = new Set(pairs.map(({ id }) => id));
  if (ids.size !== pairs.length) throw bad("repeated id");
  if (pairs.length !== pairIds.length || pairIds.some((id) => !ids.has(id))) throw bad("different pairs");
  const dev = pairs.filter(({ split }) => split === "dev").length;
  if (pairs.length === TOTAL_PAIRS && dev !== DEV_PAIRS) throw bad("wrong dev count");
  return { run: file.run, pairs };
}

function intList(values: readonly number[]): string {
  if (!values.every((value) => Number.isSafeInteger(value) && value >= 0)) throw new BenchError("Unexpected row id.");
  return values.join(",");
}

export interface LoadResult {
  rows: BenchRow[];
  /** Pairs in the chosen split, and how many of them already have an answer. */
  total: number;
  answered: number;
  /** Fingerprint of the pairs file the labels belong to. Safe to print. */
  pairSet: string;
}

/**
 * Pairs of ONE split that have an answer, each run through the engine on its own (no rival organizations,
 * so "ambiguous" never shows up here — the same shortcut for the score and the what-if).
 * The other split's pair text is never looked up.
 */
export async function loadBench(split: Split, dataDir = dataDirOf()): Promise<LoadResult> {
  const benchDir = join(dataDir, "bench");
  const { pairs, labels } = await readState(benchDir);
  let splitFile: unknown;
  try {
    splitFile = JSON.parse(await readFile(join(dataDir, "bench-private", "split.json"), "utf8"));
  } catch {
    throw new BenchError("Could not read bench-private/split.json.");
  }
  const { run, pairs: splitPairs } = parseSplit(splitFile, pairs.pairs.map(({ id }) => id));
  const answers = new Map<string, Answer>(labels.labels.map(({ id, answer }) => [id, answer]));
  const inSplit = splitPairs.filter((pair) => pair.split === split);
  const chosen = inSplit.filter((pair) => answers.has(pair.id));
  if (chosen.length === 0) return { rows: [], total: inSplit.length, answered: 0, pairSet: pairs.pairSet };

  const database = join(dataDir, "match", run, "blocks.duckdb");
  const owners = new Map<number, OwnerInput>();
  const orgs = new Map<string, OrganizationInput>();
  try {
    for await (const row of duckRows<{ row_id: number; input: OwnerInput }>(
      `SELECT row_id, input FROM owners WHERE row_id IN (${intList([...new Set(chosen.map((p) => p.ownerRow))])});`,
      database)) owners.set(row.row_id, row.input);
    const eins = [...new Set(chosen.map((p) => p.ein))].map((ein) => sqlText(ein)).join(",");
    for await (const row of duckRows<{ input: OrganizationInput }>(
      `SELECT input FROM organizations WHERE input->>'ein' IN (${eins});`, database)) orgs.set(row.input.ein, row.input);
  } catch {
    throw new BenchError("Could not read the match run folder (blocks.duckdb).");
  }

  // Money the way the run's own report adds it: reported cash, a property once, a paid claim counts as $0.
  const ids = [...new Set([...owners.values()].map((owner) => owner.id))];
  const cents = new Map<string, number>();
  try {
    if (ids.length > 0) for await (const row of duckRows<{ id: string; amount: string | null; paid: boolean | null }>(`
      SELECT id, max(amount)::DECIMAL(24,2)::VARCHAR AS amount, bool_or(claimState = 'paid') AS paid
      FROM read_parquet(${sqlText(join(dataDir, "parquet", "controller_orgs.parquet"))})
      WHERE id IN (${ids.map((id) => sqlText(id)).join(",")}) GROUP BY id;`)) {
      cents.set(row.id, row.paid === false ? parseCents(row.amount) : 0);
    }
  } catch {
    throw new BenchError("Could not read the State Controller Parquet file.");
  }

  const rows = chosen.map((pair): BenchRow => {
    const owner = owners.get(pair.ownerRow);
    const org = orgs.get(pair.ein);
    if (!owner || !org) throw new BenchError("A labelled pair is missing from the match run folder (wrong run?).");
    const decision = decide(owner, [org]);
    return {
      id: pair.id,
      split,
      band: pair.band,
      answer: answers.get(pair.id)!,
      propertyId: owner.id,
      best: decision.best,
      tier: decision.tier,
      cents: cents.get(owner.id) ?? 0,
    };
  });
  return { rows, total: inSplit.length, answered: rows.length, pairSet: pairs.pairSet };
}
