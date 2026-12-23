// Accuracy-300: joins the private key + the three AI reviewers' label files into the committed labels.json.
//   LABEL_DIR=<private gf6/accuracy-300 folder>  npx tsx analysis/accuracy-300/build.ts
// labels.json keeps every pair's answers (a, b, c) plus band, rows and dollars. Names, reasons and the matcher's
// own "why" lines are kept only for pairs that were not a clean "same" from both reviewers (all are organizations).
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ANSWERS } from "./tally";
import type { Answer, LabelRow, NeutralLabels } from "./tally";
import { BANDS } from "./bands";
import type { Band } from "./bands";

type Label = { answer: Answer; reason: string };
type LabelFile = { reviewer: string; labels: Record<string, Label> };
type KeyPair = { id: string; fresh: boolean; ein: string; rows: number; dollars: number; band: Band; why: string[]; reasonCodes: string[] };
type BlindPair = { id: string; owner: { name: string; city: string | null; zip: string | null }; org: { name: string; sortName: string | null } };

export type DetailRow = LabelRow & {
  /** The matcher's name match was with the IRS sort name, not the legal name (from its own "why" lines). */
  sortNameMatch: boolean;
  /** Only for A151–A300: the neutral re-run of reviewer 2 and, where needed, its tie-break. */
  neutral?: NeutralLabels;
  ownerName?: string; orgName?: string; orgSortName?: string | null; ein?: string;
  reasons?: { a: string; b: string; c: string | null; neutralB?: string; neutralC?: string | null }; matcherWhy?: string[];
};

export const SORT_NAME_WHY = "Exact name match with IRS SORT_NAME";

const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8")) as T;

function checkLabel(id: string, label: Label | undefined, who: string): Label {
  if (!label || !ANSWERS.includes(label.answer) || typeof label.reason !== "string" || !label.reason.trim()) {
    throw new Error(`${who} has no valid label for ${id}.`);
  }
  return label;
}

/** Sensitivity labels: reviewer 2 re-run with neutral instructions (A151–A300) and its own blind tie-break. */
export type NeutralFiles = { b: LabelFile; c: LabelFile };

export function buildRows(
  key: KeyPair[], blind: BlindPair[], a: LabelFile, b: LabelFile, c: LabelFile, neutral: NeutralFiles,
): DetailRow[] {
  const blindById = new Map(blind.map((p) => [p.id, p]));
  return key.map((p) => {
    if (!BANDS.includes(p.band)) throw new Error(`Unknown band for ${p.id}.`);
    const la = checkLabel(p.id, a.labels[p.id], "Reviewer 1");
    const lb = checkLabel(p.id, b.labels[p.id], "Reviewer 2");
    const disagree = la.answer !== lb.answer;
    const lc = disagree ? checkLabel(p.id, c.labels[p.id], "Reviewer 3") : null;
    const nb = neutral.b.labels[p.id] ? checkLabel(p.id, neutral.b.labels[p.id], "Neutral reviewer 2") : null;
    const nc = nb && nb.answer !== la.answer && nb.answer !== lb.answer
      ? checkLabel(p.id, neutral.c.labels[p.id], "Neutral tie-break")
      : null;
    const base: DetailRow = {
      id: p.id, fresh: p.fresh, band: p.band, rows: p.rows, dollars: p.dollars,
      a: la.answer, b: lb.answer, c: lc ? lc.answer : null,
      sortNameMatch: p.why.includes(SORT_NAME_WHY),
      ...(nb ? { neutral: { b: nb.answer, c: nc ? nc.answer : null } } : {}),
    };
    const clean = [la, lb, lc, nb, nc].every((l) => l === null || l.answer === "same");
    if (clean) return base;
    const pair = blindById.get(p.id);
    if (!pair) throw new Error(`No blind pair for ${p.id}.`);
    return {
      ...base,
      ownerName: pair.owner.name, orgName: pair.org.name, orgSortName: pair.org.sortName, ein: p.ein,
      reasons: {
        a: la.reason, b: lb.reason, c: lc ? lc.reason : null,
        ...(nb ? { neutralB: nb.reason, neutralC: nc ? nc.reason : null } : {}),
      },
      matcherWhy: p.why,
    };
  });
}

function main() {
  const dir = process.env.LABEL_DIR;
  if (!dir) throw new Error("Set LABEL_DIR to the private accuracy-300 folder.");
  const key = readJson<{ run: string; pairs: KeyPair[] }>(join(dir, "key.json"));
  const blind = [
    ...readJson<{ pairs: BlindPair[] }>(join(dir, "to-label-1.json")).pairs,
    ...readJson<{ pairs: BlindPair[] }>(join(dir, "to-label-2.json")).pairs,
  ];
  const a = readJson<LabelFile>(join(dir, "labels-a.json"));
  const quarters = ["q1", "q2", "q3", "q4"].map((q) => readJson<LabelFile>(join(dir, `labels-b-${q}.json`)));
  const b: LabelFile = { reviewer: quarters.map((q) => q.reviewer).join(", "), labels: Object.assign({}, ...quarters.map((q) => q.labels)) };
  const c = readJson<LabelFile>(join(dir, "labels-c.json"));
  const neutralQuarters = ["q3", "q4"].map((q) => readJson<LabelFile>(join(dir, `labels-b2-${q}.json`)));
  const neutral: NeutralFiles = {
    b: { reviewer: neutralQuarters.map((q) => q.reviewer).join(", "), labels: Object.assign({}, ...neutralQuarters.map((q) => q.labels)) },
    c: readJson<LabelFile>(join(dir, "labels-c2.json")),
  };
  const rows = buildRows(key.pairs, blind, a, b, c, neutral);
  const out = {
    version: 1,
    run: key.run,
    reviewers: {
      a: `${a.reviewer} — AI, not a person`,
      b: `${b.reviewer} — four fresh Claude Sonnet subagents (AI), 75 pairs each`,
      c: `${c.reviewer} — fresh Claude Sonnet subagent (AI), only the A/B disagreements`,
      neutralB: `${neutral.b.reviewer} — sensitivity: reviewer 2 re-run on A151–A300 with instructions that name no example from the data (AI)`,
      neutralC: `${neutral.c.reviewer} — fresh Claude Sonnet subagent (AI), only the new disagreements of that re-run`,
    },
    pairs: rows,
  };
  writeFileSync(join(__dirname, "labels.json"), `${JSON.stringify(out, null, 2)}\n`);
  console.log(JSON.stringify({ pairs: rows.length, disagreements: rows.filter((r) => r.a !== r.b).length }));
}

if (require.main === module) main();
