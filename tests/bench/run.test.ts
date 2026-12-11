import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { runScore, FROZEN_MARKER } from "../../bench/score";
import { runWhatIf } from "../../bench/whatif";
import { parseSplit } from "../../bench/load";
import { runDuck, sqlText } from "../../scripts/match/duck";

// A tiny fake DATA_DIR: made-up names, made-up money, made-up answers. Nothing here is real.
const RUN = "ab".repeat(32);
const orgBase = { name: "Glimmer Wren Acorn Lantern Kite Guild", altName: null, city: "Loamweald", zip: "00001", street: "14 Starling Way" };
const ownerBase = { ownerName: orgBase.name, ownerCity: "Loamweald", ownerZip: "00001", ownerStreet: "14 Starling Way" };

type Spec = {
  id: string; split: "dev" | "frozen"; ownerRow: number; ein: string;
  owner: Record<string, unknown>; org: Record<string, unknown>; answer: string | null; amount: string; claim: string;
};
const specs: Spec[] = [
  { id: "p1", split: "dev", ownerRow: 1, ein: "100000001", owner: {}, org: {}, answer: "same", amount: "100.00", claim: "unclaimed" },
  { id: "p2", split: "dev", ownerRow: 2, ein: "100000002", owner: {}, org: { street: "99 Other Road" }, answer: "same", amount: "50.50", claim: "unclaimed" },
  { id: "p3", split: "dev", ownerRow: 3, ein: "100000003", owner: {}, org: { zip: "00002" }, answer: "different", amount: "20.00", claim: "paid" },
  { id: "p4", split: "dev", ownerRow: 4, ein: "100000004", owner: {}, org: {}, answer: null, amount: "9.00", claim: "unclaimed" },
  { id: "p5", split: "frozen", ownerRow: 5, ein: "100000005", owner: {}, org: {}, answer: "same", amount: "7.00", claim: "unclaimed" },
  { id: "p6", split: "frozen", ownerRow: 6, ein: "100000006", owner: {}, org: { street: "99 Other Road" }, answer: "different", amount: "8.00", claim: "unclaimed" },
];

async function makeDataDir(frozenAnswered = 2, leaveOutFrozenData = false): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), "owed-bench-"));
  await mkdir(join(dir, "bench"));
  await mkdir(join(dir, "bench-private"));
  await mkdir(join(dir, "parquet"));
  await mkdir(join(dir, "match", RUN), { recursive: true });
  const pairsText = `${JSON.stringify({
    version: 1, madeUp: true, createdAt: null,
    pairs: specs.map((s) => ({
      id: s.id, owner: { name: ownerBase.ownerName, city: "Loamweald", zip: "00001" },
      org: { id: s.ein, name: orgBase.name, sortName: null, city: "Loamweald", zip: "00001" },
    })),
  })}\n`;
  await writeFile(join(dir, "bench", "to-label.json"), pairsText);
  const pairSet = createHash("sha256").update(pairsText).digest("hex").slice(0, 16);
  const frozenKept = new Set(specs.filter((s) => s.split === "frozen").slice(0, frozenAnswered).map((s) => s.id));
  const answered = specs.filter((s) => s.answer && (s.split === "dev" || frozenKept.has(s.id)));
  await writeFile(join(dir, "bench", "labels.json"), JSON.stringify({
    version: 1, pairSet, labels: answered.map((s) => ({ id: s.id, answer: s.answer, at: "2026-12-11T00:00:00.000Z" })),
  }));
  await writeFile(join(dir, "bench-private", "split.json"), JSON.stringify({
    version: 1, run: RUN,
    pairs: specs.map((s) => ({ id: s.id, split: s.split, band: s.ownerRow % 2, nameScore: 100, ownerRow: s.ownerRow, ein: s.ein })),
  }));
  const present = specs.filter((s) => !(leaveOutFrozenData && s.split === "frozen"));
  const ownerRows = present.map((s) => `(${s.ownerRow}, ${sqlText(JSON.stringify({ id: s.id, ...ownerBase, ...s.owner }))}::JSON)`);
  const orgRows = present.map((s) => `(${sqlText(JSON.stringify({ ein: s.ein, ...orgBase, ...s.org }))}::JSON)`);
  await runDuck(`
    CREATE TABLE owners(row_id BIGINT, input JSON); INSERT INTO owners VALUES ${ownerRows.join(",")};
    CREATE TABLE organizations(input JSON); INSERT INTO organizations VALUES ${orgRows.join(",")};
  `, join(dir, "match", RUN, "blocks.duckdb"));
  await runDuck(`
    COPY (SELECT * FROM (VALUES ${present.map((s) => `(${sqlText(s.id)}, ${s.amount}::DECIMAL(24,2), ${sqlText(s.claim)})`).join(",")}) t(id, amount, claimState))
    TO ${sqlText(join(dir, "parquet", "controller_orgs.parquet"))} (FORMAT PARQUET);
  `);
  return dir;
}

describe("bench scripts on a made-up data folder", () => {
  let dir: string;
  beforeAll(async () => { dir = await makeDataDir(); });

  it("scores only the dev pairs by default and counts only answered ones", async () => {
    const text = (await runScore(false, dir)).join("\n");
    expect(text).toContain("DEV set · 3 of 4 pairs answered");
    expect(text).toMatch(/Confirmed\s+1 pairs · said same 1/);
    expect(text).toMatch(/Can't tell\s+2 pairs · said same 1 · different 1/);
    // p2 is $50.50; p3's property has a paid claim, so it counts $0; frozen money (p5, p6) is never read.
    expect(text).toContain("Confirmed money in this sample (each property once): $100.00");
    expect(text).not.toMatch(/Glimmer|Loamweald|Starling|FROZEN/);
  });

  it("what-if shows what ignoring a street or ZIP conflict would change", async () => {
    const text = (await runWhatIf(dir)).join("\n");
    expect(text).toContain("PROPOSAL: Ignore a STREET conflict");
    expect(text).toMatch(/Would move to Confirmed: 1 \(people said same 1, different 0/);
    expect(text).toMatch(/Would move to Confirmed: 1 \(people said same 0, different 1/);
    expect(text).toContain("$100.00 -> $150.50");
    // p3 would turn Confirmed under the ZIP rule, but its property has a paid claim, so it adds $0 (not $20.00).
    expect(text).toContain("$100.00 -> $100.00");
    expect(text).not.toContain("$20.00");
    expect(text).toContain("Warning: fewer than 10 pairs move");
  });

  it("refuses the frozen set until every frozen pair has an answer, without using up the run", async () => {
    const partial = await makeDataDir(1);
    await expect(runScore(true, partial, 2)).rejects.toThrow(/Only 1 of 2 FROZEN pairs have an answer/);
    expect(existsSync(join(partial, FROZEN_MARKER))).toBe(false);
    const none = await makeDataDir(0);
    expect((await runScore(true, none, 2)).join(" ")).toMatch(/Waiting for labels: 0 of 2 FROZEN/);
    expect(existsSync(join(none, FROZEN_MARKER))).toBe(false);
  });

  it("scores the frozen set once, then refuses", async () => {
    const full = await makeDataDir();
    const first = (await runScore(true, full, 2)).join("\n");
    expect(first).toContain("FROZEN set · 2 of 2 pairs answered");
    expect(first).toMatch(/Confirmed\s+1 pairs · said same 1/);
    const saved = JSON.parse(await readFile(join(full, FROZEN_MARKER), "utf8"));
    expect(saved.result.answered).toBe(2);
    await expect(runScore(true, full, 2)).rejects.toThrow(/already scored/);
    // The dev run is not blocked by the marker.
    expect((await runScore(false, full)).join("\n")).toContain("DEV set");
  });

  it("never looks up frozen pairs or their money when scoring dev", async () => {
    const devOnly = await makeDataDir(2, true);
    expect((await runScore(false, devOnly)).join("\n")).toContain("DEV set · 3 of 4 pairs answered");
    expect((await runWhatIf(devOnly)).join("\n")).toContain("PROPOSAL");
  });

  it("will not spend the frozen run on a split that is not the full 200 frozen pairs", async () => {
    const short = await makeDataDir();
    await expect(runScore(true, short)).rejects.toThrow(/2 frozen pairs, not 200/);
    expect(existsSync(join(short, FROZEN_MARKER))).toBe(false);
  });

  it("stops when the split file is for different pairs", async () => {
    const broken = await makeDataDir();
    const file = join(broken, "bench-private", "split.json");
    const split = JSON.parse(await readFile(file, "utf8"));
    split.pairs[0].id = "not-a-real-pair";
    await writeFile(file, JSON.stringify(split));
    await expect(runScore(false, broken)).rejects.toThrow(/split\.json does not fit/);
  });
});

describe("parseSplit", () => {
  const good = { version: 1, run: RUN, pairs: [{ id: "a", split: "dev", band: 0, ownerRow: 1, ein: "123456789" }] };
  it("accepts a matching file", () => {
    expect(parseSplit(good, ["a"]).pairs).toHaveLength(1);
  });
  it.each([
    ["extra pair id", { ...good }, ["a", "b"]],
    ["bad split value", { ...good, pairs: [{ ...good.pairs[0], split: "test" }] }, ["a"]],
    ["bad EIN", { ...good, pairs: [{ ...good.pairs[0], ein: "12" }] }, ["a"]],
    ["bad run", { ...good, run: "x" }, ["a"]],
    ["not an object", null, ["a"]],
  ])("rejects %s", (_name, raw, ids) => {
    expect(() => parseSplit(raw, ids)).toThrow(/split\.json/);
  });
});
