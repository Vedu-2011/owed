// A made-up group with the records a test asks for (no real names in tests). Shared by the kit and share-card tests.
import type { ClaimState, OrgResult, Tier } from "@/lib/schema";

export type MadeUpRecord = { id: string; amount: number | null; tier?: Tier; claim?: ClaimState };

export function madeUpOrg(props: MadeUpRecord[], name = "Made Up Booster Club"): OrgResult {
  const ein = "T-001";
  return {
    org: { ein, name, altName: null, street: "", city: "Fabletown", zip: "90000", county: "Fable County", kind: "school_support" },
    properties: props.map((p) => ({
      id: p.id, ownerName: name.toUpperCase(), ownerStreet: null, ownerCity: "Fabletown", ownerZip: "90000",
      amount: p.amount, type: "AC01: CHECKING ACCOUNTS", holder: "Sample Bank", reportedOn: null, claimState: p.claim ?? ("none" as const),
    })),
    matches: props.map((p) => ({
      ein, propertyId: p.id, tier: p.tier ?? ("confirmed" as const), nameScore: 100, addressScore: 100, why: ["Same ZIP"],
      aiUsed: false, checks: { anchor: true, notAPerson: true, orgListed: true },
    })),
    totalConfirmed: 0, totalLikely: 0, fileDate: "2026-12-02",
  };
}
