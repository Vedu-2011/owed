// Server-only: reads the pairs file and reads/writes the labels file in DATA_DIR/bench/.
// Paths come only from the DATA_DIR env var, never from a request.
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  LabelDataError,
  type LabelsFile,
  type PairsFile,
  emptyLabels,
  parseLabelsFile,
  parsePairsFile,
} from "./store";

export const PAIRS_FILE = "to-label.json";
export const LABELS_FILE = "labels.json";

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

async function readJson(file: string): Promise<unknown> {
  const text = await readFile(file, "utf8");
  try {
    return JSON.parse(text);
  } catch {
    throw new LabelDataError(`${path.basename(file)} is not valid JSON`);
  }
}

export async function readPairs(dir: string): Promise<PairsFile> {
  try {
    return parsePairsFile(await readJson(path.join(dir, PAIRS_FILE)));
  } catch (error) {
    if (isMissingFile(error)) {
      throw new LabelDataError(`No pairs yet: put ${PAIRS_FILE} in DATA_DIR/bench/`);
    }
    throw error;
  }
}

export async function readLabels(dir: string): Promise<LabelsFile> {
  try {
    return parseLabelsFile(await readJson(path.join(dir, LABELS_FILE)));
  } catch (error) {
    if (isMissingFile(error)) return emptyLabels();
    throw error;
  }
}

/** Write to a temp file, then rename, so a crash never leaves a half-written labels file. */
export async function writeLabels(dir: string, labels: LabelsFile): Promise<void> {
  await mkdir(dir, { recursive: true });
  const target = path.join(dir, LABELS_FILE);
  const temp = `${target}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temp, `${JSON.stringify(labels, null, 2)}\n`, "utf8");
  await rename(temp, target);
}

// One change at a time, so two quick clicks can't overwrite each other.
let queue: Promise<unknown> = Promise.resolve();

export function serialized<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}
