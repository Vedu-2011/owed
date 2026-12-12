// Scores the FRESH blind test once (job AA). Reads two reviewers' answers + the private tier file.
// Prints counts and percents only — never a name. Refuses to run twice (marker file), like the frozen score.
//   DATA_DIR/bench-private/labels-v2-a.json, labels-v2-b.json   {id: same|different|cant_tell}
//   DATA_DIR/bench-private/fresh-v2.json                        ids + tiers (written before any label)
//   DATA_DIR/bench-private/fresh-scored.json                    marker + saved result
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { dataDirOf } from "./load";
import { wilson } from "./tally";

type Answer = "same" | "different" | "cant_tell";
type Tier = "confirmed" | "likely";
const ANSWERS: readonly Answer[] = ["same", "different", "cant_tell"];

export interface FreshScore {
  pairs: number;
  agreement: { agreed: number; total: number };
  tiers: Record<Tier, { shown: number; same: number; different: number; cantTell: number; precision: number | null; range: { low: number; high: number } | null }>;
  differentIds: string[];
}

export function combine(a: Answer, b: Answer): Answer {
  return a === b ? a : "cant_tell";
}

export function scoreFresh(
  pairs: readonly { id: string; tier: Tier }[],
  a: Record<string, Answer>,
  b: Record<string, Answer>,
): FreshScore {
  let agreed = 0;
  const empty = () => ({ shown: 0, same: 0, different: 0, cantTell: 0 });
  const counts: Record<Tier, ReturnType<typeof empty>> = { confirmed: empty(), likely: empty() };
  const differentIds: string[] = [];
  for (const { id, tier } of pairs) {
    if (!ANSWERS.includes(a[id]) || !ANSWERS.includes(b[id])) throw new Error("A reviewer is missing an answer.");
    if (a[id] === b[id]) agreed++;
    const final = combine(a[id], b[id]);
    counts[tier].shown++;
    if (final === "same") counts[tier].same++;
    else if (final === "different") { counts[tier].different++; differentIds.push(id); } else counts[tier].cantTell++;
  }
  const finish = (c: ReturnType<typeof empty>) => {
    const decided = c.same + c.different;
    return { ...c, precision: decided ? c.same / decided : null, range: wilson(c.same, decided) };
  };
  return { pairs: pairs.length, agreement: { agreed, total: pairs.length }, tiers: { confirmed: finish(counts.confirmed), likely: finish(counts.likely) }, differentIds };
}

async function main() {
  const root = dataDirOf();
  const marker = join(root, "bench-private", "fresh-scored.json");
  if (existsSync(marker)) throw new Error(`The fresh test was already scored. Its saved result is in ${marker}. Not scoring it again.`);
  const read = async (name: string) => JSON.parse(await readFile(join(root, "bench-private", name), "utf8"));
  const fresh = await read("fresh-v2.json");
  const pairs = (fresh.pairs as { id: string; tier: Tier }[]).map(({ id, tier }) => ({ id, tier }));
  const score = scoreFresh(pairs, await read("labels-v2-a.json"), await read("labels-v2-b.json"));
  await writeFile(marker, JSON.stringify({ scoredAt: new Date().toISOString(), score }, null, 2) + "\n", { mode: 0o600, flag: "wx" });
  console.log(JSON.stringify(score, null, 2));
}

if (process.argv[1]?.endsWith("score-fresh.ts")) {
  main().catch((error) => {
    console.error(`Fresh score failed: ${error instanceof Error && error.name === "Error" ? error.message : "unexpected error"}`);
    process.exitCode = 1;
  });
}
