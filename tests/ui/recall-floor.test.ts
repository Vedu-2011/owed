import { describe, expect, it } from "vitest";
import { parseRecallFloor, readRecallFloor } from "@/lib/ui/recall-floor";

describe("recall floor", () => {
  it("reads the percent and range from the validation sentence", () => {
    const text = "holds about **17% of the real matches I can find** (95% range **3.5% to 23.5%**, about 806 found)";
    expect(parseRecallFloor(text)).toEqual({ percent: 17, low: 3.5, high: 23.5 });
  });
  it("returns null when the sentence is missing or the range does not hold the estimate", () => {
    expect(parseRecallFloor("nothing here")).toBeNull();
    expect(parseRecallFloor("about 30% of the real matches I can find (95% range 3% to 20%")).toBeNull();
  });
  it("finds the real report in this repo", () => {
    expect(readRecallFloor()).toEqual({ percent: 17, low: 3.5, high: 23.5 });
  });
});
