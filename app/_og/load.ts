// Reads the numbers the per-page share cards need. Each part is optional: a missing file gives a plain card, never a crash.
import { readInsights } from "@/lib/ui/insights";
import { readStats } from "@/lib/ui/stats";
import { readLeftBehind } from "@/lib/ui/research";
import { readOkIndex } from "@/lib/ui/ok-data";
import type { PageCardData } from "./page-cards";

function safe<T>(read: () => T | null): T | null {
  try {
    return read();
  } catch (err) {
    console.error("share card: data file could not be read", err);
    return null;
  }
}

export function loadPageCardData(): PageCardData {
  const stats = safe(readStats);
  const insights = safe(readInsights);
  const left = safe(() => readLeftBehind());
  const ok = safe(readOkIndex);
  return {
    nonprofitsChecked: stats?.nonprofitsChecked ?? null,
    ca: insights ? { ...insights.totals, fileDate: insights.fileDate } : null,
    research: left ? { ...left.headline, fileDate: left.dataDates.controllerFile } : null,
    ok: ok ? { orgs: ok.totals.confirmed.orgs, dollars: ok.totals.confirmed.dollars, fileDate: ok.fileDate } : null,
  };
}
