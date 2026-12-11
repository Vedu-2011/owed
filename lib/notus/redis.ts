import { Redis } from "@upstash/redis";
import type { KeyValueStore } from "./store";

/** Upstash Redis from the Vercel Marketplace (env prefix KV_). Null when it isn't connected (local dev, tests). */
export function getStore(): KeyValueStore | null {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token }) as unknown as KeyValueStore;
}
