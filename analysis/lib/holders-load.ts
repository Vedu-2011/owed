// Reads the published organization files and turns the Confirmed, still-unpaid properties into the rows holders.ts needs.
// Same rows the site headline and insights.json use: Confirmed only, paid-out claims never counted, each State property once.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { holderKind } from "../../pipeline/insights/kinds";
import { cleanHolder, propertyTypeCode } from "../../pipeline/insights/build";
import { problemWithName } from "../../pipeline/audit/people.mjs";
import type { NameCheck, Prop } from "./holders";

type OrgFile = {
  org: { ein: string };
  properties: { id: string; amount: number | null; type: string; holder: string; claimState: string }[];
  matches?: { propertyId: string; tier: string }[];
};

export function readConfirmedProps(orgsDir: string, typeLabels: ReadonlyMap<string, string>): Prop[] {
  const seen = new Set<string>();
  const out: Prop[] = [];
  for (const f of readdirSync(orgsDir).sort()) {
    if (!f.endsWith(".json") || f === "index.json") continue;
    const file = JSON.parse(readFileSync(join(orgsDir, f), "utf8")) as OrgFile;
    const tier = new Map((file.matches ?? []).map((m) => [m.propertyId, m.tier]));
    for (const p of file.properties) {
      if (tier.get(p.id) !== "confirmed" || p.claimState === "paid") continue;
      if (seen.has(p.id)) throw new Error(`property ${p.id} appears twice; each property must be counted once`);
      seen.add(p.id);
      const holder = cleanHolder(p.holder).toUpperCase();
      const code = propertyTypeCode(p.type);
      out.push({
        id: p.id, ein: file.org.ein, holder, kind: holderKind(holder), typeCode: code,
        typeLabel: typeLabels.get(code) ?? code, cents: p.amount === null ? 0 : Math.round(p.amount * 100),
      });
    }
  }
  return out;
}

/** Same rule as insights.json: holders a keyword rule placed as bank, insurer, payroll or government are companies; the broad kinds get the people check. */
export const nameOk: NameCheck = (holder, kind) => {
  const problem = problemWithName(holder) as string | null;
  if (kind === "other" || kind === "health_plan" || kind === "payments") return problem === null;
  return !(problem === "email" || problem === "phone");
};
