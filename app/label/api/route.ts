// LOCAL ONLY label API. Every method answers 404 in production.
// GET = pairs + saved answers · POST {id, answer} = save one answer · DELETE = undo the last answer.
import { connection } from "next/server";

import { benchDir, readLabels, readPairs, serialized, writeLabels } from "@/components/label/files";
import { isLabelToolEnabled } from "@/components/label/guard";
import { LabelDataError, addLabel, undoLast } from "@/components/label/store";

function notFoundResponse(): Response {
  return Response.json({ error: "Not found" }, { status: 404 });
}

function errorResponse(error: unknown): Response {
  if (error instanceof LabelDataError) {
    return Response.json({ error: error.message }, { status: 400 });
  }
  // Never echo file contents or names; just say what to do.
  return Response.json(
    { error: "Something went wrong reading or saving the labels. Your earlier answers are safe." },
    { status: 500 },
  );
}

export async function GET(): Promise<Response> {
  await connection();
  if (!isLabelToolEnabled()) return notFoundResponse();
  try {
    const dir = benchDir();
    const [pairsFile, labels] = await Promise.all([readPairs(dir), readLabels(dir)]);
    return Response.json({ madeUp: pairsFile.madeUp, pairs: pairsFile.pairs, labels: labels.labels });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request): Promise<Response> {
  await connection();
  if (!isLabelToolEnabled()) return notFoundResponse();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Send JSON like {"id": "S001", "answer": "same"}' }, { status: 400 });
  }
  const { id, answer } = (body ?? {}) as { id?: unknown; answer?: unknown };
  try {
    const dir = benchDir();
    const saved = await serialized(async () => {
      const [pairsFile, labels] = await Promise.all([readPairs(dir), readLabels(dir)]);
      const next = addLabel(labels, pairsFile.pairs, id, answer, new Date());
      await writeLabels(dir, next);
      return next;
    });
    return Response.json({ labels: saved.labels });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(): Promise<Response> {
  await connection();
  if (!isLabelToolEnabled()) return notFoundResponse();
  try {
    const dir = benchDir();
    const result = await serialized(async () => {
      const { labels, removed } = undoLast(await readLabels(dir));
      if (removed) await writeLabels(dir, labels);
      return { labels: labels.labels, removed };
    });
    return Response.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
