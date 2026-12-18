// /research helpers: Wilson math, accuracy checks traced to their files, safe downloads, left-behind suppression, strings.
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  GF_CHECK, accuracyChecks, downloadPath, listDownloads, parseSums, precision, readLeftBehind, wilson,
} from "@/lib/ui/research";
import { RESEARCH_EN, RESEARCH_ES } from "@/lib/ui/research-strings";
import { UI_EN, UI_ES } from "@/lib/ui/strings";

const round1 = (x: number) => Math.round(x * 1000) / 10;

describe("wilson", () => {
  it("matches the ranges the scoring scripts wrote into bench/results.json", () => {
    const bench = JSON.parse(readFileSync(path.join(process.cwd(), "bench/results.json"), "utf8"));
    const first = wilson(bench.previous.confirmedRight, bench.previous.confirmedShown)!;
    expect(round1(first.lo)).toBe(Number(bench.previous.context.rangeLow));
    expect(round1(first.hi)).toBe(Number(bench.previous.context.rangeHigh));
    const c = bench.fresh.confirmed;
    const fresh = wilson(c.right, c.right + c.different)!;
    expect(round1(fresh.lo)).toBe(Number(c.rangeLow));
    expect(round1(fresh.hi)).toBe(Number(c.rangeHigh));
  });

  it("gives the 96.3% lower bound DATA-NOTES states for 100 of 100", () => {
    expect(round1(wilson(100, 100)!.lo)).toBe(96.3);
  });

  it("refuses impossible input", () => {
    expect(wilson(0, 0)).toBeNull();
    expect(wilson(5, 4)).toBeNull();
    expect(wilson(-1, 4)).toBeNull();
    expect(wilson(1.5, 4)).toBeNull();
  });
});

describe("accuracyChecks", () => {
  it("lists all four Confirmed checks, oldest first, and their counts add up", () => {
    const checks = accuracyChecks();
    expect(checks.map((c) => c.id)).toEqual(["first", "fresh", "street", "gf"]);
    for (const c of checks) expect(c.same + c.different + c.cantTell).toBe(c.shown);
    expect(checks[0].beforeFix).toBe(true);
    expect(checks[0].different).toBe(2);
  });

  it("the Dec 17 check is the one written in docs/DATA-NOTES.md", () => {
    const notes = readFileSync(path.join(process.cwd(), "docs/DATA-NOTES.md"), "utf8");
    expect(notes).toContain("### Fresh accuracy check: 100 new random Confirmed pairs (Dec 17 2026)");
    expect(notes).toContain(`Result: right ${GF_CHECK.same}, wrong ${GF_CHECK.different}, unsure ${GF_CHECK.cantTell}.`);
    expect(notes).toContain(`agreed on ${GF_CHECK.agree} of ${GF_CHECK.agreeOf} pairs`);
    expect(round1(precision(GF_CHECK)!.lo)).toBe(96.3);
  });
});

describe("downloads", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "owed-research-"));
  mkdirSync(path.join(dir, "download"));
  writeFileSync(path.join(dir, "download", "confirmed.csv"), "a,b\n1,2\n");
  const sha = "a".repeat(64);
  writeFileSync(path.join(dir, "download", "SHA256SUMS.txt"), `${sha}  confirmed.csv\n`);

  it("only serves names on the list", () => {
    expect(downloadPath("confirmed.csv", dir)).not.toBeNull();
    expect(downloadPath("../index.json", dir)).toBeNull();
    expect(downloadPath("index.json", dir)).toBeNull();
    expect(downloadPath("groups.csv", dir)).toBeNull(); // on the list but not there yet
  });

  it("lists files that exist with size and hash", () => {
    const files = listDownloads(dir);
    const c = files.find((f) => f.id === "confirmed")!;
    expect(c.bytes).toBe(8);
    expect(c.sha256).toBe(sha);
    expect(c.href).toBe("/research/download/confirmed.csv");
    expect(files.find((f) => f.id === "groups")).toBeUndefined();
  });

  it("reads sha256sum lines, with or without a star", () => {
    const m = parseSums(`${sha}  confirmed.csv\n${"b".repeat(64)} *dir/groups.csv\nnot a line\n`);
    expect(m.get("confirmed.csv")).toBe(sha);
    expect(m.get("groups.csv")).toBe("b".repeat(64));
    expect(m.size).toBe(2);
  });
});

describe("readLeftBehind", () => {
  const base = {
    title: "t", dataDates: { controllerFile: "2026-12-16", irsFile: "2026-12-07" }, disclosure: "Aggregates only.",
    reproduce: { command: "node analysis/run.ts", seed: 1 },
    headline: { orgs: 1000, confirmedOrgs: 10, rate: 0.01, rateLo: 0.005, rateHi: 0.02 },
  };
  const cell = (over: object) => ({ id: "x", label: "X", orgs: 100, confirmed: 7, rate: 0.07, rateLo: 0.03, rateHi: 0.14, suppressed: false, ...over });
  const write = (doc: object) => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "owed-left-"));
    mkdirSync(path.join(dir, "research"));
    writeFileSync(path.join(dir, "research", "left-behind.json"), JSON.stringify(doc));
    return dir;
  };

  it("returns null when the file is missing", () => {
    expect(readLeftBehind(mkdtempSync(path.join(os.tmpdir(), "owed-none-")))).toBeNull();
  });

  it("reads a good file", () => {
    const d = readLeftBehind(write({ ...base, partitions: [{ id: "p", title: "P", cells: [cell({}), cell({ id: "y", confirmed: null, rate: null, rateLo: null, rateHi: null, suppressed: true })] }] }));
    expect(d?.partitions[0].cells).toHaveLength(2);
  });

  it("refuses a file that shows a count of 1 to 4", () => {
    expect(readLeftBehind(write({ ...base, partitions: [{ id: "p", title: "P", cells: [cell({ confirmed: 3 })] }] }))).toBeNull();
  });

  it("refuses a suppressed cell that still carries its count", () => {
    expect(readLeftBehind(write({ ...base, partitions: [{ id: "p", title: "P", cells: [cell({ suppressed: true })] }] }))).toBeNull();
  });
});

describe("research strings", () => {
  it("English and Spanish have the same keys and lists of the same length", () => {
    expect(Object.keys(RESEARCH_ES).sort()).toEqual(Object.keys(RESEARCH_EN).sort());
    expect(RESEARCH_ES.limits).toHaveLength(RESEARCH_EN.limits.length);
    expect(RESEARCH_ES.open).toHaveLength(RESEARCH_EN.open.length);
    expect(Object.keys(RESEARCH_ES.downloadNames).sort()).toEqual(Object.keys(RESEARCH_EN.downloadNames).sort());
  });

  it("carries the safety and learning lines", () => {
    expect(RESEARCH_EN.safetyLine).toBe(UI_EN.safetyLine);
    expect(RESEARCH_ES.safetyLine).toBe(UI_ES.safetyLine);
    expect(RESEARCH_EN.learningLine).toBe("For learning and checking only. Not financial or legal advice.");
  });

  it("has no email address and points contact at the repository", () => {
    const all = JSON.stringify(RESEARCH_EN) + JSON.stringify(RESEARCH_ES);
    expect(all).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    expect(RESEARCH_EN.work).toMatch(/GitHub/);
  });
});
