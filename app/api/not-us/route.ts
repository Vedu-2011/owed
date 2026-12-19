import { NextResponse } from "next/server";
import { getStore } from "@/lib/notus/redis";
import { isCrossSiteRequest } from "@/lib/security/same-origin";
import { dailyFingerprint, recordNotUs } from "@/lib/notus/store";
import { readOrg } from "@/lib/ui/data";

const MESSAGES = {
  unavailable: "This button is not working right now. Please try again later.",
  bad: "Something was wrong with that request.",
  elsewhere: "That request came from another site, so it was not counted.",
  limit: "You have used all of today's tries. Please come back tomorrow.",
} as const;

export async function POST(request: Request) {
  if (isCrossSiteRequest(request)) return NextResponse.json({ error: MESSAGES.elsewhere }, { status: 403 });
  const store = getStore();
  if (!store) return NextResponse.json({ error: MESSAGES.unavailable }, { status: 503 });

  const body = await request.json().catch(() => null) as { ein?: unknown } | null;
  const ein = typeof body?.ein === "string" ? body.ein : "";
  if (!readOrg(ein)) return NextResponse.json({ error: MESSAGES.bad }, { status: 400 });

  const h = request.headers;
  const ip = h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim() || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const fingerprint = dailyFingerprint(ip, day, process.env.OWED_NOTUS_SECRET ?? process.env.KV_REST_API_TOKEN ?? "owed");
  try {
    const result = await recordNotUs(store, ein, fingerprint, day);
    if (result.status === "limit") return NextResponse.json({ error: MESSAGES.limit }, { status: 429 });
    return NextResponse.json({ ok: true, count: result.count });
  } catch (err) {
    console.error("not-us failed", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json({ error: MESSAGES.unavailable }, { status: 503 });
  }
}
