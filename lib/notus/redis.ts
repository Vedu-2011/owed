import { Redis } from "@upstash/redis";
import type { KeyValueStore } from "./store";

/** No single question to the database waits longer than this (it is asked at most twice). */
const TIMEOUT_MS = 2_000;

/** Upstash Redis from the Vercel Marketplace (env prefix KV_). Null when it isn't connected (local dev, tests). */
export function getStore(): KeyValueStore | null {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  // The signal must be a function: with a plain signal the client answers "null" on a timeout instead of failing.
  return new Redis({ url, token, enableTelemetry: false, retry: { retries: 1, backoff: () => 100 }, signal: () => AbortSignal.timeout(TIMEOUT_MS) }) as unknown as KeyValueStore;
}
