import { createHash } from "node:crypto";

// The only Redis calls we use, so tests can pass a fake.
export interface KeyValueStore {
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<unknown>;
  get<T = unknown>(key: string): Promise<T | null>;
  set(key: string, value: string, opts: { nx: true; ex: number }): Promise<unknown>;
}

export const PREFIX = "owed:";
export const DAILY_CAP_PER_IP = 5;
const DAY_SECONDS = 60 * 60 * 24;

export type NotUsResult =
  | { status: "counted"; count: number }
  | { status: "already"; count: number }
  | { status: "limit" };

const countKey = (ein: string) => `${PREFIX}notus:count:${ein}`;

/** A one-way daily fingerprint of the visitor's address. The address itself is never stored. */
export function dailyFingerprint(ip: string, day: string, secret: string): string {
  return createHash("sha256").update(`${secret}|${day}|${ip}`).digest("hex").slice(0, 32);
}

/** How many people said "this isn't us" for one group. Only a number, never who. */
export async function readNotUsCount(store: KeyValueStore, ein: string): Promise<number> {
  const n = await store.get<number | string>(countKey(ein));
  return Math.max(0, Number(n ?? 0) || 0);
}

export async function recordNotUs(store: KeyValueStore, ein: string, fingerprint: string, day: string): Promise<NotUsResult> {
  const capKey = `${PREFIX}notus:cap:${day}:${fingerprint}`;
  const seenKey = `${PREFIX}notus:seen:${day}:${fingerprint}:${ein}`;
  // Same visitor, same group, same day: counted once, and it doesn't use up their daily cap.
  const first = await store.set(seenKey, "1", { nx: true, ex: DAY_SECONDS });
  if (first === null) return { status: "already", count: await readNotUsCount(store, ein) };
  const used = await store.incr(capKey);
  if (used === 1) await store.expire(capKey, DAY_SECONDS);
  if (used > DAILY_CAP_PER_IP) return { status: "limit" };
  const count = await store.incr(countKey(ein));
  return { status: "counted", count };
}
