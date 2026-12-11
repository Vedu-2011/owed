import type { NormalizedOrganization, NormalizedOwner } from "../../engine/inputs";

function key(kind: string, ...parts: string[]) {
  return [kind, ...parts].join("\u0000");
}

type BlockKeys = { zip: string | null; city: string | null; generic: boolean; keys: string[] };

export function ownerKeys(owner: NormalizedOwner): BlockKeys {
  const city = owner.city.key;
  const zip = owner.zip.key;
  const street = owner.street.anchorKey;
  const generic = owner.name.informativeTokens.length === 0;
  const keys: string[] = [];
  if (zip) keys.push(key("zip", zip));
  if (city) {
    for (const token of owner.name.informativeTokens) keys.push(key("token", city, token));
    if (street) keys.push(key("local-street", city, street));
  }
  if (street && !generic) {
    for (const name of [owner.name, owner.dba?.primary]) {
      if (name?.informativeTokens.length) keys.push(key("street", street, name.comparisonKey));
    }
  }
  return { zip, city, generic, keys: [...new Set(keys)] };
}

export function organizationKeys(org: NormalizedOrganization): BlockKeys {
  const city = org.city.key;
  const zip = org.zip.key;
  const street = org.street.anchorKey;
  const tokens = new Set([...org.name.informativeTokens, ...org.altName.informativeTokens]);
  const keys: string[] = [];
  if (zip) keys.push(key("zip", zip));
  if (city) {
    for (const token of tokens) keys.push(key("token", city, token));
    if (street) keys.push(key("local-street", city, street));
  }
  if (street) {
    for (const name of [org.name, org.altName]) {
      if (name.informativeTokens.length) keys.push(key("street", street, name.comparisonKey));
    }
  }
  return { zip, city, generic: tokens.size === 0, keys: [...new Set(keys)] };
}

// Matches the eligibility checks in engine/block.ts after an indexed key hit.
export function blockQuery(shard: number): string {
  return `
    WITH pairs AS (
      SELECT DISTINCT o.row_id AS owner_id, i.row_id AS org_id
      FROM owner_keys o JOIN org_keys i ON o.block_key = i.block_key
      WHERE o.shard = ${shard} AND CASE
        WHEN o.kind = 'zip' THEN (o.city = i.city OR NOT (o.generic OR i.generic))
        WHEN o.kind = 'local-street' THEN o.generic OR i.generic
        WHEN o.kind = 'street' THEN o.city IS NULL OR i.city IS NULL
        ELSE TRUE
      END
    ), groups AS (
      SELECT owner_id, list(org_id ORDER BY org_id) AS candidates
      FROM pairs GROUP BY owner_id
    )
    SELECT owners.row_id, owners.input, groups.candidates
    FROM owners LEFT JOIN groups ON owners.row_id = groups.owner_id
    WHERE owners.shard = ${shard}
    ORDER BY owners.row_id;`;
}
