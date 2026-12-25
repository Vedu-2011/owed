// "Not found" pages and pictures are made for one request: every page and picture with a [name] in its address waits
// for connection() before it answers.
import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

const steps = vi.hoisted(() => [] as string[]);
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  connection: async () => { steps.push("connection"); },
}));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  notFound: () => { steps.push("notFound"); throw new Error("not found"); },
}));

const ROOT = path.resolve(__dirname, "../..");
const files = readdirSync(path.join(ROOT, "app"), { recursive: true, encoding: "utf8" })
  .filter((f) => f.includes("[") && /(^|\/)(page|opengraph-image)\.tsx$/.test(f)).sort();
type Shown = { default: (props: { params: Promise<Record<string, string>>; searchParams: Promise<object> }) => Promise<unknown> };

describe("an address nobody published", () => {
  it("covers every page and picture with a name in its address", () => expect(files.length).toBeGreaterThanOrEqual(8));

  it.each(files)("%s answers for this request only", async (file) => {
    steps.length = 0;
    const { default: show } = await import(path.join(ROOT, "app", file)) as Shown;
    const word = "zz-made-up-1";
    const answer = await show({ params: Promise.resolve({ ein: word, slug: word }), searchParams: Promise.resolve({}) })
      .catch((err: Error) => err.message);
    expect(steps[0]).toBe("connection");
    if (file.endsWith("page.tsx")) expect(answer).toBe("not found");
    else expect((answer as Response).status).toBe(404);
  }, 30_000);
});
