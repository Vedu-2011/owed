// Scores the Global FinTech fresh blind test ONCE (100 new Confirmed pairs on the Dec 16 State file). Counts and percents only.
//   DATA_DIR/bench-private/labels-gf-a.json, labels-gf-b.json   {id: same|different|cant_tell}
//   DATA_DIR/bench-private/fresh-gf.json                        ids + tiers (written before any label)
//   DATA_DIR/bench-private/gf-scored.json                       marker + saved result (a second run refuses)
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { scoreFresh } from "./score-fresh";

async function main() {
  const root = process.env.DATA_DIR;
  if (!root || !isAbsolute(root)) throw new Error("Point DATA_DIR at an absolute local data folder.");
  const marker = join(root, "bench-private", "gf-scored.json");
  if (existsSync(marker)) throw new Error(`Already scored. The saved result is in ${marker}. Not scoring again.`);
  const read = async (name: string) => JSON.parse(await readFile(join(root, "bench-private", name), "utf8"));
  const fresh = await read("fresh-gf.json");
  const pairs = (fresh.pairs as { id: string; tier: "confirmed" | "likely" }[]).map(({ id, tier }) => ({ id, tier }));
  const score = scoreFresh(pairs, await read("labels-gf-a.json"), await read("labels-gf-b.json"));
  await writeFile(marker, JSON.stringify({ scoredAt: new Date().toISOString(), score }, null, 2) + "\n", { mode: 0o600, flag: "wx" });
  console.log(JSON.stringify(score, null, 2));
}

if (process.argv[1]?.endsWith("score-gf.ts")) {
  main().catch((error) => {
    console.error(`Score failed: ${error instanceof Error && error.name === "Error" ? error.message : "unexpected error"}`);
    process.exitCode = 1;
  });
}
