// Scores the recall check ONCE (marker file). OUT_DIR holds key.json, blind-a/labels-N.json, blind-b/labels-N.json.
import { existsSync, readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { isSame, share, simulateRecall } from "./estimate";
import type { Answer, Stratum, TruthRule } from "./estimate";
import type { KeyRow } from "./draw";

const ANSWERS: readonly Answer[] = ["same", "different", "cant_tell"];
const CONFIRMED_ROWS = 806;
const LIKELY_ROWS = 56;
const COVERAGE = 795 / 806;
const DRAWS = 20000;
const SEED = 20261223;
const NOT_CONFIRMED_GROUPS = new Set(["cant_tell_same_org", "cant_tell_other_org", "no_row_match"]);

function readLabels(dir: string, batches: readonly string[]): Record<string, Answer> {
  const out: Record<string, Answer> = {};
  for (const name of batches) {
    const file = JSON.parse(readFileSync(join(dir, name.replace("to-label", "labels")), "utf8")) as Record<string, string>;
    for (const [id, answer] of Object.entries(file)) {
      if (!ANSWERS.includes(answer as Answer)) throw new Error(`Bad answer for ${id}: ${answer}`);
      out[id] = answer as Answer;
    }
  }
  return out;
}

function main() {
  const outDir = process.env.OUT_DIR;
  if (!outDir) throw new Error("Set OUT_DIR.");
  const marker = join(outDir, "recall-scored.json");
  if (existsSync(marker)) throw new Error("Already scored once (recall-scored.json). Not scoring again.");
  const key = JSON.parse(readFileSync(join(outDir, "key.json"), "utf8")) as {
    batches: string[]; pairs: KeyRow[]; strataSizes: Record<string, number>; literal: { ein: string; candidates: number }[];
  };
  const a = readLabels(join(outDir, "blind-a"), key.batches);
  const b = readLabels(join(outDir, "blind-b"), key.batches);
  for (const row of key.pairs) if (!a[row.id] || !b[row.id]) throw new Error(`Missing label for ${row.id}`);

  const result: Record<string, unknown> = {};
  const agreed = key.pairs.filter((r) => a[r.id] === b[r.id]).length;
  result.agreement = { agreed, total: key.pairs.length, rate: agreed / key.pairs.length };

  const tagged = (kind: string) => key.pairs.filter((r) => r.tags.some((t) => t.kind === kind));
  const controls = (kind: string, want: "same" | "different") => {
    const rows = tagged(kind);
    return {
      pairs: rows.length,
      bothWant: rows.filter((r) => a[r.id] === want && b[r.id] === want).length,
      eitherWant: rows.filter((r) => a[r.id] === want || b[r.id] === want).length,
    };
  };
  result.confirmedControls = controls("confirmed_control", "same");
  result.unrelatedControls = controls("unrelated_control", "different");

  const perRule = (rule: TruthRule) => {
    const likelyRows = tagged("likely_census");
    const likelySame = likelyRows.filter((r) => isSame(a[r.id], b[r.id], rule)).length;
    const strata: Stratum[] = [];
    const detail: unknown[] = [];
    for (const [stratumKey, population] of Object.entries(key.strataSizes)) {
      const rows = key.pairs.filter((r) => r.tags.some((t) => t.kind === "stratum" && t.key === stratumKey));
      if (rows.length === 0) continue;
      const same = rows.filter((r) => isSame(a[r.id], b[r.id], rule)).length;
      const counted = NOT_CONFIRMED_GROUPS.has(stratumKey.split("|")[0]);
      if (counted) strata.push({ key: stratumKey, population, sampled: rows.length, same });
      detail.push({ stratum: stratumKey, population, sampled: rows.length, same, countedAsMissed: counted });
    }
    const recall = simulateRecall({
      confirmed: CONFIRMED_ROWS, likely: LIKELY_ROWS, likelySame: likelySame, likelySampled: likelyRows.length,
      strata, searchCoverage: COVERAGE, draws: DRAWS, seed: SEED,
    });
    const literal = key.literal.map((org) => {
      const rows = key.pairs.filter((r) => r.tags.some((t) => t.kind === "literal" && t.org === org.ein));
      const sameRows = rows.filter((r) => isSame(a[r.id], b[r.id], rule));
      return { ein: org.ein, candidates: org.candidates, sameStatuses: sameRows.map((r) => r.pair.status) };
    });
    const withMatch = literal.filter((l) => l.sameStatuses.length > 0);
    const confirmedOnes = withMatch.filter((l) => l.sameStatuses.includes("confirmed"));
    return {
      likely: { sampled: likelyRows.length, same: likelySame },
      strata: detail, recall,
      literal100: {
        orgs: literal.length, withCandidates: literal.filter((l) => l.candidates > 0).length,
        withTrueStateRow: withMatch.length, owedConfirmed: confirmedOnes.length,
        owedLikely: withMatch.filter((l) => !l.sameStatuses.includes("confirmed") && l.sameStatuses.includes("likely")).length,
        missed: withMatch.length - confirmedOnes.length,
        shareWithStateRow: share(withMatch.length, literal.length),
      },
    };
  };
  result.strict = perRule("strict");
  result.loose = perRule("loose");
  result.constants = { CONFIRMED_ROWS, LIKELY_ROWS, COVERAGE, DRAWS, SEED };
  return writeFile(marker, JSON.stringify(result, null, 2)).then(() => console.log(JSON.stringify(result, null, 2)));
}

main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exit(1); });
