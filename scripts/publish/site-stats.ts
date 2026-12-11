// Makes public-data/live/stats.json (the "What Owed read" strip) right after a publish, so one command makes everything.
// The publisher swaps in a fresh public-data/live folder, which leaves no stats.json; scripts/site-stats/build.mjs writes it
// from the private run files. Runs in `cwd` (the repo) with DATA_DIR pointing at the private data folder.
import { execFileSync } from "node:child_process";
import { join } from "node:path";

export function writeSiteStats(cwd: string, dataDir: string): string {
  const script = join(cwd, "scripts", "site-stats", "build.mjs");
  return execFileSync(process.execPath, [script], {
    cwd,
    env: { ...process.env, DATA_DIR: dataDir },
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}
