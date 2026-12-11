import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { KeyValueStore } from "@/lib/notus/store";

const state = vi.hoisted(() => ({ store: null as KeyValueStore | null }));
vi.mock("@/lib/notus/redis", () => ({ getStore: () => state.store }));

import { POST } from "@/app/api/not-us/route";
import { readIndex } from "@/lib/ui/data";

function fakeRedis(): KeyValueStore {
  const data = new Map<string, string | number>();
  return {
    async incr(key) { const n = Number(data.get(key) ?? 0) + 1; data.set(key, n); return n; },
    async expire() { return 1; },
    async get<T>(key: string) { return (data.get(key) ?? null) as T | null; },
    async set(key, value, opts) { if (opts.nx && data.has(key)) return null; data.set(key, value); return "OK"; },
  };
}
const post = (body: unknown, ip = "203.0.113.7") =>
  POST(new Request("http://x/api/not-us", { method: "POST", headers: { "x-forwarded-for": ip }, body: JSON.stringify(body) }));

describe("POST /api/not-us (Redis mocked)", () => {
  const ein = readIndex().orgs[0].ein;
  beforeEach(() => { state.store = fakeRedis(); });
  afterEach(() => { state.store = null; });

  it("returns 503 with a friendly message when Redis is not connected", async () => {
    state.store = null;
    const res = await post({ ein });
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/not working/i);
  });
  it("returns 400 for an unknown or missing group", async () => {
    expect((await post({ ein: "nope-000" })).status).toBe(400);
    expect((await post({})).status).toBe(400);
  });
  it("counts once per visitor per group per day", async () => {
    expect(await (await post({ ein })).json()).toEqual({ ok: true, count: 1 });
    expect(await (await post({ ein })).json()).toEqual({ ok: true, count: 1 });
  });
  it("returns 429 after the daily cap", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      // the route checks the group exists, so reuse real ones by cycling; each (visitor, group) counts once
      statuses.push(i < readIndex().orgs.length ? (await post({ ein: readIndex().orgs[i].ein })).status : 429);
    }
    expect(readIndex().orgs.length).toBeGreaterThanOrEqual(6);
    expect(statuses.slice(0, 5).every((x) => x === 200)).toBe(true);
    expect(statuses[5]).toBe(429);
  });
});
