// Street fold (job KK): scores the blind check. Counts only, never a name.
//   DATA_DIR=... npx tsx scripts/street-fold/score-blind.ts
// Reads bench-private/street-fold-labels-{a,b}.json (names + city + ZIP view, the official gate) and
// street-fold-labels-{sa,sb}.json (same pairs with both street lines shown, an extra stricter view) and
// street-fold-key.json. Gate: 0 "different" and at least 95% "same" from EACH reviewer.
// Writes bench-private/street-fold-scored.json (create-only) with the result.
import { writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import { dataDirOf } from "../../bench/load";

type Answer = "same" | "different" | "cant_tell";
export const MIN_SAME_SHARE = 0.95;

export function reviewerCounts(ids: readonly string[], answers: Record<string, Answer>) {
  const counts = { same: 0, different: 0, cantTell: 0 };
  for (const id of ids) {
    const answer = answers[id];
    if (answer === "same") counts.same++;
    else if (answer === "different") counts.different++;
    else if (answer === "cant_tell") counts.cantTell++;
    else throw new Error("A reviewer is missing an answer.");
  }
  return counts;
}

export function passes(counts: { same: number; different: number }, total: number): boolean {
  return total > 0 && counts.different === 0 && counts.same / total >= MIN_SAME_SHARE;
}

function agreement(ids: readonly string[], a: Record<string, Answer>, b: Record<string, Answer>) {
  return { agreed: ids.filter((id) => a[id] === b[id]).length, total: ids.length };
}

async function main() {
  const root = dataDirOf();
  const read = async (name: string) => JSON.parse(await readFile(join(root, "bench-private", name), "utf8"));
  const key = await read("street-fold-key.json") as { seed: number; newlyConfirmed: number; labeled: number; pairs: { id: string }[] };
  const ids = key.pairs.map(({ id }) => id);
  const labels = { a: await read("street-fold-labels-a.json"), b: await read("street-fold-labels-b.json"),
    streetA: await read("street-fold-labels-sa.json"), streetB: await read("street-fold-labels-sb.json") };
  const reviewers = Object.fromEntries(Object.entries(labels).map(([name, answers]) => [name, reviewerCounts(ids, answers)]));
  const gate = Object.fromEntries(Object.entries(reviewers).map(([name, counts]) => [name, passes(counts, ids.length)]));
  const result = {
    scoredAt: new Date().toISOString(), seed: key.seed, newlyConfirmed: key.newlyConfirmed, labeled: ids.length,
    reviewers, agreement: { names: agreement(ids, labels.a, labels.b), street: agreement(ids, labels.streetA, labels.streetB) },
    gate, passed: Object.values(gate).every(Boolean),
  };
  await writeFile(join(root, "bench-private", "street-fold-scored.json"), JSON.stringify(result, null, 2) + "\n", { mode: 0o600, flag: "wx" });
  console.log(JSON.stringify(result, null, 2));
}

if (process.argv[1]?.endsWith("score-blind.ts")) {
  main().catch((error) => {
    console.error(`Blind score failed: ${error instanceof Error && error.name === "Error" ? error.message : "unexpected error"}`);
    process.exitCode = 1;
  });
}
