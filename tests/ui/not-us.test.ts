import { describe, expect, it } from "vitest";
import { DAILY_CAP_ALL, DAILY_CAP_PER_IP, PREFIX, dailyFingerprint, readNotUsCount, recordNotUs, type KeyValueStore } from "@/lib/notus/store";

function fakeRedis() {
  const data = new Map<string, string | number>();
  const ttl = new Map<string, number>();
  const store: KeyValueStore = {
    async incr(key) { const n = Number(data.get(key) ?? 0) + 1; data.set(key, n); return n; },
    async get<T>(key: string) { return (data.get(key) ?? null) as T | null; },
    async set(key, value, opts) { if (opts.nx && data.has(key)) return null; data.set(key, value); ttl.set(key, opts.ex); return "OK"; },
  };
  return { store, data, ttl };
}
const DAY = "2026-12-06";

describe("not-us button", () => {
  it("counts a first click and shows only a number", async () => {
    const { store } = fakeRedis();
    expect(await recordNotUs(store, "FIC-001", "fp1", DAY)).toEqual({ status: "counted", count: 1 });
    expect(await readNotUsCount(store, "FIC-001")).toBe(1);
    expect(await readNotUsCount(store, "FIC-002")).toBe(0);
  });
  it("counts one visitor once per group per day", async () => {
    const { store } = fakeRedis();
    await recordNotUs(store, "FIC-001", "fp1", DAY);
    expect(await recordNotUs(store, "FIC-001", "fp1", DAY)).toEqual({ status: "already", count: 1 });
    expect(await recordNotUs(store, "FIC-001", "fp2", DAY)).toEqual({ status: "counted", count: 2 });
  });
  it("stops one visitor after the daily cap and counts nothing past it", async () => {
    const { store } = fakeRedis();
    for (let i = 0; i < DAILY_CAP_PER_IP; i++) expect((await recordNotUs(store, `E-${i}`, "fp1", DAY)).status).toBe("counted");
    expect(await recordNotUs(store, "E-99", "fp1", DAY)).toEqual({ status: "limit" });
    expect(await readNotUsCount(store, "E-99")).toBe(0);
    expect((await recordNotUs(store, "E-99", "fp1", "2026-12-07")).status).toBe("counted"); // next day
  });
  it("uses the owed: prefix, expires the daily keys, and stores no address", async () => {
    const { store, data, ttl } = fakeRedis();
    const fp = dailyFingerprint("203.0.113.9", DAY, "s");
    await recordNotUs(store, "FIC-001", fp, DAY);
    for (const k of data.keys()) { expect(k.startsWith(PREFIX)).toBe(true); expect(k).not.toContain("203.0.113.9"); }
    // Every key but the public count must have been made with an end date.
    for (const k of data.keys()) expect(ttl.get(k)).toBe(k.includes(":count:") ? undefined : 86400);
    expect(fp).toMatch(/^[0-9a-f]{32}$/);
    expect(dailyFingerprint("203.0.113.9", "2026-12-07", "s")).not.toBe(fp);
  });
  it("writes nothing once a visitor is past the daily cap", async () => {
    const { store, data } = fakeRedis();
    for (let i = 0; i < DAILY_CAP_PER_IP; i++) await recordNotUs(store, `E-${i}`, "fp1", DAY);
    const before = JSON.stringify([...data]);
    for (let i = 10; i < 30; i++) expect((await recordNotUs(store, `E-${i}`, "fp1", DAY)).status).toBe("limit");
    expect(JSON.stringify([...data])).toBe(before);
  });
  it("holds the cap when one visitor presses many groups at the same moment", async () => {
    const { store } = fakeRedis();
    const all = await Promise.all(Array.from({ length: 30 }, (_, i) => recordNotUs(store, `E-${i}`, "fp1", DAY)));
    expect(all.filter((r) => r.status === "counted")).toHaveLength(DAILY_CAP_PER_IP);
  });
  it("stops counting for everyone after the all-visitors cap", async () => {
    const { store, data } = fakeRedis();
    data.set(`${PREFIX}notus:all:${DAY}`, DAILY_CAP_ALL - 1);
    expect((await recordNotUs(store, "E-1", "fp1", DAY)).status).toBe("counted");
    expect((await recordNotUs(store, "E-1", "fp2", DAY)).status).toBe("full");
    expect(await readNotUsCount(store, "E-1")).toBe(1);
  });
});
