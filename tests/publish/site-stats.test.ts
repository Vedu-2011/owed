// @vitest-environment node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { makeParquet } from "./scale-fixture";
import { writeSiteStats } from "@/scripts/publish/site-stats";

const made: string[] = [];
const write = (file: string, value: unknown) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value));
};
afterEach(() => { for (const d of made.splice(0)) fs.rmSync(d, { recursive: true, force: true }); });

describe("writeSiteStats", () => {
  it("writes public-data/live/stats.json from made-up run files", () => {
    const repo = fs.mkdtempSync(path.join(os.tmpdir(), "owed-repo-"));
    const data = fs.mkdtempSync(path.join(os.tmpdir(), "owed-data-"));
    made.push(repo, data);
    fs.mkdirSync(path.join(repo, "scripts", "site-stats"), { recursive: true });
    for (const file of ["build.mjs", "scale.mjs"]) {
      fs.copyFileSync(path.join(process.cwd(), "scripts", "site-stats", file), path.join(repo, "scripts", "site-stats", file));
    }
    makeParquet(path.join(data, "parquet", "controller_orgs.parquet"), [["1", "MADE UP PTA", "100.00"], ["2", "MADE UP WIDGETS LLC", "300.50"]]);
    write(path.join(repo, "public-data", "live", "index.json"), {
      fileDate: "2026-01-01", totals: { confirmed: { cents: "100.00", properties: 1 } },
    });
    write(path.join(data, "codex-b", "controller-summary.json"), { uniqueProperties: 1000 });
    write(path.join(data, "match", "stats.json"), { organizations: 50, pairs: 9000, irsDate: "2026-01-02", fileDate: "2026-01-01" });
    write(path.join(data, "publish", "report.json"), { fileDate: "2026-01-01", people: { ok: true } });

    writeSiteStats(repo, data);

    const stats = JSON.parse(fs.readFileSync(path.join(repo, "public-data", "live", "stats.json"), "utf8"));
    expect(stats).toMatchObject({ source: "live", propertiesScanned: 1000, nonprofitsChecked: 50, pairsCompared: 9000, peoplePublished: 0 });
    expect(stats.scale.orgLooking).toMatchObject({ properties: 2, cents: "400.50" });
    expect(stats.scale.proven).toMatchObject({ properties: 1, cents: "100.00", shareOfDollarsPercent: "24.97" });
  });
});
