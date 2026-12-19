// The numbers the check-up quotes. Read from insights.json (the same file /insights uses); nothing is typed by hand.
import { readInsights } from "@/lib/ui/insights";
import type { Insights } from "@/lib/schema/insights";

export interface Slice { properties: number; groups: number }
export interface CheckupFacts {
  /** ISO date of the State file the numbers come from. */
  fileDate: string;
  groups: number;
  properties: number;
  capPct: number;
  /** Holder kinds ("bank", "payments", "insurance", "health_plan") and property-type codes ("CK13", ...). */
  kinds: Readonly<Record<string, Slice>>;
  types: Readonly<Record<string, Slice>>;
}

export function factsFrom(d: Insights): CheckupFacts {
  const slice = (x: { properties: number; groups: number }): Slice => ({ properties: x.properties, groups: x.groups });
  return {
    fileDate: d.fileDate,
    groups: d.totals.groups,
    properties: d.totals.properties,
    capPct: d.finderFee.capPct,
    kinds: Object.fromEntries(d.byHolderKind.map((k) => [k.kind, slice(k)])),
    types: Object.fromEntries(d.byPropertyType.map((t) => [t.code, slice(t)])),
  };
}

/** Null when this data folder has no insights file: tips then cite official sources only. */
export function loadCheckupFacts(): CheckupFacts | null {
  const d = readInsights();
  return d ? factsFrom(d) : null;
}
