import { NextResponse } from "next/server";
import { getStore } from "@/lib/notus/redis";
import { isCrossSiteRequest } from "@/lib/security/same-origin";
import { readSmallJson } from "@/lib/security/small-json";
import { dailyFingerprint, recordNotUs } from "@/lib/notus/store";
import { visitorOf } from "@/lib/notus/visitor";
import { readOrg } from "@/lib/ui/data";
import { readOkOrg } from "@/lib/ui/ok-data";

const MAX_BODY_BYTES = 1_000;
const MESSAGES = {
  unavailable: "This button is not working right now. Please try again later.",
  bad: "Something was wrong with that request.",
  elsewhere: "That request came from another site, so it was not counted.",
  limit: "You have used all of today's tries. Please come back tomorrow.",
  full: "This button has been used a lot today. Please come back tomorrow.",
} as const;

const fail = (kind: keyof typeof MESSAGES, status: number) => NextResponse.json({ error: MESSAGES[kind] }, { status });

export async function POST(request: Request) {
  if (isCrossSiteRequest(request)) return fail("elsewhere", 403);
  const store = getStore();
  const secret = process.env.OWED_NOTUS_SECRET || process.env.KV_REST_API_TOKEN;
  if (!store || !secret) return fail("unavailable", 503);

  try {
    const body = await readSmallJson(request, MAX_BODY_BYTES) as { ein?: unknown } | null;
    const ein = typeof body?.ein === "string" ? body.ein : "";
    if (!readOrg(ein) && !readOkOrg(ein)) return fail("bad", 400);
    const day = new Date().toISOString().slice(0, 10);
    const result = await recordNotUs(store, ein, dailyFingerprint(visitorOf(request.headers), day, secret), day);
    if (result.status === "limit" || result.status === "full") return fail(result.status, 429);
    return NextResponse.json({ ok: true, count: result.count });
  } catch (err) {
    // Only the kind of error: the database's own text can repeat the key it was asked for.
    console.error("not-us failed:", err instanceof Error ? err.name : "unknown");
    return fail("unavailable", 503);
  }
}
