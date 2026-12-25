// One group's action facts (money, State IDs, state) for the home search card. Read from the published org file only.
import { NextResponse, type NextRequest } from "next/server";
import { actionFrom } from "@/lib/check/action";
import { cleanOrgId } from "@/lib/check/org-id";
import { readOrg } from "@/lib/ui/data";

const CACHE = "public, max-age=3600, s-maxage=3600";

export function GET(req: NextRequest) {
  const ein = cleanOrgId(req.nextUrl.searchParams.get("org") ?? undefined);
  let result = null;
  try {
    result = ein ? readOrg(ein) : null;
  } catch (e) {
    console.error("action: could not read org file:", e instanceof Error ? e.name : "unknown");
  }
  if (!result) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(actionFrom(result), { headers: { "Cache-Control": CACHE } });
}
