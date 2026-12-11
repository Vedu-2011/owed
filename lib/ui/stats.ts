// The "what Owed read" numbers (public-data/<source>/stats.json, written by scripts/site-stats/build.mjs).
// If the file is missing (for example right after a fresh publish), the home page just hides that strip.
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { isoDate } from "@/lib/schema";
import { DATA_DIR } from "@/lib/ui/data";

const count = z.number().int().nonnegative();
const dollars = z.number().nonnegative();
const amount = z.object({ properties: count, dollars });

/**
 * The "how big is this" block (scripts/site-stats/scale.mjs): money held under organization-looking names,
 * the part under names that end like a company's (INC, LLC...), and what Owed proved (published Confirmed).
 */
export const ScaleSchema = z.object({
  orgLooking: amount,
  endsLikeCompany: amount,
  proven: amount.extend({ shareOfDollarsPercent: z.string().regex(/^\d+(\.\d+)?$/) }),
}).refine((s) => s.endsLikeCompany.dollars <= s.orgLooking.dollars && s.proven.dollars <= s.orgLooking.dollars && s.orgLooking.dollars > 0);
export type SiteScale = z.infer<typeof ScaleSchema>;

export const StatsSchema = z.object({
  fileDate: isoDate,
  irsDate: isoDate,
  propertiesScanned: count,
  nonprofitsChecked: count,
  pairsCompared: count,
  peoplePublished: count.nullable(),
  // Older or sample stats files have no scale block, and a broken one must not hide the other numbers: null then.
  scale: ScaleSchema.nullable().optional().catch(null).transform((v) => v ?? null),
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
