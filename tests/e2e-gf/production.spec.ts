// Production-style checks that need a real server: research downloads match SHA256SUMS, OG images are real PNGs.
// Run against production: BASE_URL=https://owed-ashen.vercel.app npx playwright test -c tests/a11y production
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { EIN } from "../a11y/helpers";

const sums = readFileSync("public-data/live/download/SHA256SUMS.txt", "utf8")
  .split("\n")
  .map((l) => l.match(/^([0-9a-f]{64}) [ *]?(.+)$/))
  .filter((m): m is RegExpMatchArray => !!m)
  .map((m) => ({ sha: m[1], file: m[2] }));

test("SHA256SUMS lists the research files", () => {
  expect(sums.length).toBeGreaterThanOrEqual(5);
});

for (const { sha, file } of sums) {
  test(`download ${file} matches its SHA-256`, async ({ request }) => {
    const res = await request.get(`/research/download/${file}`);
    expect(res.status()).toBe(200);
    expect(createHash("sha256").update(await res.body()).digest("hex")).toBe(sha);
  });
}

for (const path of ["/opengraph-image", "/es/opengraph-image", `/org/${EIN}/opengraph-image`, `/es/org/${EIN}/opengraph-image`]) {
  test(`OG image ${path} is a PNG`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
    const body = await res.body();
    expect(body.length).toBeGreaterThan(5_000);
    expect([...body.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });
}

test("OG tags point at an image on every main page", async ({ page }) => {
  for (const p of ["/", "/es", `/org/${EIN}`, `/es/org/${EIN}`]) {
    await page.goto(p);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
  }
});
