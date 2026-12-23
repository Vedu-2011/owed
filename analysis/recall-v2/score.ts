// Scores recall v2 ONCE (marker file scored.json in OUT_DIR). Writes aggregates only to analysis/recall-v2/results.json.
//   OUT_DIR=<recall v2 scratch>  OLD_DIR=<original recall scratch>  npx tsx analysis/recall-v2/score.ts
import { existsSync, readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { wilson } from "../../bench/tally";
import { isSame, simulateRecall } from "../../scripts/recall/estimate";
import type { Answer, Stratum, TruthRule } from "../../scripts/recall/estimate";
import type { KeyRow } from "../../scripts/recall/draw";
import { SEEDS } from "./draw";

const CONFIRMED_ROWS = 806;
const LIKELY_ROWS = 56;
const COVERAGE = 795 / 806;
const DRAWS = 20000;
const COUNTED = new Set(["cant_tell_same_org", "cant_tell_other_org", "no_row_match"]);
const RESULTS_FILE = new URL("./results.json", import.meta.url);

type Key = { batches: string[]; pairs: KeyRow[]; strataSizes: Record<string, number>; allocation: Record<string, number> };
type Labels = Record<string, Answer>;

function readLabels(dir: string, batches: readonly string[], wrapped: boolean): Labels {
  const out: Labels = {};
  for (const name of batches) {
    const raw = JSON.parse(readFileSync(join(dir, name.replace("to-label", "labels")), "utf8"));
    Object.assign(out, wrapped ? raw.labels : raw);
  }
  return out;
}

const pairKey = (r: KeyRow) => `${r.pair.oid}|${r.pair.ein}`;
const round = (x: number, d = 4) => Math.round(x * 10 ** d) / 10 ** d;

function perRule(key: Key, a: Labels, b: Labels, rule: TruthRule) {
  const tagged = (kind: string) => key.pairs.filter((r) => r.tags.some((t) => t.kind === kind));
  const likelyRows = tagged("likely_census");
  const likelySame = likelyRows.filter((r) => isSame(a[r.id], b[r.id], rule)).length;
  const strata: Stratum[] = [];
  const detail = Object.entries(key.strataSizes).sort(([, x], [, y]) => y - x).map(([stratum, population]) => {
    const rows = key.pairs.filter((r) => r.tags.some((t) => t.kind === "stratum" && t.key === stratum));
    const same = rows.filter((r) => isSame(a[r.id], b[r.id], rule)).length;
    const counted = COUNTED.has(stratum.split("|")[0]);
    if (counted && rows.length > 0) strata.push({ key: stratum, population, sampled: rows.length, same });
    return { stratum, population, sampled: rows.length, same, countedAsMissed: counted,
      estMissed: counted && rows.length ? round((population * same) / rows.length, 1) : null };
  });
  const recall = simulateRecall({ confirmed: CONFIRMED_ROWS, likely: LIKELY_ROWS, likelySame, likelySampled: likelyRows.length,
    strata, searchCoverage: COVERAGE, draws: DRAWS, seed: SEEDS.simulation });
  return { likely: { sampled: likelyRows.length, same: likelySame }, strata: detail, recall };
}

function overlap(key: Key, a: Labels, b: Labels, oldDir: string) {
  const oldKey = JSON.parse(readFileSync(join(oldDir, "key.json"), "utf8")) as Key;
  const oldA = readLabels(join(oldDir, "blind-a"), oldKey.batches, false);
  const oldB = readLabels(join(oldDir, "blind-b"), oldKey.batches, false);
  const oldByPair = new Map(oldKey.pairs.map((r) => [pairKey(r), r]));
  const truth = (x: Answer, y: Answer) => (x === y ? x : "cant_tell");
  let shared = 0;
  let sameVerdict = 0;
  let sameMatch = 0;
  for (const row of key.pairs) {
    const old = oldByPair.get(pairKey(row));
    if (!old) continue;
    shared++;
    const nv = truth(a[row.id], b[row.id]);
    const ov = truth(oldA[old.id], oldB[old.id]);
    if (nv === ov) sameVerdict++;
    if ((nv === "same") === (ov === "same")) sameMatch++;
  }
  return { sharedPairs: shared, sameCombinedVerdict: sameVerdict, sameMatchDecision: sameMatch };
}

async function main() {
  const { OUT_DIR: outDir, OLD_DIR: oldDir } = process.env;
  if (!outDir || !oldDir) throw new Error("Set OUT_DIR and OLD_DIR.");
  const marker = join(outDir, "scored.json");
  if (existsSync(marker)) throw new Error("Already scored once (scored.json). Not scoring again.");
  const key = JSON.parse(readFileSync(join(outDir, "key.json"), "utf8")) as Key;
  const a = readLabels(join(outDir, "blind-a"), key.batches, true);
  const b = readLabels(join(outDir, "blind-b"), key.batches, true);
  for (const row of key.pairs) if (!a[row.id] || !b[row.id]) throw new Error(`Missing label for ${row.id}`);

  const agreed = key.pairs.filter((r) => a[r.id] === b[r.id]).length;
  const splits: Record<string, number> = {};
  for (const r of key.pairs) if (a[r.id] !== b[r.id]) {
    const k = [a[r.id], b[r.id]].sort().join(" vs ");
    splits[k] = (splits[k] ?? 0) + 1;
  }
  const controls = (kind: string, want: Answer) => {
    const rows = key.pairs.filter((r) => r.tags.some((t) => t.kind === kind));
    const both = rows.filter((r) => a[r.id] === want && b[r.id] === want).length;
    return { pairs: rows.length, bothWant: both, wilson: wilson(both, rows.length) };
  };
  const result = {
    study: "recall v2 (gf6 job 180)", model: "claude-sonnet-5-5", pairs: key.pairs.length,
    countedSampled: Object.entries(key.allocation).filter(([k]) => COUNTED.has(k.split("|")[0])).reduce((n, [, v]) => n + v, 0),
    agreement: { agreed, total: key.pairs.length, rate: round(agreed / key.pairs.length), wilson: wilson(agreed, key.pairs.length), splits },
    confirmedControls: controls("confirmed_control", "same"),
    unrelatedControls: controls("unrelated_control", "different"),
    strict: perRule(key, a, b, "strict"),
    loose: perRule(key, a, b, "loose"),
    overlapWithOriginal: overlap(key, a, b, oldDir),
    original: { recallConfirmed: { point: 0.168, low: 0.035, high: 0.235 }, missedPairs: { point: 3951, low: 2581, high: 22360 }, countedSampled: 303 },
    constants: { CONFIRMED_ROWS, LIKELY_ROWS, COVERAGE, DRAWS, seed: SEEDS.simulation },
  };
  await writeFile(marker, JSON.stringify(result, null, 2), { mode: 0o600 });
  await writeFile(RESULTS_FILE, JSON.stringify(result, null, 2) + "\n");
  console.log(JSON.stringify({ agreement: result.agreement, confirmedControls: result.confirmedControls,
    unrelatedControls: result.unrelatedControls, strictRecall: result.strict.recall, looseRecall: result.loose.recall.recallConfirmed,
    likely: result.strict.likely, overlap: result.overlapWithOriginal }, null, 1));
}

main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exit(1); });
