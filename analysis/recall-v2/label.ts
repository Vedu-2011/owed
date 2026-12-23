// Recall v2 labeling with the Claude API: two independent blind reviewers per pair (A in file order, B reversed).
//   OUT_DIR=<scratch from draw.ts>  [ONLY=a:1]  npx tsx analysis/recall-v2/label.ts
// Resumable: a batch whose labels file exists is skipped. Logs tokens + dollars per call to analysis/recall-v2/spend.json.
// The API key is read from ~/.config/anthropic/api-key into memory only. It is never printed or written anywhere.
import { existsSync, readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { parseLabels, SYSTEM_PROMPT, userMessage } from "./prompt";
import type { Answer, BlindPair } from "./prompt";

export const MODEL = "claude-sonnet-5-5";
export const PRICE = { inputPerMTok: 2, outputPerMTok: 10, cacheReadPerMTok: 0.1, cacheWritePerMTok: 2.5 } as const;
export const HARD_STOP_USD = 8;
const NEXT_CALL_RESERVE_USD = 0.1;
const MAX_TRIES = 2;
const PARALLEL = 4;
const SPEND_FILE = new URL("./spend.json", import.meta.url);

export type Usage = {
  input_tokens: number;
  output_tokens: number;
  cache_read_input_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
};
export type SpendRow = {
  at: string; reviewer: string; batch: number; attempt: number;
  inputTokens: number; outputTokens: number; usd: number; complete: boolean;
};

export function costUsd(u: Usage): number {
  return (u.input_tokens * PRICE.inputPerMTok + u.output_tokens * PRICE.outputPerMTok
    + (u.cache_read_input_tokens ?? 0) * PRICE.cacheReadPerMTok
    + (u.cache_creation_input_tokens ?? 0) * PRICE.cacheWritePerMTok) / 1e6;
}

function loadSpend(): SpendRow[] {
  if (!existsSync(SPEND_FILE)) return [];
  return (JSON.parse(readFileSync(SPEND_FILE, "utf8")) as { rows: SpendRow[] }).rows;
}
let spend: SpendRow[] = loadSpend();
const total = () => spend.reduce((s, r) => s + r.usd, 0);

async function saveSpend() {
  const summary = {
    model: MODEL, price: PRICE, hardStopUsd: HARD_STOP_USD, calls: spend.length,
    inputTokens: spend.reduce((s, r) => s + r.inputTokens, 0),
    outputTokens: spend.reduce((s, r) => s + r.outputTokens, 0),
    totalUsd: Math.round(total() * 10000) / 10000,
    rows: spend,
  };
  await writeFile(SPEND_FILE, JSON.stringify(summary, null, 1) + "\n");
}

async function callApi(key: string, pairs: readonly BlindPair[]): Promise<{ text: string; usage: Usage }> {
  for (let wait = 5000; ; wait *= 2) {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: MODEL, max_tokens: 4000, thinking: { type: "between_tools" }, system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: userMessage(pairs) }],
      }),
    });
    if (response.ok) {
      const body = (await response.json()) as { content: { type: string; text?: string }[]; usage: Usage };
      return { text: body.content.filter((c) => c.type === "text").map((c) => c.text).join(""), usage: body.usage };
    }
    const detail = (await response.text()).slice(0, 300);
    if ((response.status === 429 || response.status >= 500) && wait <= 80000) {
      console.error(`API ${response.status}, retrying in ${wait / 1000}s`);
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    throw new Error(`API error ${response.status}: ${detail}`);
  }
}

async function labelBatch(key: string, outDir: string, reviewer: "a" | "b", batch: number) {
  const target = join(outDir, `blind-${reviewer}`, `labels-${batch}.json`);
  if (existsSync(target)) return;
  const file = JSON.parse(readFileSync(join(outDir, `to-label-${batch}.json`), "utf8")) as { pairs: BlindPair[] };
  const pairs = reviewer === "a" ? file.pairs : [...file.pairs].reverse();
  const ids = pairs.map((p) => p.id);
  let labels: Record<string, Answer> = {};
  for (let attempt = 1; attempt <= MAX_TRIES && Object.keys(labels).length < ids.length; attempt++) {
    if (total() + NEXT_CALL_RESERVE_USD > HARD_STOP_USD) throw new Error(`HARD STOP: spent $${total().toFixed(4)}`);
    const { text, usage } = await callApi(key, pairs);
    const got = parseLabels(text, ids);
    labels = { ...got, ...labels };
    const row: SpendRow = {
      at: new Date().toISOString(), reviewer, batch, attempt,
      inputTokens: usage.input_tokens, outputTokens: usage.output_tokens, usd: costUsd(usage),
      complete: Object.keys(got).length === ids.length,
    };
    spend = [...spend, row];
    await saveSpend();
  }
  const filled = Object.fromEntries(ids.map((id) => [id, labels[id] ?? "cant_tell"]));
  const missing = ids.length - Object.keys(labels).length;
  await writeFile(target, JSON.stringify({ labels: filled, unlabelledAfterRetries: missing }), { mode: 0o600 });
  console.log(`${reviewer}:${batch} done (missing ${missing}) · total $${total().toFixed(4)}`);
}

async function main() {
  const outDir = process.env.OUT_DIR;
  if (!outDir) throw new Error("Set OUT_DIR.");
  const apiKey = readFileSync(join(homedir(), ".config/anthropic/api-key"), "utf8").trim();
  if (!apiKey) throw new Error("No API key in ~/.config/anthropic/api-key.");
  const { batches } = JSON.parse(readFileSync(join(outDir, "key.json"), "utf8")) as { batches: string[] };
  await mkdir(join(outDir, "blind-a"), { recursive: true });
  await mkdir(join(outDir, "blind-b"), { recursive: true });
  let jobs = batches.flatMap((_, i) => (["a", "b"] as const).map((r) => ({ reviewer: r, batch: i + 1 })));
  if (process.env.ONLY) jobs = jobs.filter((j) => `${j.reviewer}:${j.batch}` === process.env.ONLY);
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      await labelBatch(apiKey, outDir, job.reviewer, job.batch);
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  console.log(`All done · total $${total().toFixed(4)}`);
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exit(1); });
}
