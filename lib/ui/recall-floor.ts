// The recall estimate ("Confirmed holds about 20% of the real matches I can find"), from the larger Dec 23 check, so the
// number on the home page, /research and /method is never typed by hand. Imported, not read at run time: analysis/ is not
// in the server bundle. The first, smaller check is still parsed from the validation report (readFirstRecall).
import fs from "node:fs";
import path from "node:path";
import recallV2 from "@/analysis/recall-v2/results.json";

export interface RecallFloor { percent: number; low: number; high: number }

const SENTENCE = /about\s+\*{0,2}(\d+(?:\.\d+)?)%\s+of the real matches I can find\*{0,2}\s*\(95% range\s+\*{0,2}(\d+(?:\.\d+)?)%\s+to\s+(\d+(?:\.\d+)?)%\*{0,2}/;

export function parseRecallFloor(text: string): RecallFloor | null {
  const m = SENTENCE.exec(text);
  if (!m) return null;
  const [percent, low, high] = [m[1], m[2], m[3]].map(Number);
  return percent >= low && percent <= high ? { percent, low, high } : null;
}

/** The larger check, in whole percents: about 20% (13% to 25%). */
export function readRecallFloor(): RecallFloor | null {
  const { pointRecallConfirmed: point, recallConfirmed: range } = recallV2.strict.recall;
  const [percent, low, high] = [point, range.low, range.high].map((n) => Math.round(n * 100));
  return percent >= low && percent <= high ? { percent, low, high } : null;
}

/** The first, smaller check, from the validation report. */
export function readFirstRecall(root = process.cwd()): RecallFloor | null {
  const places = [path.join(root, "public-data", "live", "download", "VALIDATION.md"), path.join(root, "docs", "VALIDATION.md")];
  for (const file of places) {
    try {
      const found = parseRecallFloor(fs.readFileSync(file, "utf8"));
      if (found) return found;
    } catch {
      // Try the next place; a missing report just gives null.
    }
  }
  return null;
}
