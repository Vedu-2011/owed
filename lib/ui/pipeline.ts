// The pipeline numbers for /method (public-data/<source>/pipeline.json, written by scripts/pipeline-stats/build.mjs from
// the private run files). Only the live data has this file; with the made-up sample data the diagram shows its steps
// without numbers.
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { isoDate } from "@/lib/schema";
import { DATA_DIR } from "@/lib/ui/data";

const count = z.number().int().nonnegative();
export const PipelineSchema = z.object({
  fileDate: isoDate,
  irsDate: isoDate,
  stateRows: count,
  stateProperties: count,
  groupRows: count,
  ownerRowsMatched: count,
  irsGroups: count,
  pairsScored: count,
  pairsIfAll: count,
  tiers: z.object({ confirmed: count, likely: count, cantTell: count }),
  heldBack: z.object({ groups: count, confirmed: count, properties: count }),
  published: z.object({
    confirmedProperties: count,
    confirmedGroups: count,
    groupsWithCash: count,
    likelyProperties: count,
    groupFiles: count,
    placeFiles: count,
    megabytes: z.number().nonnegative(),
    people: z.literal(0),
  }),
  runKey: z.string().regex(/^[0-9a-f]{12}$/),
  run: z.object({ seconds: z.number().positive(), peakMiB: count }),
  twice: z.object({
    rows: count,
    secondRows: count,
    onlyInFirst: count,
    onlyInSecond: count,
    seconds: z.number().positive(),
    peakMiB: count,
  }),
  tests: z.object({ passed: count, regressionFile: z.string().min(1), regressionTest: z.string().min(1) }),
});
export type PipelineStats = z.infer<typeof PipelineSchema>;

export function readPipeline(dir: string = DATA_DIR): PipelineStats | null {
  const file = path.join(dir, "pipeline.json");
  if (!fs.existsSync(file)) return null;
  try {
    const parsed = PipelineSchema.safeParse(JSON.parse(fs.readFileSync(file, "utf8")));
    if (!parsed.success) console.error("pipeline.json does not match its shape; showing the diagram without numbers");
    return parsed.success ? parsed.data : null;
  } catch (err) {
    console.error("pipeline.json could not be read; showing the diagram without numbers", err);
    return null;
  }
}

/** True only when the second run matched the first row for row, both ways. */
export function sameBothWays(p: PipelineStats): boolean {
  return p.twice.rows === p.twice.secondRows && p.twice.onlyInFirst === 0 && p.twice.onlyInSecond === 0;
}

/** True when Confirmed − held back = published, so the page can say how the numbers connect. */
export function confirmedAddsUp(p: PipelineStats): boolean {
  return p.tiers.confirmed - p.heldBack.confirmed === p.published.confirmedProperties;
}

/** "about 1 in 959": how many of all possible pairs were actually scored. */
export function pairsOneIn(p: PipelineStats): number {
  return p.pairsScored === 0 ? 0 : Math.round(p.pairsIfAll / p.pairsScored);
}
