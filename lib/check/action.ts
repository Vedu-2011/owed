// What the search does for a visitor once a group is picked: the money found, the ids to copy, and which of three
// states it is (Confirmed / Likely / none). Pure: built from the group's published file, nothing typed by hand.
// Only Confirmed money is ever the headline; Likely is counted but never added in.
import type { OrgResult } from "@/lib/schema";
import { orgCashFrom } from "./org";

export type ActionState = "confirmed" | "likely" | "none";

export interface ActionData {
  ein: string;
  name: string;
  city: string;
  state: ActionState;
  /** Confirmed cash in cents (paid claims left out). 0 unless state is "confirmed". */
  confirmedCents: number;
  /** How many Confirmed properties make up that money. */
  count: number;
  /** The State's property IDs, biggest amount first. Only for Confirmed. */
  ids: readonly { id: string; cents: number; started?: boolean }[];
  /** Part of confirmedCents where the State's file says someone already started a claim. */
  startedCents: number;
  /** Confirmed records the State lists with no dollar amount (company shares, for example). Only used when there is no Confirmed cash. */
  noAmountCount: number;
  /** Likely records that are not paid yet (counted, never added to the money). */
  likelyCount: number;
  fileDate: string;
}

const NO_LABELS = new Map<string, { en: string; es: string }>();

export function actionFrom(r: OrgResult): ActionData {
  const cash = orgCashFrom(r, NO_LABELS);
  const byId = new Map(r.properties.map((p) => [p.id, p]));
  const likely = new Set(
    r.matches.filter((m) => m.tier === "likely" && byId.get(m.propertyId)?.claimState !== "paid").map((m) => m.propertyId),
  );
  const state: ActionState = cash.confirmedCents > 0 ? "confirmed" : likely.size > 0 ? "likely" : "none";
  const ids = state === "confirmed" ? cash.rows.map((x) => ({
    id: x.id, cents: x.cents, ...(byId.get(x.id)?.claimState === "pending" ? { started: true } : {}),
  })) : [];
  return {
    ein: r.org.ein, name: r.org.name, city: r.org.city ?? "", state,
    confirmedCents: state === "confirmed" ? cash.confirmedCents : 0,
    count: ids.length, ids,
    startedCents: ids.reduce((s, x) => s + (x.started ? x.cents : 0), 0),
    noAmountCount: state === "confirmed" ? 0 : cash.rows.length,
    likelyCount: likely.size, fileDate: r.fileDate,
  };
}
