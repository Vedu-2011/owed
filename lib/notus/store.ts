import { createHmac } from "node:crypto";

// The only Redis calls we use, so tests can pass a fake.
export interface KeyValueStore {
  incr(key: string): Promise<number>;
  get<T = unknown>(key: string): Promise<T | null>;
  set(key: string, value: string, opts: { nx: true; ex: number }): Promise<unknown>;
}

export const PREFIX = "owed:";
export const DAILY_CAP_PER_IP = 5;
/** All visitors together, so a crowd of made-up visitors cannot fill the database or inflate counts without end. */
export const DAILY_CAP_ALL = 500;
const DAY_SECONDS = 60 * 60 * 24;

export type NotUsResult =
  | { status: "counted"; count: number }
  | { status: "already"; count: number }
  | { status: "limit" }
  | { status: "full" };

const countKey = (ein: string) => `${PREFIX}notus:count:${ein}`;

/** A one-way daily fingerprint of the visitor's address, keyed with a server secret. The address itself is never stored. */
export function dailyFingerprint(address: string, day: string, secret: string): string {
  return createHmac("sha256", secret).update(`${day}|${address}`).digest("hex").slice(0, 32);
}

/** How many people said "this isn't us" for one group. Only a number, never who. */
export async function readNotUsCount(store: KeyValueStore, ein: string): Promise<number> {
  const n = await store.get<number | string>(countKey(ein));
  return Math.max(0, Number(n ?? 0) || 0);
}

/** Adds 1 to a daily counter. The key is made with its end date first, so no counter can be left without one. */
async function addToday(store: KeyValueStore, key: string): Promise<number> {
  await store.set(key, "0", { nx: true, ex: DAY_SECONDS });
  return store.incr(key);
}

export async function recordNotUs(store: KeyValueStore, ein: string, fingerprint: string, day: string): Promise<NotUsResult> {
  const capKey = `${PREFIX}notus:cap:${day}:${fingerprint}`;
  const allKey = `${PREFIX}notus:all:${day}`;
  const seenKey = `${PREFIX}notus:seen:${day}:${fingerprint}:${ein}`;
  // Same visitor, same group, same day: counted once, and it doesn't use up their daily cap.
  if ((await store.get(seenKey)) !== null) return { status: "already", count: await readNotUsCount(store, ein) };
  // Past a limit nothing is written, so pressing on cannot fill the database.
  if (Number((await store.get(capKey)) ?? 0) >= DAILY_CAP_PER_IP) return { status: "limit" };
  if (Number((await store.get(allKey)) ?? 0) >= DAILY_CAP_ALL) return { status: "full" };
  // The checks above can be passed by several requests at once; these steps cannot.
  const first = await store.set(seenKey, "1", { nx: true, ex: DAY_SECONDS });
  if (first === null) return { status: "already", count: await readNotUsCount(store, ein) };
  if ((await addToday(store, capKey)) > DAILY_CAP_PER_IP) return { status: "limit" };
  if ((await addToday(store, allKey)) > DAILY_CAP_ALL) return { status: "full" };
  return { status: "counted", count: await store.incr(countKey(ein)) };
}
