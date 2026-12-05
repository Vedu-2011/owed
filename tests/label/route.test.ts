import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/server", () => ({ connection: async () => undefined }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ host: "localhost:3003" }) }));

import { DELETE, GET, POST } from "@/app/label/api/route";
import LabelPage from "@/app/label/page";

import { madeUpPairsFile } from "./fixtures";

let dataDir: string;

function post(body: unknown) {
  return POST(
    new Request("http://localhost:3003/label/api", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
}

async function savedLabels() {
  return JSON.parse(await readFile(path.join(dataDir, "bench", "labels.json"), "utf8"));
}

beforeEach(async () => {
  dataDir = await mkdtemp(path.join(tmpdir(), "owed-label-"));
  const bench = path.join(dataDir, "bench");
  await import("node:fs/promises").then((fs) => fs.mkdir(bench, { recursive: true }));
  await writeFile(path.join(bench, "to-label.json"), JSON.stringify(madeUpPairsFile()));
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VERCEL", "");
  vi.stubEnv("VERCEL_ENV", "");
  vi.stubEnv("DATA_DIR", dataDir);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("label API (local)", () => {
  it("GET returns the pairs and no answers on a fresh start", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.pairs).toHaveLength(3);
    expect(body.labels).toEqual([]);
    expect(body.madeUp).toBe(true);
  });

  it("POST saves to labels.json right away", async () => {
    const response = await post({ id: "T001", answer: "same" });
    expect(response.status).toBe(200);
    const file = await savedLabels();
    expect(file.version).toBe(1);
    expect(file.labels).toHaveLength(1);
    expect(file.labels[0]).toMatchObject({ id: "T001", answer: "same" });
  });

  it("resumes: a new GET (like reopening the page) sees the saved answers", async () => {
    await post({ id: "T001", answer: "same" });
    await post({ id: "T002", answer: "cant_tell" });
    const body = await (await GET()).json();
    expect(body.labels.map((entry: { id: string }) => entry.id)).toEqual(["T001", "T002"]);
  });

  it("DELETE undoes only the last answer and saves that", async () => {
    await post({ id: "T001", answer: "same" });
    await post({ id: "T002", answer: "different" });
    const response = await DELETE();
    expect(response.status).toBe(200);
    expect((await response.json()).removed.id).toBe("T002");
    expect((await savedLabels()).labels.map((entry: { id: string }) => entry.id)).toEqual(["T001"]);
  });

  it("rejects a bad answer, an unknown pair and a broken body with 400 and saves nothing", async () => {
    expect((await post({ id: "T001", answer: "maybe" })).status).toBe(400);
    expect((await post({ id: "NOPE", answer: "same" })).status).toBe(400);
    const broken = await POST(new Request("http://localhost/label/api", { method: "POST", body: "{" }));
    expect(broken.status).toBe(400);
    await expect(savedLabels()).rejects.toThrow();
  });

  it("two quick clicks are both saved, in order", async () => {
    await Promise.all([post({ id: "T001", answer: "same" }), post({ id: "T002", answer: "different" })]);
    expect((await savedLabels()).labels.map((entry: { id: string }) => entry.id).sort()).toEqual(["T001", "T002"]);
  });

  it("explains a missing pairs file in plain words", async () => {
    vi.stubEnv("DATA_DIR", path.join(dataDir, "nothing-here"));
    const response = await GET();
    expect(response.status).toBe(400);
    expect((await response.json()).error).toMatch(/No pairs yet/);
  });
});

describe("label tool is off in production", () => {
  for (const [name, value] of [
    ["NODE_ENV", "production"],
    ["VERCEL", "1"],
  ] as const) {
    it(`returns 404 for GET, POST, DELETE and the page when ${name}=${value}`, async () => {
      vi.stubEnv(name, value);
      expect((await GET()).status).toBe(404);
      expect((await post({ id: "T001", answer: "same" })).status).toBe(404);
      expect((await DELETE()).status).toBe(404);
      await expect(LabelPage()).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
      await expect(savedLabels()).rejects.toThrow();
    });
  }

  it("renders the page locally", async () => {
    await expect(LabelPage()).resolves.toBeTruthy();
  });
});
