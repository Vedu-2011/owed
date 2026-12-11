// The "what Owed read" numbers (public-data/<source>/stats.json, written by scripts/site-stats/build.mjs).
// If the file is missing (for example right after a fresh publish), the home page just hides that strip.
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { isoDate } from "@/lib/schema";
import { DATA_DIR } from "@/lib/ui/data";

const count = z.number().int().nonnegative();
export const StatsSchema = z.object({
  fileDate: isoDate,
  irsDate: isoDate,
  propertiesScanned: count,
  nonprofitsChecked: count,
  pairsCompared: count,
  peoplePublished: count.nullable(),
});
export type SiteStats = z.infer<typeof StatsSchema>;

export function readStats(dir: string = DATA_DIR): SiteStats | null {
  const file = path.join(dir, "stats.json");
  if (!fs.existsSync(file)) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    console.error("stats.json could not be read; hiding the numbers strip", err);
    return null;
  }
  const parsed = StatsSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}
