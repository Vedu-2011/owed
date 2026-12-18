import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { render } from "../../docs/gf/video.ts";

const ROOT = process.cwd();
const read = (f: string) => readFileSync(path.join(ROOT, f), "utf8");

describe("video script", () => {
  it("SCRIPT.md and VOICEOVER.txt are exactly what docs/gf/video.ts builds from the data today", () => {
    const { script, voice } = render();
    expect(read("docs/gf/SCRIPT.md")).toBe(script);
    expect(read("docs/gf/VOICEOVER.txt")).toBe(voice);
  });

  it("script-check finds every spoken number in the data files (0 FAIL)", () => {
    const out = execFileSync("node", ["scripts/video/script-check.mjs"], { cwd: ROOT, encoding: "utf8" });
    expect(out).toContain("ALL PASS");
  });
});
