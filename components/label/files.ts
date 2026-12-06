// Server-only: reads the pairs file and reads/writes the labels file in DATA_DIR/bench/.
// Paths come only from the DATA_DIR env var, never from a request.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  LabelDataError,
  type LabelsFile,
  type PairsFile,
  checkPairSet,
  emptyLabels,
  parseLabelsFile,
  parsePairsFile,
} from "./store";

export const PAIRS_FILE = "to-label.json";
export const LABELS_FILE = "labels.json";
/** Random key that lets a phone on the home Wi-Fi use the tool. Lives next to the labels, never in the repo. */
export const KEY_FILE = ".label-key";

export function benchDir(env: NodeJS.ProcessEnv = process.env): string {
  const dataDir = env.DATA_DIR;
  if (!dataDir || !path.isAbsolute(dataDir)) {
    throw new LabelDataError("DATA_DIR is not set to a full folder path in .env.local");
  }
  return path.join(dataDir, "bench");
}

function isMissingFile(error: unknown): boolean {
  return (error as NodeJS.ErrnoException)?.code === "ENOENT";
}

function parseJson(text: string, file: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new LabelDataError(`${file} is not valid JSON`);
  }
}

export type LoadedPairs = PairsFile & { pairSet: string };

export async function readPairs(dir: string): Promise<LoadedPairs> {
  let text: string;
  try {
    text = await readFile(path.join(dir, PAIRS_FILE), "utf8");
  } catch (error) {
    if (isMissingFile(error)) throw new LabelDataError(`No pairs yet: put ${PAIRS_FILE} in DATA_DIR/bench/`);
    throw error;
  }
  const pairSet = createHash("sha256").update(text).digest("hex").slice(0, 16);
  return { ...parsePairsFile(parseJson(text, PAIRS_FILE)), pairSet };
}

export async function readLabels(dir: string): Promise<LabelsFile> {
  try {
    const text = await readFile(path.join(dir, LABELS_FILE), "utf8");
    return parseLabelsFile(parseJson(text, LABELS_FILE));
  } catch (error) {
    if (isMissingFile(error)) return emptyLabels();
    throw error;
  }
}

/** Pairs + the answers that belong to them. Throws if labels.json was made for a different pairs file. */
export async function readState(dir: string): Promise<{ pairs: LoadedPairs; labels: LabelsFile }> {
  const [pairs, labels] = await Promise.all([readPairs(dir), readLabels(dir)]);
  return { pairs, labels: checkPairSet(labels, pairs.pairSet) };
}

/** Write to a temp file, then rename, so a crash never leaves a half-written labels file. */
export async function writeLabels(dir: string, labels: LabelsFile): Promise<void> {
  await mkdir(dir, { recursive: true });
  const target = path.join(dir, LABELS_FILE);
  const temp = `${target}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temp, `${JSON.stringify(labels, null, 2)}\n`, "utf8");
  await rename(temp, target);
}

/** The phone key: made once (random), then reused so a bookmarked phone link keeps working. */
export async function readOrCreateKey(dir: string): Promise<string> {
  const file = path.join(dir, KEY_FILE);
  try {
    const key = (await readFile(file, "utf8")).trim();
    if (/^[0-9a-f]{32}$/.test(key)) return key;
  } catch (error) {
    if (!isMissingFile(error)) throw error;
  }
  await mkdir(dir, { recursive: true });
  const key = randomBytes(16).toString("hex");
  try {
    // "wx" = create only if missing, so two first visits at once can't make two different keys.
    await writeFile(file, `${key}\n`, { encoding: "utf8", mode: 0o600, flag: "wx" });
    return key;
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code !== "EEXIST") throw error;
    return (await readFile(file, "utf8")).trim();
  }
}

export function keysMatch(given: string | null | undefined, expected: string): boolean {
  if (!given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

// One change at a time, so two quick clicks can't overwrite each other.
let queue: Promise<unknown> = Promise.resolve();

export function serialized<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}
