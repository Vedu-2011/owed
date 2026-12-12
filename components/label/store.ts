// Pure label-tool logic: no files, no network. The API route, the page and the tests all use it.

export const ANSWERS = ["same", "different", "cant_tell"] as const;
export type Answer = (typeof ANSWERS)[number];

export type RecordSide = {
  name: string;
  city: string | null;
  zip: string | null;
};

export type OrgSide = RecordSide & {
  id: string;
  sortName: string | null;
};

export type Pair = {
  id: string;
  owner: RecordSide;
  org: OrgSide;
};

export type PairsFile = {
  version: 1;
  madeUp: boolean;
  createdAt: string | null;
  pairs: Pair[];
};

export type LabelEntry = {
  id: string;
  answer: Answer;
  at: string;
};

export type LabelsFile = {
  version: 1;
  /** Fingerprint of the pairs file these answers belong to (null only for a brand-new, empty file). */
  pairSet: string | null;
  labels: LabelEntry[];
};

export class LabelDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LabelDataError";
  }
}

/** The screen is out of date (another device saved, or the pairs file changed): reload, change nothing. */
export class StaleScreenError extends LabelDataError {
  constructor(message: string) {
    super(message);
    this.name = "StaleScreenError";
  }
}

export function emptyLabels(pairSet: string | null = null): LabelsFile {
  return { version: 1, pairSet, labels: [] };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalText(value: unknown, field: string): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string") throw new LabelDataError(`${field} must be text or empty`);
  return value;
}

function requiredText(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new LabelDataError(`${field} is missing`);
  }
  return value;
}

function parseSide(raw: unknown, where: string): RecordSide {
  if (!isObject(raw)) throw new LabelDataError(`${where} is missing`);
  return {
    name: requiredText(raw.name, `${where}.name`),
    city: optionalText(raw.city, `${where}.city`),
    zip: optionalText(raw.zip, `${where}.zip`),
  };
}

function parsePair(raw: unknown, index: number): Pair {
  const where = `pairs[${index}]`;
  if (!isObject(raw)) throw new LabelDataError(`${where} is not a pair`);
  const org = raw.org;
  if (!isObject(org)) throw new LabelDataError(`${where}.org is missing`);
  return {
    id: requiredText(raw.id, `${where}.id`),
    owner: parseSide(raw.owner, `${where}.owner`),
    org: {
      ...parseSide(org, `${where}.org`),
      id: requiredText(org.id, `${where}.org.id`),
      sortName: optionalText(org.sortName, `${where}.org.sortName`),
    },
  };
}

export function parsePairsFile(raw: unknown): PairsFile {
  if (!isObject(raw)) throw new LabelDataError("The pairs file is not a JSON object");
  if (raw.version !== 1) throw new LabelDataError("The pairs file must have version 1");
  if (!Array.isArray(raw.pairs) || raw.pairs.length === 0) {
    throw new LabelDataError("The pairs file has no pairs");
  }
  const pairs = raw.pairs.map(parsePair);
  const seen = new Set<string>();
  for (const pair of pairs) {
    if (seen.has(pair.id)) throw new LabelDataError(`Pair id ${pair.id} appears twice`);
    seen.add(pair.id);
  }
  return {
    version: 1,
    madeUp: raw.madeUp === true,
    createdAt: optionalText(raw.createdAt, "createdAt"),
    pairs,
  };
}

export function isAnswer(value: unknown): value is Answer {
  return typeof value === "string" && (ANSWERS as readonly string[]).includes(value);
}

export function parseLabelsFile(raw: unknown): LabelsFile {
  if (!isObject(raw)) throw new LabelDataError("The labels file is not a JSON object");
  if (raw.version !== 1) throw new LabelDataError("The labels file must have version 1");
  if (!Array.isArray(raw.labels)) throw new LabelDataError("The labels file has no labels list");
  const labels = raw.labels.map((entry, index): LabelEntry => {
    if (!isObject(entry)) throw new LabelDataError(`labels[${index}] is not a label`);
    if (!isAnswer(entry.answer)) throw new LabelDataError(`labels[${index}].answer is not allowed`);
    return {
      id: requiredText(entry.id, `labels[${index}].id`),
      answer: entry.answer,
      at: requiredText(entry.at, `labels[${index}].at`),
    };
  });
  return { version: 1, pairSet: optionalText(raw.pairSet, "pairSet"), labels };
}

/** Answers saved for a different pairs file must never carry over to a new one. */
export function checkPairSet(labels: LabelsFile, pairSet: string): LabelsFile {
  if (labels.labels.length === 0) return { ...labels, pairSet };
  if (labels.pairSet !== pairSet) {
    throw new LabelDataError(
      "labels.json belongs to a different pairs file. Move labels.json out of DATA_DIR/bench/ to start fresh, or put the old pairs file back.",
    );
  }
  return labels;
}

/** Index of the first pair (in file order) with no answer yet, or -1 when every pair has one. */
export function nextPairIndex(pairs: readonly Pair[], labels: LabelsFile): number {
  const done = new Set(labels.labels.map((entry) => entry.id));
  return pairs.findIndex((pair) => !done.has(pair.id));
}

/** Returns a NEW labels file with one more answer for the pair on screen (the first unanswered one).
 *  Rejects unknown ids, bad answers, repeats and answers from a screen that is out of date. */
export function addLabel(
  labels: LabelsFile,
  pairs: readonly Pair[],
  id: unknown,
  answer: unknown,
  now: Date,
): LabelsFile {
  if (typeof id !== "string" || !pairs.some((pair) => pair.id === id)) {
    throw new LabelDataError("That pair is not in the pairs file");
  }
  if (!isAnswer(answer)) throw new LabelDataError("Answer must be same, different or cant_tell");
  if (labels.labels.some((entry) => entry.id === id)) {
    throw new StaleScreenError("That pair already has an answer. The screen will refresh.");
  }
  const next = pairs[nextPairIndex(pairs, labels)];
  if (next?.id !== id) throw new StaleScreenError("The screen was out of date. It will refresh.");
  return {
    ...labels,
    labels: [...labels.labels, { id, answer, at: now.toISOString() }],
  };
}

/** Returns a NEW labels file without the last answer (the same file when it is empty).
 *  `expected` = the last answer the screen shows (id + time); if the file's last answer differs, nothing is removed. */
export function undoLast(
  labels: LabelsFile,
  expected?: { id: string; at: string },
): { labels: LabelsFile; removed: LabelEntry | null } {
  const last = labels.labels.at(-1);
  if (expected && (last?.id !== expected.id || last?.at !== expected.at)) {
    throw new StaleScreenError("The screen was out of date, so nothing was undone. It will refresh.");
  }
  if (!last) return { labels, removed: null };
  return {
    labels: { ...labels, labels: labels.labels.slice(0, -1) },
    removed: last,
  };
}

/** How many pairs in the current pairs file have an answer (old answers for dropped pairs don't count). */
export function countAnswered(pairs: readonly Pair[], labels: LabelsFile): number {
  const ids = new Set(pairs.map((pair) => pair.id));
  return new Set(labels.labels.filter((entry) => ids.has(entry.id)).map((entry) => entry.id)).size;
}
