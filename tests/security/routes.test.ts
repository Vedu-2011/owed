import { describe, expect, it, vi } from "vitest";
import type { KeyValueStore } from "@/lib/notus/store";

const state = vi.hoisted(() => ({ store: null as KeyValueStore | null }));
vi.mock("@/lib/notus/redis", () => ({ getStore: () => state.store }));

import { POST } from "@/app/api/not-us/route";
import { GET as download } from "@/app/research/download/[file]/route";
import { exploreCsvResponse } from "@/components/explore/csv-route";
import { readIndex } from "@/lib/ui/data";

const dl = (file: string) => download(new Request("http://x/research/download/" + file), { params: Promise.resolve({ file }) });

describe("POST /api/not-us from another site", () => {
  it("answers 403 and never counts", async () => {
    let touched = false;
    state.store = new Proxy({} as KeyValueStore, { get: () => () => { touched = true; return null; } });
    const res = await POST(new Request("http://x/api/not-us", {
      method: "POST", headers: { origin: "https://evil.example", host: "x" }, body: JSON.stringify({ ein: readIndex().orgs[0].ein }),
    }));
    expect(res.status).toBe(403);
    expect(touched).toBe(false);
    state.store = null;
  });
});

describe("/research/download/<file> path tricks", () => {
  const tricks = ["../../package.json", "..%2F..%2F.env.local", "%2e%2e/%2e%2e/etc/passwd", "/etc/passwd", "confirmed.csv/../../x", "confirmed.csv%00.png", "CONFIRMED.CSV", ".env.local", "..\\..\\x", ""];
  it.each(tricks)("%s is a plain 404 with no file contents", async (file) => {
    const res = await dl(file);
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toContain("text/plain");
    expect(await res.text()).not.toMatch(/root:|KV_REST|"name"/);
  });
  it("a real file is sent as a download that browsers must not sniff", async () => {
    const res = await dl("SHA256SUMS.txt");
    if (res.status === 404) return; // the research pack is not in this checkout
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("content-disposition")).toContain("attachment");
  });
});

describe("/explore/csv query tricks", () => {
  it("an unknown view or a hostile sort falls back to the default and the file name stays clean", async () => {
    const res = exploreCsvResponse(new Request('http://x/explore/csv?view="><script>&sort=\\r\\n=1+1&dir=../'), "en");
    if (res.status === 404) return;
    expect(res.headers.get("content-disposition")).toMatch(/^attachment; filename="owed-explore-[a-z-]+\.csv"$/);
    expect(res.headers.get("content-type")).toContain("text/csv");
  });
});
