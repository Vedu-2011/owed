// Owed data contracts — exactly the "Data contracts" section of docs/ARCHITECTURE.md (LOCKED Nov 25, 2026).
// The lead owns this file. Other lanes: ask on BOARD before changing a field.
import { z } from "zod";

const nonEmpty = z.string().trim().min(1);
/** Scores from docs/MATCHING-SPEC.md are on a 0–100 scale. */
const score = z.number().min(0).max(100);
/** True when "YYYY-MM-DD" (optionally followed by a time) is a real calendar day. */
function isRealDay(s: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})(T[\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/.exec(s);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}
/** ISO date (YYYY-MM-DD) or full ISO timestamp, and a real calendar day. */
export const isoDate = z.string().refine(isRealDay, "expected a real ISO date");

export const ORG_KINDS = ["pta", "school_support", "food", "health", "youth", "faith", "other"] as const;
export const TIERS = ["confirmed", "likely", "cant_tell"] as const;
export const CLAIM_STATES = ["none", "pending", "paid", "unknown"] as const;

export const OrgSchema = z.object({
  ein: nonEmpty,
  name: nonEmpty,
  altName: z.string().nullable(),
  street: z.string(),
  city: z.string(),
  zip: z.string(),
  county: z.string().nullable(),
  kind: z.enum(ORG_KINDS), // set by code from the IRS type code
});

export const PropertySchema = z.object({
  id: nonEmpty, // the Controller's own ID for the property
  ownerName: nonEmpty,
  ownerStreet: z.string().nullable(),
  ownerCity: z.string().nullable(),
  ownerZip: z.string().nullable(),
  amount: z.number().nonnegative().finite().nullable(), // cash reported, in dollars; null for shares or a deposit box
  type: z.string(),
  holder: z.string(),
  reportedOn: isoDate.nullable(),
  claimState: z.enum(CLAIM_STATES),
});

export const MatchSchema = z.object({
  ein: nonEmpty,
  propertyId: nonEmpty,
  tier: z.enum(TIERS),
  nameScore: score,
  addressScore: score,
  why: z.array(z.string()), // plain reasons: "same ZIP", "PTA short form", ...
  aiUsed: z.boolean(),
  checks: z.object({
    anchor: z.boolean(),
    notAPerson: z.boolean(),
    orgListed: z.boolean(),
  }),
});

export const OrgResultSchema = z.object({
  org: OrgSchema,
  properties: z.array(PropertySchema),
  matches: z.array(MatchSchema),
  totalConfirmed: z.number().nonnegative().finite(),
  totalLikely: z.number().nonnegative().finite(),
  fileDate: isoDate,
});

export type OrgKind = (typeof ORG_KINDS)[number];
export type Tier = (typeof TIERS)[number];
export type ClaimState = (typeof CLAIM_STATES)[number];
export type Org = z.infer<typeof OrgSchema>;
export type Property = z.infer<typeof PropertySchema>;
export type Match = z.infer<typeof MatchSchema>;
export type OrgResult = z.infer<typeof OrgResultSchema>;
