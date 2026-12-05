import { normalizeOrganization, normalizeOwner } from "./inputs";
import type { NormalizedOrganization, OrganizationInput, OwnerInput } from "./inputs";

function add(index: Map<string, number[]>, key: string, position: number) {
  const bucket = index.get(key);
  if (bucket) bucket.push(position);
  else index.set(key, [position]);
}

function addressKey(city: string, value: string): string {
  return `${city}\u0000${value}`;
}

export function createCandidateIndex(organizations: readonly OrganizationInput[]) {
  const normalized = organizations.map(normalizeOrganization);
  const byZip = new Map<string, number[]>();
  const byCityToken = new Map<string, number[]>();
  const byStreetName = new Map<string, number[]>();
  const byCityStreet = new Map<string, number[]>();
  const generic = new Set<number>();

  normalized.forEach((org, position) => {
    const tokens = new Set([...org.name.informativeTokens, ...org.altName.informativeTokens]);
    if (tokens.size === 0) generic.add(position);

    if (org.zip.key) add(byZip, org.zip.key, position);
    if (org.street.anchorKey) {
      for (const name of [org.name, org.altName]) {
        if (name.informativeTokens.length) {
          add(byStreetName, addressKey(org.street.anchorKey, name.comparisonKey), position);
        }
      }
    }
    if (!org.city.key) return;
    if (org.street.anchorKey) add(byCityStreet, addressKey(org.city.key, org.street.anchorKey), position);
    for (const token of tokens) add(byCityToken, addressKey(org.city.key, token), position);
  });

  return {
    candidatesFor(owner: ReturnType<typeof normalizeOwner>): NormalizedOrganization[] {
      const positions = new Set<number>();
      const ownerGeneric = owner.name.informativeTokens.length === 0;
      const city = owner.city.key;
      for (const position of (owner.zip.key && byZip.get(owner.zip.key)) || []) {
        const sameCity = city !== null && city === normalized[position].city.key;
        if (sameCity || (!ownerGeneric && !generic.has(position))) positions.add(position);
      }
      if (city) {
        for (const token of owner.name.informativeTokens) {
          for (const position of byCityToken.get(addressKey(city, token)) ?? []) {
            positions.add(position);
          }
        }
        if (owner.street.anchorKey) {
          for (const position of byCityStreet.get(addressKey(city, owner.street.anchorKey)) ?? []) {
            if (ownerGeneric || generic.has(position)) positions.add(position);
          }
        }
      }
      // An informative exact name and matching street can anchor an otherwise incomplete address.
      if (owner.street.anchorKey && !ownerGeneric) {
        for (const name of [owner.name, owner.dba?.primary]) {
          if (!name?.informativeTokens.length) continue;
          for (const position of byStreetName.get(addressKey(owner.street.anchorKey, name.comparisonKey)) ?? []) {
            if (!city || !normalized[position].city.key) positions.add(position);
          }
        }
      }
      return [...positions].sort((a, b) => a - b).map((position) => normalized[position]);
    },
  };
}

export type CandidateIndex = ReturnType<typeof createCandidateIndex>;

export function block(owner: OwnerInput, index: CandidateIndex): readonly NormalizedOrganization[] {
  return index.candidatesFor(normalizeOwner(owner));
}
