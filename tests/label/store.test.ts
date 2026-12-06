import { describe, expect, it } from "vitest";

import {
  LabelDataError,
  addLabel,
  countAnswered,
  emptyLabels,
  nextPairIndex,
  parseLabelsFile,
  parsePairsFile,
  undoLast,
} from "@/components/label/store";

import { madeUpPairsFile } from "./fixtures";

const NOW = new Date("2026-12-08T18:00:00.000Z");

describe("parsePairsFile", () => {
  it("reads a good made-up pairs file and turns empty fields into null", () => {
    const file = parsePairsFile(madeUpPairsFile());
    expect(file.pairs).toHaveLength(3);
    expect(file.madeUp).toBe(true);
    expect(file.pairs[1].owner.zip).toBeNull();
  });

  it("rejects a file with a repeated pair id", () => {
    const raw = madeUpPairsFile();
    raw.pairs[1].id = raw.pairs[0].id;
    expect(() => parsePairsFile(raw)).toThrow(LabelDataError);
  });

  it("rejects a file with no pairs or the wrong version", () => {
    expect(() => parsePairsFile({ version: 1, pairs: [] })).toThrow(/no pairs/);
    expect(() => parsePairsFile({ ...madeUpPairsFile(), version: 2 })).toThrow(/version 1/);
  });

  it("rejects a pair with no owner name", () => {
    const raw = madeUpPairsFile();
    raw.pairs[0].owner.name = "";
    expect(() => parsePairsFile(raw)).toThrow(/owner.name/);
  });
});

describe("saving answers", () => {
  const { pairs } = parsePairsFile(madeUpPairsFile());

  it("adds an answer without changing the old labels object", () => {
    const before = emptyLabels();
    const after = addLabel(before, pairs, "T001", "same", NOW);
    expect(before.labels).toHaveLength(0);
    expect(after.labels).toEqual([{ id: "T001", answer: "same", at: "2026-12-08T18:00:00.000Z" }]);
  });

  it("rejects an unknown pair id, a bad answer, and a second answer for the same pair", () => {
    const one = addLabel(emptyLabels(), pairs, "T001", "different", NOW);
    expect(() => addLabel(one, pairs, "NOPE", "same", NOW)).toThrow(/not in the pairs file/);
    expect(() => addLabel(one, pairs, "T002", "maybe", NOW)).toThrow(/Answer must be/);
    expect(() => addLabel(one, pairs, "T001", "same", NOW)).toThrow(/already has an answer/);
  });
});

describe("undo", () => {
  const { pairs } = parsePairsFile(madeUpPairsFile());

  it("removes only the last answer", () => {
    let labels = addLabel(emptyLabels(), pairs, "T001", "same", NOW);
    labels = addLabel(labels, pairs, "T002", "cant_tell", NOW);
    const { labels: after, removed } = undoLast(labels);
    expect(removed?.id).toBe("T002");
    expect(after.labels.map((entry) => entry.id)).toEqual(["T001"]);
    expect(labels.labels).toHaveLength(2);
  });

  it("does nothing when there is nothing to undo", () => {
    const empty = emptyLabels();
    expect(undoLast(empty)).toEqual({ labels: empty, removed: null });
    expect(() => undoLast(empty, { id: "T001", at: "x" })).toThrow(/out of date/);
  });
});

describe("resume", () => {
  const { pairs } = parsePairsFile(madeUpPairsFile());

  it("picks the first pair with no answer, and -1 when all are done", () => {
    expect(nextPairIndex(pairs, emptyLabels())).toBe(0);
    let labels = addLabel(emptyLabels(), pairs, "T001", "same", NOW);
    expect(nextPairIndex(pairs, labels)).toBe(1);
    labels = addLabel(labels, pairs, "T002", "different", NOW);
    labels = addLabel(labels, pairs, "T003", "cant_tell", NOW);
    expect(nextPairIndex(pairs, labels)).toBe(-1);
    expect(countAnswered(pairs, labels)).toBe(3);
  });

  it("after undo, the undone pair comes back on screen", () => {
    let labels = addLabel(emptyLabels(), pairs, "T001", "same", NOW);
    labels = addLabel(labels, pairs, "T002", "same", NOW);
    labels = undoLast(labels).labels;
    expect(pairs[nextPairIndex(pairs, labels)].id).toBe("T002");
  });

  it("ignores old answers for pairs that are no longer in the file", () => {
    const labels = parseLabelsFile({ version: 1, labels: [{ id: "GONE", answer: "same", at: NOW.toISOString() }] });
    expect(countAnswered(pairs, labels)).toBe(0);
    expect(nextPairIndex(pairs, labels)).toBe(0);
  });
});

describe("parseLabelsFile", () => {
  it("rejects a label with an answer that is not allowed", () => {
    expect(() => parseLabelsFile({ version: 1, labels: [{ id: "T001", answer: "yes", at: "x" }] })).toThrow(LabelDataError);
  });
});
