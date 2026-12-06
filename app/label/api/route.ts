// LOCAL ONLY label API. Every method answers 404 in production, and 404 without the label key.
// GET = pairs + saved answers · POST {id, answer, pairSet} = save one answer
// DELETE {expectId, expectAt} = undo the last answer, only if it is exactly the one the screen shows.
import { connection } from "next/server";

import { benchDir, keysMatch, readOrCreateKey, readState, serialized, writeLabels } from "@/components/label/files";
import { isLabelToolEnabled } from "@/components/label/guard";
import { LABEL_KEY_HEADER } from "@/components/label/key";
import { LabelDataError, StaleScreenError, addLabel, undoLast } from "@/components/label/store";

function notFoundResponse(): Response {
  return Response.json({ error: "Not found" }, { status: 404 });
}

function errorResponse(error: unknown): Response {
  if (error instanceof StaleScreenError) return Response.json({ error: error.message, stale: true }, { status: 409 });
  if (error instanceof LabelDataError) return Response.json({ error: error.message }, { status: 400 });
  // Never echo file contents or names; just say what to do.
  return Response.json(
    { error: "Something went wrong reading or saving the labels. Your earlier answers are safe." },
    { status: 500 },
  );
}

/** Returns the bench folder when the tool is on and the request has the right key, else null (→ 404). */
async function allowed(request: Request): Promise<string | null> {
  await connection();
  if (!isLabelToolEnabled()) return null;
  const given = request.headers.get(LABEL_KEY_HEADER);
  if (!given) return null;
  try {
    const dir = benchDir();
    return keysMatch(given, await readOrCreateKey(dir)) ? dir : null;
  } catch {
    // Missing DATA_DIR or unreadable key: say nothing about the setup to an unknown caller.
    return null;
  }
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await request.json();
    if (typeof body === "object" && body !== null) return body as Record<string, unknown>;
  } catch {
    // fall through to the friendly message
  }
  throw new LabelDataError('Send JSON like {"id": "S001", "answer": "same"}');
}

export async function GET(request: Request): Promise<Response> {
  try {
    const dir = await allowed(request);
    if (!dir) return notFoundResponse();
    const { pairs, labels } = await readState(dir);
    return Response.json({ madeUp: pairs.madeUp, pairSet: pairs.pairSet, pairs: pairs.pairs, labels: labels.labels });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const dir = await allowed(request);
    if (!dir) return notFoundResponse();
    const { id, answer, pairSet } = await readBody(request);
    const saved = await serialized(async () => {
      const state = await readState(dir);
      if (pairSet !== state.pairs.pairSet) throw new StaleScreenError("The pairs file changed. The screen will refresh.");
      const next = addLabel(state.labels, state.pairs.pairs, id, answer, new Date());
      await writeLabels(dir, next);
      return next;
    });
    return Response.json({ labels: saved.labels });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const dir = await allowed(request);
    if (!dir) return notFoundResponse();
    const { expectId, expectAt } = await readBody(request);
    if (typeof expectId !== "string" || typeof expectAt !== "string") {
      throw new LabelDataError("Say which answer to undo (expectId and expectAt).");
    }
    const result = await serialized(async () => {
      const { labels, removed } = undoLast((await readState(dir)).labels, { id: expectId, at: expectAt });
      if (removed) await writeLabels(dir, labels);
      return { labels: labels.labels, removed };
    });
    return Response.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
