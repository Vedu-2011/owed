import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let requestHost = "localhost:3003";
vi.mock("next/server", () => ({ connection: async () => undefined, after: (fn: () => void) => fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ host: requestHost }) }));

import { DELETE, GET, POST } from "@/app/label/api/route";
import LabelPage from "@/app/label/page";
import { readOrCreateKey } from "@/components/label/files";
import { LABEL_KEY_HEADER } from "@/components/label/key";

import { madeUpPairsFile } from "./fixtures";

let dataDir: string;
let bench: string;
let key: string;

function call(method: "GET" | "POST" | "DELETE", body?: unknown, withKey: string | null = key) {
  const request = new Request("http://localhost:3003/label/api", {
    method,
    headers: { "content-type": "application/json", ...(withKey ? { [LABEL_KEY_HEADER]: withKey } : {}) },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  return method === "GET" ? GET(request) : method === "POST" ? POST(request) : DELETE(request);
}

async function pairSet(): Promise<string> {
  return (await (await call("GET")).json()).pairSet;
}

async function answer(id: string, value: string) {
  return call("POST", { id, answer: value, pairSet: await pairSet() });
}

async function savedLabels() {
  return JSON.parse(await readFile(path.join(bench, "labels.json"), "utf8"));
}

const ids = (labels: { id: string }[]) => labels.map((entry) => entry.id);

beforeEach(async () => {
  dataDir = await mkdtemp(path.join(tmpdir(), "owed-label-"));
  bench = path.join(dataDir, "bench");
  await mkdir(bench, { recursive: true });
  await writeFile(path.join(bench, "to-label.json"), JSON.stringify(madeUpPairsFile()));
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL", "");
  vi.stubEnv("VERCEL_ENV", "");
  vi.stubEnv("DATA_DIR", dataDir);
  requestHost = "localhost:3003";
  key = await readOrCreateKey(bench);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("label API (local)", () => {
  it("GET returns the pairs, a pair-set id and no answers on a fresh start", async () => {
    const response = await call("GET");
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.pairs).toHaveLength(3);
    expect(body.labels).toEqual([]);
    expect(body.madeUp).toBe(true);
    expect(body.pairSet).toMatch(/^[0-9a-f]{16}$/);
  });

  it("POST saves to labels.json right away, with the pair-set id", async () => {
    expect((await answer("T001", "same")).status).toBe(200);
    const file = await savedLabels();
    expect(file.labels).toHaveLength(1);
    expect(file.labels[0]).toMatchObject({ id: "T001", answer: "same" });
    expect(file.pairSet).toBe(await pairSet());
  });

  it("resumes: a new GET (like reopening the page) sees the saved answers", async () => {
    await answer("T001", "same");
    await answer("T002", "cant_tell");
    expect(ids((await (await call("GET")).json()).labels)).toEqual(["T001", "T002"]);
  });

  it("DELETE undoes only the last answer and saves that", async () => {
    await answer("T001", "same");
    await answer("T002", "different");
    const last = (await savedLabels()).labels[1];
    const response = await call("DELETE", { expectId: "T002", expectAt: last.at });
    expect(response.status).toBe(200);
    expect((await response.json()).removed.id).toBe("T002");
    expect(ids((await savedLabels()).labels)).toEqual(["T001"]);
  });

  it("rejects a bad answer, an unknown pair and a broken body with 400 and saves nothing", async () => {
    const set = await pairSet();
    expect((await call("POST", { id: "T001", answer: "maybe", pairSet: set })).status).toBe(400);
    expect((await call("POST", { id: "NOPE", answer: "same", pairSet: set })).status).toBe(400);
    expect((await call("POST", "{")).status).toBe(400);
    await expect(savedLabels()).rejects.toThrow();
  });

  it("explains a broken or missing pairs file in plain words", async () => {
    await writeFile(path.join(bench, "to-label.json"), "");
    expect((await (await call("GET")).json()).error).toMatch(/not valid JSON/);
    await import("node:fs/promises").then((fs) => fs.rename(path.join(bench, "to-label.json"), path.join(bench, "old.json")));
    const response = await call("GET");
    expect(response.status).toBe(400);
    expect((await response.json()).error).toMatch(/No pairs yet/);
  });
});

describe("only the right person, only the screen they see", () => {
  it("every method is 404 without the key or with a wrong key", async () => {
    for (const withKey of [null, "0".repeat(32)]) {
      expect((await call("GET", undefined, withKey)).status).toBe(404);
      expect((await call("POST", { id: "T001", answer: "same" }, withKey)).status).toBe(404);
      expect((await call("DELETE", { expectId: "T001", expectAt: "x" }, withKey)).status).toBe(404);
    }
    await expect(savedLabels()).rejects.toThrow();
  });

  it("a stale screen cannot answer a pair that is not next, and cannot answer twice (409)", async () => {
    await answer("T001", "same");
    expect((await answer("T001", "different")).status).toBe(409);
    expect((await answer("T003", "same")).status).toBe(409);
    expect((await savedLabels()).labels).toHaveLength(1);
  });

  it("undo from a stale screen removes nothing (409)", async () => {
    await answer("T001", "same");
    const first = (await savedLabels()).labels[0];
    await answer("T002", "different");
    expect((await call("DELETE", { expectId: "T001", expectAt: first.at })).status).toBe(409);
    expect(ids((await savedLabels()).labels)).toEqual(["T001", "T002"]);
  });

  it("undo checks the exact answer, not just the pair (another device redid it)", async () => {
    await answer("T001", "same");
    const seenOnScreen = (await savedLabels()).labels[0];
    await call("DELETE", { expectId: "T001", expectAt: seenOnScreen.at });
    await new Promise((resolve) => setTimeout(resolve, 5));
    await answer("T001", "different");
    expect((await call("DELETE", { expectId: "T001", expectAt: seenOnScreen.at })).status).toBe(409);
    expect((await savedLabels()).labels[0].answer).toBe("different");
  });

  it("without DATA_DIR an unknown caller just gets 404, not a setup message", async () => {
    vi.stubEnv("DATA_DIR", "");
    const response = await call("GET");
    expect(response.status).toBe(404);
  });

  it("answers never carry over to a new pairs file", async () => {
    const oldSet = await pairSet();
    await answer("T001", "same");
    const changed = madeUpPairsFile();
    changed.pairs[0].org.name = "Pebble Lark Parent Teacher Association";
    await writeFile(path.join(bench, "to-label.json"), JSON.stringify(changed));
    const response = await call("GET");
    expect(response.status).toBe(400);
    expect((await response.json()).error).toMatch(/different pairs file/);
    expect((await call("POST", { id: "T002", answer: "same", pairSet: oldSet })).status).toBe(400);
    expect(ids((await savedLabels()).labels)).toEqual(["T001"]);
  });

  it("two quick clicks on the same screen save one answer, not two", async () => {
    const set = await pairSet();
    const results = await Promise.all([
      call("POST", { id: "T001", answer: "same", pairSet: set }),
      call("POST", { id: "T001", answer: "same", pairSet: set }),
    ]);
    expect(results.map((response) => response.status).sort()).toEqual([200, 409]);
    expect((await savedLabels()).labels).toHaveLength(1);
  });
});

describe("the page", () => {
  const props = (key?: string) => ({ searchParams: Promise.resolve(key ? { key } : {}) });

  it("on this Mac without a key: asks for the private link and never hands the key to the page", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => undefined);
    const page = await LabelPage(props());
    expect(JSON.stringify(page)).not.toContain(key);
    expect(JSON.stringify(page)).toContain("private label link");
    expect(info.mock.calls[0][0]).toContain(`/label?key=${key}`);
    info.mockRestore();
  });

  it("with the key: the tool opens", async () => {
    const page = await LabelPage(props(key));
    expect(JSON.stringify(page)).not.toContain("private label link");
  });

  it("from another device: 404 without the key, opens with it", async () => {
    requestHost = "10.0.0.5:3003";
    await expect(LabelPage(props())).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
    await expect(LabelPage(props("0".repeat(32)))).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
    await expect(LabelPage(props(key))).resolves.toBeTruthy();
  });

  it("a faked Host: localhost from another device still never gets the key", async () => {
    vi.spyOn(console, "info").mockImplementation(() => undefined);
    requestHost = "localhost:3003";
    expect(JSON.stringify(await LabelPage(props()))).not.toContain(key);
  });

  it("a localhost-looking host name is not localhost", async () => {
    requestHost = "localhost.evil:3003";
    await expect(LabelPage(props())).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
  });
});

describe("label tool is off in production", () => {
  for (const [name, value] of [
    ["NODE_ENV", "production"],
    ["VERCEL", "1"],
  ] as const) {
    it(`returns 404 for GET, POST, DELETE and the page when ${name}=${value}, even with the key`, async () => {
      vi.stubEnv(name, value);
      expect((await call("GET")).status).toBe(404);
      expect((await call("POST", { id: "T001", answer: "same" })).status).toBe(404);
      expect((await call("DELETE", { expectId: "T001", expectAt: "x" })).status).toBe(404);
      await expect(LabelPage({ searchParams: Promise.resolve({ key }) })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
      await expect(savedLabels()).rejects.toThrow();
    });
  }
});
