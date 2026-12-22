import type { Part1, Part2, WholeFile } from "./compare";

export interface BaselineOut {
  by: string; fileDate: string; irsDate: string;
  inputs: { stateRowsOwedReads: number; stateRowsWholeFile: number; irsOrgs: number; labelledPairs: number };
  rule: string; part1: Part1; part2: Part2;
  wholeFile: WholeFile;
  rescore: { properties: number; sameTier: number; sameBestGroup: number };
}

export function renderReport(out: BaselineOut): string {
  return `${JSON.stringify(out.part1.foundGroups)}\n`;
}
