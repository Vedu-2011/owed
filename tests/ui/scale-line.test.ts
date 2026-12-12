import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import { scaleFacts, scaleSentence, shortDollars } from "@/lib/ui/scale-line";
import { readStats, type SiteScale } from "@/lib/ui/stats";

const LIVE = path.join(process.cwd(), "public-data", "live");
afterAll(() => { delete process.env.OWED_DATA_DIR; delete process.env.OWED_DATA; });

const made = (held: number, company: number, proven: number, pct: string): SiteScale => ({
  orgLooking: { properties: 10, dollars: held },
  endsLikeCompany: { properties: 5, dollars: company },
  proven: { properties: 2, dollars: proven, shareOfDollarsPercent: pct },
});

describe("shortDollars", () => {
  it("whole millions from $10M up, one decimal below, full amount under $1M", () => {
    expect(shortDollars(858_473_524.94, "en")).toBe("$858M");
    expect(shortDollars(3_234_207.61, "en")).toBe("$3.2M");
    expect(shortDollars(3_234_207.61, "es")).toBe("$3.2 millones");
    expect(shortDollars(2_500_000_000, "en")).toBe("$2.5B");
    expect(shortDollars(950_000, "en")).toBe("$950,000");
    expect(shortDollars(999_600_000, "en")).toBe("$1B");
  });
});

describe("scale sentence", () => {
  it("always says the company-style caveat, and 'Most' only when it is over half", () => {
    const most = scaleSentence(scaleFacts(made(100e6, 90e6, 1e6, "1.00"), "en"), "en");
    expect(most).toContain("Most of it (90%)");
    expect(most).toContain("end like a company's");
    const some = scaleSentence(scaleFacts(made(100e6, 30e6, 1e6, "1.00"), "en"), "en");
    expect(some).not.toContain("Most");
    expect(some).toContain("(30%)");
    expect(some).toContain("end like a company's");
    const justOver = scaleSentence(scaleFacts(made(100e6, 50.2e6, 1e6, "1.00"), "en"), "en");
    expect(justOver).toContain("Most of it (50%)");
    const es = scaleSentence(scaleFacts(made(100e6, 90e6, 1e6, "1.00"), "es"), "es");
    expect(es).toContain("La mayor parte (90%)");
    expect(es).toContain("como los de una empresa");
  });
  it("a missing or broken scale block hides only the line, not the other numbers", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "owed-scale-"));
    const base = { fileDate: "2026-12-02", irsDate: "2026-11-10", propertiesScanned: 5, nonprofitsChecked: 4, pairsCompared: 9, peoplePublished: 0 };
    fs.writeFileSync(path.join(dir, "stats.json"), JSON.stringify(base));
    expect(readStats(dir)?.scale).toBeNull();
    fs.writeFileSync(path.join(dir, "stats.json"), JSON.stringify({ ...base, scale: { orgLooking: { properties: 1 } } }));
    const s = readStats(dir);
    expect(s?.propertiesScanned).toBe(5);
    expect(s?.scale).toBeNull();
  });
});

// Reads whatever the publisher last wrote, so a republish keeps this test honest (no number typed here).
describe.skipIf(!fs.existsSync(path.join(LIVE, "stats.json")))("live stats.json scale block", () => {
  it("is read, and the sentence shows the file's own numbers", () => {
    const stats = readStats(LIVE);
    expect(stats?.scale).not.toBeNull();
    const scale = stats!.scale!;
    const f = scaleFacts(scale, "en");
    const line = scaleSentence(f, "en");
    expect(line).toContain(shortDollars(scale.orgLooking.dollars, "en"));
    expect(line).toContain(shortDollars(scale.proven.dollars, "en"));
    expect(line).toContain(`(${scale.proven.shareOfDollarsPercent}%)`);
    expect(line).toContain(`(${Math.round((scale.endsLikeCompany.dollars / scale.orgLooking.dollars) * 100)}%)`);
    const pct = (scale.proven.dollars / scale.orgLooking.dollars) * 100;
    expect(Number(scale.proven.shareOfDollarsPercent)).toBeCloseTo(pct, 2);
  });
  it("'proven' equals the published Confirmed total to the cent (catches a stale stats file after a republish)", async () => {
    process.env.OWED_DATA_DIR = LIVE;
    process.env.OWED_DATA = "live";
    vi.resetModules();
    const data = await import("@/lib/ui/data");
    const { headline } = await import("@/lib/ui/money");
    const cents = Math.round(headline(data.readAllOrgs()).dollars * 100);
    expect(Math.round(readStats(LIVE)!.scale!.proven.dollars * 100)).toBe(cents);
  });
});
