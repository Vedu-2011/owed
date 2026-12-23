// The recall estimate ("Confirmed holds about 17% of the real matches I can find"), read from the validation report
// so the number on /research and /method is never typed by hand. Null when the report or the sentence is missing.
import fs from "node:fs";
import path from "node:path";

export interface RecallFloor { percent: number; low: number; high: number }

const SENTENCE = /about\s+\*{0,2}(\d+(?:\.\d+)?)%\s+of the real matches I can find\*{0,2}\s*\(95% range\s+\*{0,2}(\d+(?:\.\d+)?)%\s+to\s+(\d+(?:\.\d+)?)%\*{0,2}/;

export function parseRecallFloor(text: string): RecallFloor | null {
  const m = SENTENCE.exec(text);
  if (!m) return null;
  const [percent, low, high] = [m[1], m[2], m[3]].map(Number);
  return percent >= low && percent <= high ? { percent, low, high } : null;
}

export function readRecallFloor(root = process.cwd()): RecallFloor | null {
  const places = [path.join(root, "public-data", "live", "download", "VALIDATION.md"), path.join(root, "docs", "VALIDATION.md")];
  for (const file of places) {
    try {
      const found = parseRecallFloor(fs.readFileSync(file, "utf8"));
      if (found) return found;
    } catch {
      // Try the next place; a missing report just hides the lead.
    }
  }
  return null;
}
