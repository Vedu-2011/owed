// Groups whose match my own accuracy check (analysis/accuracy-300) did not call "same".
// Read from the published labels at build time, so a new label file changes the site without touching this code.
// Server side only: the label file is too big to send to the browser (client code gets the answer as a plain value).
import labels from "@/analysis/accuracy-300/labels.json";
import { finalAnswer, type Answer, type LabelRow } from "@/analysis/accuracy-300/tally";
import type { OrgResult } from "@/lib/schema";
import type { Doubt } from "@/lib/ui/doubt-words";

type Pair = Pick<LabelRow, "a" | "b" | "c"> & { ein?: string };

/** EIN → "wrong" (the check says it is another group) or "unsure" (it could not tell). Uses the check's main rule. */
export function doubtsFrom(pairs: readonly Pair[]): ReadonlyMap<string, Doubt> {
  const out = new Map<string, Doubt>();
  for (const p of pairs) {
    const answer: Answer = finalAnswer(p, "main");
    if (answer === "same") continue;
    if (!p.ein) throw new Error("A doubtful label has no EIN, so the site cannot warn about it.");
    if (answer === "different" || !out.has(p.ein)) out.set(p.ein, answer === "different" ? "wrong" : "unsure");
  }
  return out;
}

const DOUBTS = doubtsFrom(labels.pairs as Pair[]);

export const DOUBTED_EINS: readonly string[] = [...DOUBTS.keys()].sort();

export const doubtOf = (ein: string): Doubt | null => DOUBTS.get(ein) ?? null;

/**
 * The group's result as its own pages may show it: a doubted group's Confirmed records drop to "I can't tell".
 * The published file, the totals and the group count do not change.
 */
export function asShown(r: OrgResult): OrgResult {
  if (!doubtOf(r.org.ein)) return r;
  return { ...r, matches: r.matches.map((m) => (m.tier === "confirmed" ? { ...m, tier: "cant_tell" as const } : m)) };
}
