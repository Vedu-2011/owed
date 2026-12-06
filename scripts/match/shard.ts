import { blockQuery } from "./block";
import { duckRows } from "./duck";
import { decide } from "../../engine/decide";
import type { Decision } from "../../engine/decide";
import { normalizeOrganization } from "../../engine/inputs";
import type { NormalizedOrganization, OrganizationInput, OwnerInput } from "../../engine/inputs";

export type ScoredOwner = { rowId: number; decision: Decision };
type InputRow = { row_id: number; input: OwnerInput; candidates: number[] | null };
type OrganizationRow = { row_id: number; input: OrganizationInput };

const priority = { confirmed: 2, likely: 1, cant_tell: 0 };

export function selectMatch(rows: readonly ScoredOwner[]) {
  const ranked = rows.filter(({ decision }) => decision.best).sort((left, right) =>
    priority[right.decision.tier] - priority[left.decision.tier]
    || right.decision.best!.nameScore - left.decision.best!.nameScore
    || right.decision.best!.addressScore - left.decision.best!.addressScore
    || left.rowId - right.rowId,
  );
  const top = ranked[0];
  if (!top?.decision.best) return null;
  const { best, propertyId, margin, why, reasonCodes } = top.decision;
  const conflict = top.decision.tier !== "cant_tell" && ranked.some(({ decision }) =>
    decision.tier !== "cant_tell" && decision.best?.ein !== best.ein,
  );
  return {
    propertyId,
    ownerRow: top.rowId,
    ein: best.ein,
    tier: conflict ? "cant_tell" as const : top.decision.tier,
    nameScore: best.nameScore,
    addressScore: best.addressScore,
    anchor: best.anchor,
    margin,
    reasonCodes: conflict ? ["ambiguous"] : reasonCodes,
    why: conflict ? [...best.why, "Different owners on this property point to different organizations"] : why,
  };
}

export async function loadOrganizations(database: string) {
  const organizations = new Map<number, NormalizedOrganization>();
  for await (const { row_id, input } of duckRows<OrganizationRow>(
    "SELECT row_id, input FROM organizations ORDER BY row_id;", database,
  )) {
    organizations.set(row_id, normalizeOrganization(input));
  }
  return organizations;
}

export async function scoreShard(
  shard: number,
  database: string,
  organizations: Awaited<ReturnType<typeof loadOrganizations>>,
  onOwner: (row: InputRow, result: Decision) => void,
  onProperty: (match: ReturnType<typeof selectMatch>) => void,
) {
  let current: ScoredOwner[] = [];
  for await (const row of duckRows<InputRow>(blockQuery(shard), database)) {
    if (current.length && current[0].decision.propertyId !== row.input.id) {
      onProperty(selectMatch(current));
      current = [];
    }
    const candidates = (row.candidates ?? []).map((id) => {
      const org = organizations.get(id);
      if (!org) throw new Error("Unknown organization from a candidate block.");
      return org;
    });
    const decision = decide(row.input, { candidatesFor: () => candidates });
    onOwner(row, decision);
    current.push({ rowId: row.row_id, decision });
  }
  if (current.length) onProperty(selectMatch(current));
}
