// "Which check backs which claim" for /method. Every count comes from accuracyChecks() (bench/results.json + the
// Dec 17 check in lib/ui/research.ts), and the recall floor from the larger Dec 23 check. Nothing is typed twice.
import { accuracyChecks, type AccuracyCheck } from "@/lib/ui/research";
import { readRecallFloor, type RecallFloor } from "@/lib/ui/recall-floor";

export interface EvidenceMap {
  /** The two random draws of Confirmed pairs made after the rule fix (Dec 10 and Dec 17). Never added to the street check or the first test. */
  draws: AccuracyCheck[];
  street: AccuracyCheck | null;
  first: AccuracyCheck | null;
  recall: RecallFloor | null;
}

export function buildEvidenceMap(checks: AccuracyCheck[] = accuracyChecks(), recall: RecallFloor | null = readRecallFloor()): EvidenceMap {
  return {
    draws: checks.filter((c) => c.id === "fresh" || c.id === "gf"),
    street: checks.find((c) => c.id === "street") ?? null,
    first: checks.find((c) => c.id === "first") ?? null,
    recall,
  };
}
