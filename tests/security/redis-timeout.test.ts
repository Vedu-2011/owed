import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStore } from "@/lib/notus/redis";

let server: Server | null = null;
afterEach(() => { server?.closeAllConnections(); server?.close(); server = null; vi.unstubAllEnvs(); });

describe("the database client", () => {
  it("gives up, with an error, when the database never answers", async () => {
    server = createServer(() => { /* never answers */ });
    await new Promise<void>((done) => server!.listen(0, "127.0.0.1", done));
    vi.stubEnv("KV_REST_API_URL", `http://127.0.0.1:${(server.address() as AddressInfo).port}`);
    vi.stubEnv("KV_REST_API_TOKEN", "made-up");
    const started = Date.now();
    await expect(getStore()!.get("owed:x")).rejects.toThrow();
    expect(Date.now() - started).toBeLessThan(6_000);
  }, 10_000);
});
