import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { KeyValueStore } from "@/lib/notus/store";

const state = vi.hoisted(() => ({ store: null as KeyValueStore | null }));
vi.mock("@/lib/notus/redis", () => ({ getStore: () => state.store }));

import { POST } from "@/app/api/not-us/route";
import { readIndex } from "@/lib/ui/data";
import { readAllOkOrgs } from "@/lib/ui/ok-data";

function fakeRedis(): KeyValueStore {
  const data = new Map<string, string | number>();
  return {
    async incr(key) { const n = Number(data.get(key) ?? 0) + 1; data.set(key, n); return n; },
    async get<T>(key: string) { return (data.get(key) ?? null) as T | null; },
    async set(key, value, opts) { if (opts.nx && data.has(key)) return null; data.set(key, value); return "OK"; },
  };
}
const post = (body: unknown, ip = "203.0.113.7") =>
  POST(new Request("http://x/api/not-us", { method: "POST", headers: { "x-vercel-forwarded-for": ip }, body: JSON.stringify(body) }));

describe("POST /api/not-us (Redis mocked)", () => {
  const ein = readIndex().orgs[0].ein;
  beforeEach(() => { state.store = fakeRedis(); vi.stubEnv("OWED_NOTUS_SECRET", "made-up"); });
  afterEach(() => { state.store = null; vi.unstubAllEnvs(); vi.restoreAllMocks(); });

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
  it("works on the Oklahoma pages too, which show the same button", async () => {
    expect(await (await post({ ein: readAllOkOrgs()[0].org.ein })).json()).toEqual({ ok: true, count: 1 });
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
  it("refuses to run with no secret, instead of hashing addresses with a guessable word", async () => {
    vi.stubEnv("OWED_NOTUS_SECRET", ""); vi.stubEnv("KV_REST_API_TOKEN", "");
    const touched = vi.fn(async () => null);
    state.store = { get: touched, set: touched, incr: touched } as unknown as KeyValueStore;
    expect((await post({ ein })).status).toBe(503);
    expect(touched).not.toHaveBeenCalled();
  });
  it("counts one IPv6 home as one visitor", async () => {
    const orgs = readIndex().orgs;
    for (let i = 0; i < 5; i++) expect((await post({ ein: orgs[i].ein }, `2001:db8:1:2::${i + 1}`)).status).toBe(200);
    expect((await post({ ein: orgs[5].ein }, "2001:db8:1:2:ffff::9")).status).toBe(429);
    expect((await post({ ein: orgs[5].ein }, "2001:db8:1:3::1")).status).toBe(200);
  });
  it("believes only the two address headers the host writes, not one a visitor can add", async () => {
    const orgs = readIndex().orgs;
    const send = (i: number, headers: Record<string, string>) =>
      POST(new Request("http://x/api/not-us", { method: "POST", headers, body: JSON.stringify({ ein: orgs[i].ein }) }));
    const added = (i: number) => ({ "x-forwarded-for": `198.51.100.${i}`, forwarded: `for=198.51.100.${i}`, "x-client-ip": `198.51.100.${i}` });
    // The host says it is one visitor: a new made-up address each time does not help.
    for (let i = 0; i < 5; i++) expect((await send(i, { ...added(i), "x-real-ip": "203.0.113.50" })).status).toBe(200);
    expect((await send(5, { ...added(5), "x-real-ip": "203.0.113.50" })).status).toBe(429);
    // No word from the host: everybody shares one visitor.
    for (let i = 0; i < 5; i++) expect((await send(i, added(i))).status).toBe(200);
    expect((await send(5, added(5))).status).toBe(429);
  });
  it("does not read a body past 1,000 bytes, even when no length is sent", async () => {
    let pulled = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(c) { if (++pulled > 500) c.close(); else c.enqueue(new Uint8Array(1_000).fill(32)); },
    });
    const res = await POST(new Request("http://x/api/not-us", { method: "POST", body, duplex: "half" } as RequestInit));
    expect(res.status).toBe(400);
    expect(pulled).toBeLessThan(10);
  });
  it("answers 400 to a body that is not what the button sends", async () => {
    for (const odd of [null, [], "x", 5, { ein: ["a"] }, { ein: { a: 1 } }, { ein: "../index" }]) expect((await post(odd)).status).toBe(400);
  });
  it("logs only the kind of error when the database fails, never its text", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const broken = async () => { throw new Error("ERR for owed:notus:seen:secret-code"); };
    state.store = { get: broken, set: broken, incr: broken };
    expect((await post({ ein })).status).toBe(503);
    expect(JSON.stringify(log.mock.calls)).not.toContain("owed:notus");
  });
});
