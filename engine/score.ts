import { normalizeOrganization, normalizeOwner } from "./inputs";
import type { NormalizedOrganization, NormalizedOwner, OrganizationInput, OwnerInput } from "./inputs";

import { conflictingLegalEndings, exactNameMatch } from "./normalize";
import { foldedStreetsAgree, foldedUnitId } from "./street";

type Name = NormalizedOwner["name"];

function tokenSimilarity(left: readonly string[], right: readonly string[]): number {
  const leftSet = new Set(left);
  const rightSet = new Set(right);
  const shared = [...leftSet].filter((token) => rightSet.has(token)).length;
  return shared / (leftSet.size + rightSet.size - shared);
}

function characterSimilarity(left: string, right: string): number {
  const [a, b] = [Array.from(left), Array.from(right)];
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  let current = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    current[0] = i;
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + Number(a[i - 1] !== b[j - 1]),
      );
    }
    [previous, current] = [current, previous];
  }
  return 1 - previous[b.length] / Math.max(a.length, b.length);
}

function compareNames(owner: Name, org: Name) {
  const left = owner.comparisonKey;
  const right = org.comparisonKey;
  const legalEndingConflict = conflictingLegalEndings(owner, org);
  const exactName = exactNameMatch(owner, org);
  let similarity = 0;
  if (exactName) similarity = 100;
  else if (left && right) {
    similarity = 60 * tokenSimilarity(owner.tokens, org.tokens)
      + 40 * characterSimilarity(left, right);
  }
  const informative = new Set(owner.informativeTokens);
  return {
    exactName,
    legalEndingConflict,
    nameScore: Math.round(similarity * 10) / 10,
    sharedInformativeTokens: org.informativeTokens.filter((token) => informative.has(token)),
  };
}

function sameKey(left: string | null, right: string | null): boolean {
  return left !== null && left === right;
}

function conflictingKey(left: string | null, right: string | null): boolean {
  return left !== null && right !== null && left !== right;
}

export function scoreNormalized(owner: NormalizedOwner, org: NormalizedOrganization) {
  const primary = compareNames(owner.name, org.name);
  const alternate = compareNames(owner.name, org.altName);
  const alternateWins = alternate.nameScore > primary.nameScore
    || (alternate.exactName && !primary.exactName);
  const nameField = alternateWins ? "SORT_NAME" : "NAME";
  const comparedName = alternateWins ? org.altName : org.name;
  const comparison = alternateWins ? alternate : primary;

  const sameZip = sameKey(owner.zip.key, org.zip.key);
  const sameCity = sameKey(owner.city.key, org.city.key);
  const sameStreet = sameKey(owner.street.anchorKey, org.street.anchorKey);
  const unitId = (street: typeof owner.street) => street.unit ?? foldedUnitId(street.folded);
  const streetsAgree = !owner.street.folded || !org.street.folded
    || foldedStreetsAgree(owner.street.folded, org.street.folded);
  const streetConflict = !streetsAgree
    || conflictingKey(owner.street.box, org.street.box)
    || (streetsAgree && conflictingKey(unitId(owner.street), unitId(org.street)));
  const anchor = sameZip || sameStreet;
  const addressScore = (anchor ? 70 : 0) + (sameCity ? 30 : 0);
  const why = [
    comparison.exactName ? `Exact name match with IRS ${nameField}`
      : `Name score with IRS ${nameField} is ${comparison.nameScore}`,
  ];
  for (const shortForm of new Set([...owner.name.expansions, ...comparedName.expansions])) {
    why.push(`Expanded the ${shortForm.toUpperCase()} short form`);
  }
  if (sameZip) why.push("Same ZIP");
  if (sameCity) why.push("Same city");
  if (sameStreet) why.push("Same street");

  return {
    ...comparison,
    nameField,
    addressScore,
    sameZip,
    sameCity,
    sameStreet,
    anchor,
    cityConflict: conflictingKey(owner.city.key, org.city.key),
    zipConflict: conflictingKey(owner.zip.key, org.zip.key),
    streetConflict,
    why,
  };
}

export function score(owner: OwnerInput, org: OrganizationInput) {
  return scoreNormalized(normalizeOwner(owner), normalizeOrganization(org));
}

export type PairScore = ReturnType<typeof score>;
