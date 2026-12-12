// Traces every number in docs/DEVPOST.md that has a <!-- src: ... --> comment to its source file.
// Forms: "N <!-- src: path -->" (the number right before the comment), "<!-- src: path | token -->" (the token),
// "<!-- src: run: ... -->" (printed by a command; not checked here). Paths starting with ~/ are outside the repo and are
// skipped when the file is missing (CI); they were checked by hand on the day of writing.
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const devpost = readFileSync(path.join(ROOT, "docs/DEVPOST.md"), "utf8");
const START = "\n--- START OF DEVPOST TEXT ---";
const END = "\n--- END OF DEVPOST TEXT ---";
const body = devpost.slice(devpost.indexOf(START) + START.length, devpost.indexOf(END));

const norm = (s: string) => s.replace(/[$,]/g, "").toLowerCase();
const COMMENT = /<!--\s*src:\s*([^|>]+?)\s*(?:\|\s*([^>]+?))?\s*-->/g;

type Ref = { file: string; token: string };

function refs(): Ref[] {
  const out: Ref[] = [];
  for (const m of body.matchAll(COMMENT)) {
    const before = body.slice(0, m.index).replace(/[\s)*]+$/, "");
    const lastNumber = before.match(/\$?[\d][\d,]*(?:\.\d+)?$/)?.[0];
    const token = m[2] ?? lastNumber;
    if (!token) throw new Error(`No number or token before: ${m[0]}`);
    out.push({ file: m[1], token });
  }
  return out;
}

describe("docs/DEVPOST.md numbers", () => {
  const all = refs();
  it("has plenty of traced numbers", () => {
    expect(all.length).toBeGreaterThan(30);
  });
  it("every traced number is in its source file", () => {
    const bad: string[] = [];
    for (const r of all) {
      if (r.file.startsWith("run:")) continue;
      const file = r.file.startsWith("~/") ? path.join(homedir(), r.file.slice(2)) : path.join(ROOT, r.file);
      if (!existsSync(file)) {
        if (r.file.startsWith("~/")) continue;
        bad.push(`${r.token} -> missing file ${r.file}`);
        continue;
      }
      const tok = norm(r.token).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const whole = new RegExp(`(?<![\\d.])${tok}(?![\\d])`);
      if (!whole.test(norm(readFileSync(file, "utf8")))) bad.push(`${r.token} -> not in ${r.file}`);
    }
    expect(bad).toEqual([]);
  });
  it("headline totals match the live index exactly", () => {
    const idx = JSON.parse(readFileSync(path.join(ROOT, "public-data/live/index.json"), "utf8"));
    // Expected values are read from the published data, never typed here: when the data is re-made,
    // this test fails until DEVPOST.md quotes the new numbers.
    const dollars = (cents: string) =>
      `$${Number(cents).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    expect(idx.totals.confirmed.cents).toMatch(/^\d+\.\d{2}$/);
    expect(idx.totals.likely.cents).toMatch(/^\d+\.\d{2}$/);
    for (const n of [
      idx.totals.confirmed.orgsWithCash, idx.totals.confirmed.properties, idx.totals.confirmed.orgs,
      idx.totals.likely.properties, idx.totals.likely.orgs, idx.totals.cantTell.properties, idx.totals.cantTell.orgs,
    ]) expect(Number.isInteger(n)).toBe(true);
    expect(body).toContain(dollars(idx.totals.confirmed.cents));
    expect(body).toContain(dollars(idx.totals.likely.cents));
  });
  it("is the right length for Devpost (10,000 to 13,000 characters without comments)", () => {
    const len = body.replace(/\s*<!--[\s\S]*?-->/g, "").length;
    expect(len).toBeGreaterThanOrEqual(10000);
    expect(len).toBeLessThanOrEqual(13000);
  });
  it("has no email or phone number", () => {
    const clean = body.replace(/<!--[\s\S]*?-->/g, "");
    expect(clean).not.toMatch(/@|\b\d{3}[-. ]\d{3}[-. ]\d{4}\b/);
  });
});

describe("docs/DEVPOST-PASTE.md", () => {
  const paste = readFileSync(path.join(ROOT, "docs/DEVPOST-PASTE.md"), "utf8");
  const plain = body.replace(/\s*<!--[\s\S]*?-->/g, "");
  const nums = (t: string) => new Set(t.match(/\$?\d[\d,]*(?:\.\d+)?/g)?.map((n) => n.replace(/[$,]/g, "")) ?? []);
  it("stays under 13,000 characters", () => {
    expect(paste.length).toBeLessThan(13000);
  });
  it("has a tagline of 60 characters or fewer", () => {
    const tag = paste.match(/## Field: Tagline[^\n]*\n(.+)\n/)?.[1] ?? "";
    expect(tag.length).toBeGreaterThan(0);
    expect(tag.length).toBeLessThanOrEqual(60);
  });
  it("only quotes numbers that are also in DEVPOST.md", () => {
    const known = nums(plain);
    const preface = paste.split("## Field: Project name")[0];
    const extra = [...nums(paste.replace(preface, ""))].filter((n) => !known.has(n) && !["3", "60", "5", "00", "01"].includes(n));
    expect(extra).toEqual([]);
  });
  it("keeps the real numbers and no src comments", () => {
    expect(paste).toContain("147");
    expect(paste).not.toContain("<!--");
    expect(paste).not.toMatch(/@/);
  });
});
