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

/** The numbers whySameNumbers needs. Both the full pipeline.json and the lighter /research copy fit. */
export interface CountsForReconcile {
  groupRows?: number;
  ownerRowsMatched?: number;
  tiers: { confirmed: number; likely: number };
  heldBack?: { groups: number; confirmed: number };
  published?: { confirmedProperties: number; confirmedGroups: number; groupsWithCash: number; likelyProperties: number };
}

/** One plain sentence per pair of numbers that look alike but differ. Each is read from the data files; none is typed by hand. */
export function whySameNumbers(p: CountsForReconcile, lang: "en" | "es", fmt: (n: number) => string): string[] {
  const out: string[] = [];
  const en = lang === "en";
  const pub = p.published;
  if (pub && p.heldBack && p.tiers.confirmed - p.heldBack.confirmed === pub.confirmedProperties) {
    out.push(en
      ? `${fmt(p.tiers.confirmed)} Confirmed records are found, ${fmt(p.heldBack.confirmed)} (in ${fmt(p.heldBack.groups)} groups) are held back to protect privacy, and ${fmt(pub.confirmedProperties)} are published. The numbers differ because one group can lose several records, not just one.`
      : `Se encuentran ${fmt(p.tiers.confirmed)} registros Confirmados, ${fmt(p.heldBack.confirmed)} (de ${fmt(p.heldBack.groups)} grupos) se retienen por privacidad, y se publican ${fmt(pub.confirmedProperties)}. Los números difieren porque un grupo puede perder varios registros, no solo uno.`);
  }
  if (pub && pub.confirmedGroups > pub.groupsWithCash) {
    const gap = pub.confirmedGroups - pub.groupsWithCash;
    out.push(en
      ? `${fmt(pub.confirmedGroups)} groups have a Confirmed record but only ${fmt(pub.groupsWithCash)} are owed cash. For the other ${fmt(gap)} ${gap === 1 ? "group" : "groups"}, the State file gives no dollar amount.`
      : `${fmt(pub.confirmedGroups)} grupos tienen un registro Confirmado pero solo ${fmt(pub.groupsWithCash)} tienen dinero en efectivo. Para ${gap === 1 ? "el otro grupo" : `los otros ${fmt(gap)} grupos`}, el archivo del Estado no da un monto en dólares.`);
  }
  if (pub && p.tiers.likely > pub.likelyProperties) {
    out.push(en
      ? `${fmt(p.tiers.likely)} Likely records are found and ${fmt(pub.likelyProperties)} are published; the other ${fmt(p.tiers.likely - pub.likelyProperties)} are not published.`
      : `Se encuentran ${fmt(p.tiers.likely)} registros Probables y se publican ${fmt(pub.likelyProperties)}; los otros ${fmt(p.tiers.likely - pub.likelyProperties)} no se publican.`);
  }
  if (p.groupRows !== undefined && p.ownerRowsMatched !== undefined && p.groupRows > p.ownerRowsMatched) {
    out.push(en
      ? `${fmt(p.groupRows)} rows in the State file look like a group, and ${fmt(p.ownerRowsMatched)} of them go into the matcher, ${fmt(p.groupRows - p.ownerRowsMatched)} fewer.`
      : `${fmt(p.groupRows)} filas del archivo del Estado parecen un grupo, y ${fmt(p.ownerRowsMatched)} entran al comparador, ${fmt(p.groupRows - p.ownerRowsMatched)} menos.`);
  }
  return out;
}
