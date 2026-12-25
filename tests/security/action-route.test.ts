import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const state = vi.hoisted(() => ({ fail: false }));
vi.mock("@/lib/ui/data", async (original) => {
  const real = await original<typeof import("@/lib/ui/data")>();
  return { ...real, readOrg: (ein: string) => { if (state.fail) throw new Error("ENOENT /var/task/secret/path.json"); return real.readOrg(ein); } };
});

import { GET } from "@/app/api/action/route";
import { readIndex } from "@/lib/ui/data";

const get = (org: string) => GET(new NextRequest(`http://x/api/action?org=${encodeURIComponent(org)}`));

describe("GET /api/action", () => {
  afterEach(() => { state.fail = false; vi.restoreAllMocks(); });

  it("answers for a published group", async () => {
    expect(get(readIndex().orgs[0].ein).status).toBe(200);
  });
  it("answers 404 to ids that try to leave the folder", async () => {
    for (const bad of ["", "../index", "..%2findex", "a/b", "a\0b", "x".repeat(21), "nope-000"]) expect(get(bad).status).toBe(404);
  });
  it("keeps the file path out of the answer and the log", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    state.fail = true;
    const res = get("FIC-001");
    expect(res.status).toBe(404);
    expect(await res.text()).not.toContain("/var/task");
    expect(JSON.stringify(log.mock.calls.map((c) => c.map(String)))).not.toContain("/var/task");
  });
});
