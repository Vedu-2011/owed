// Reads one group's published file (public-data/<sample|live>/orgs/<id>.json) for /check?org= and /check/packet.
// Only Confirmed matches count, and money already paid out is left out — the same rule as the rest of the site.
import type { OrgResult } from "@/lib/schema";
import { readOrg } from "@/lib/ui/data";
import { readInsights } from "@/lib/ui/insights";
import type { Doubt } from "@/lib/ui/doubt-words";
import { asShown, doubtOf } from "./doubt";
import { capCents } from "./rules";
export { cleanOrgId } from "./org-id";

export interface PacketRow {
  /** The State's property ID (what ClaimIt calls the property identification number). */
  id: string;
  cents: number;
  /** Plain name of the property type, from insights.json labels; the State's own text when there is no label. */
  typeEn: string;
  typeEs: string;
  holder: string | null;
  /** When the holder reported it to the State (YYYY-MM-DD), or null when the file has no date. */
  reportedOn: string | null;
}

export interface OrgCash {
  ein: string;
  name: string;
  city: string;
  confirmedCents: number;
  /** The most a finder may take: 10% rounded down to the cent. */
  capCents: number;
  fileDate: string;
  rows: readonly PacketRow[];
  /** Set when my own accuracy check did not agree with this match: no kit, no Confirmed money. */
  doubt?: Doubt;
}

export type TypeLabels = ReadonlyMap<string, { en: string; es: string }>;

const toCents = (dollars: number | null | undefined) => Math.round((dollars ?? 0) * 100);

/** "CK01: CASHIER'S CHECKS" → "CK01" (same rule as pipeline/insights). */
export function typeCode(type: string): string {
  const colon = type.indexOf(":");
  return (colon === -1 ? type : type.slice(0, colon)).trim();
}

/** The State's own words after the code, when there is no plain label. */
const rawLabel = (type: string) => {
  const colon = type.indexOf(":");
  return (colon === -1 ? type : type.slice(colon + 1)).trim() || type.trim();
};

/** Pure: builds the group's money facts from its published file and the type labels. */
export function orgCashFrom(r: OrgResult, labels: TypeLabels): OrgCash {
  const byId = new Map(r.properties.map((p) => [p.id, p]));
  const seen = new Set<string>();
  const rows: PacketRow[] = [];
  for (const m of r.matches) {
    if (m.tier !== "confirmed" || seen.has(m.propertyId)) continue;
    const p = byId.get(m.propertyId);
    if (!p || p.claimState === "paid") continue;
    seen.add(p.id);
    const type = p.type ?? "";
    const label = labels.get(typeCode(type));
    rows.push({
      id: p.id,
      cents: toCents(p.amount),
      typeEn: label?.en ?? rawLabel(type),
      typeEs: label?.es ?? rawLabel(type),
      holder: p.holder ?? null,
      reportedOn: p.reportedOn ?? null,
    });
  }
  rows.sort((a, b) => b.cents - a.cents || a.id.localeCompare(b.id));
  const confirmedCents = rows.reduce((s, x) => s + x.cents, 0);
  return {
    ein: r.org.ein, name: r.org.name, city: r.org.city ?? "", confirmedCents, capCents: capCents(confirmedCents),
    fileDate: r.fileDate, rows,
  };
}

function insightLabels(): TypeLabels {
  const d = readInsights();
  return new Map((d?.byPropertyType ?? []).map((t) => [t.code, { en: t.label, es: t.labelEs }]));
}


/** The group's Confirmed cash and rows, or null when there is no published file for that id. */
export function orgCash(id: string | null): OrgCash | null {
  if (!id) return null;
  try {
    const r = readOrg(id);
    if (!r) return null;
    const doubt = doubtOf(id);
    return { ...orgCashFrom(asShown(r), insightLabels()), ...(doubt ? { doubt } : {}) };
  } catch (err) {
    console.error("org file could not be read:", err instanceof Error ? err.name : "unknown");
    return null;
  }
}
