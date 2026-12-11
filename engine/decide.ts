import type { Match, Tier } from "../lib/schema";
import { createCandidateIndex } from "./block";
import type { CandidateIndex } from "./block";
import { normalizeOwner } from "./inputs";
import type { NormalizedOrganization, NormalizedOwner, OrganizationInput, OwnerInput } from "./inputs";
import { conflictingLegalEndings, dbaMarker, exactNameMatch, splitDba } from "./normalize";
import { scoreNormalized } from "./score";
import type { PairScore } from "./score";

const reasonText = {
  exact_name_and_anchor: "The name and a strong address detail agree",
  strong_name_and_city: "The names are close and the city agrees",
  no_candidates: "No organization met the rules for comparing these records",
  missing_name: "A name is missing or has no words to compare",
  missing_anchor: "No ZIP or street match",
  missing_city: "A city is missing",
  missing_informative_token: "The names have no distinct word in common",
  weak_name: "The names are too different",
  generic_name: "This common name needs a matching city and ZIP or street",
  city_conflict: "The cities differ",
  zip_conflict: "The ZIP codes differ",
  street_conflict: "The streets differ",
  chapter_conflict: "The chapter or local number differs or is missing",
  legal_ending_conflict: "The names have different legal endings",
  verified_trade_name_and_anchor: "The trade name and a strong address detail agree",
  name_conflict: "The names identify different parent-teacher group types",
  unverified_dba: "The trade name needs a verified match",
  status_warning: "The organization has a status warning that needs review",
  ambiguous: "Another organization is too close to pick a single match",
  host_campus_name: "The match is only a campus name listed on another group's record",
} as const;

export type ReasonCode = keyof typeof reasonText;

export type Candidate = PairScore & {
  ein: Match["ein"];
  verifiedTradeName: boolean;
  reasonCodes: ReasonCode[];
};

export interface Decision {
  propertyId: Match["propertyId"];
  tier: Tier;
  best: Candidate | null;
  candidates: Candidate[];
  margin: number | null;
  reasonCodes: ReasonCode[];
  why: string[];
}

const numberedIdentifier = String.raw`\p{Nd}[\p{L}\p{N}]*(?:[‐‑–—-][\p{L}\p{N}]+)*`;
const bareIdentifier = new RegExp(`^${numberedIdentifier}$`, "u");
const unitMarker = new RegExp(
  String.raw`\b(chapter|local|lodge)(?=\b|\p{Nd})(?:[\s.#:-]*(?:no\.?|number)\b)?(?:[\s.#:-]*(${numberedIdentifier}|\p{L}+(?:-[\p{L}\p{N}]+)*)(?![\p{L}\p{N}]))?`,
  "gu",
);

function chapterKey(rawName: string | null, primaryChapter?: string): string {
  const name = (rawName ?? "").normalize("NFKC").toLowerCase().trim().replace(/[‐‑–—]/g, "-");
  if (primaryChapter !== undefined && bareIdentifier.test(name)) {
    return primaryChapter.split("|").find((entry) => entry.split(" ")[1] === name) ?? `local ${name}`;
  }
  return [...name.matchAll(unitMarker)]
    .filter(([, marker, identifier]) => marker === "chapter" || /^\p{Nd}/u.test(identifier ?? ""))
    .map(([, marker, identifier]) => `${marker} ${identifier ?? ""}`)
    .join("|");
}

function schoolGroupType(name: string): string | undefined {
  return /\bparent teacher (?:student association|association|organization)\b/.exec(name)?.[0];
}

const campusWords = new Set(["university", "college"]);

// A student chapter (honor society, fraternity) lists its CAMPUS in SORT_NAME. When the owner is a campus and the
// IRS NAME shares no distinct word with it, the match came only from that campus listing: not the same group.
function isHostCampusName(
  owner: NormalizedOwner,
  org: NormalizedOrganization,
  nameField: string,
): boolean {
  if (nameField !== "SORT_NAME" || !owner.name.tokens.some((token) => campusWords.has(token))) return false;
  // "university" and "college" are the campus label itself, so sharing them is not sharing a distinct word.
  const distinct = new Set(owner.name.informativeTokens.filter((token) => !campusWords.has(token)));
  return !org.name.informativeTokens.some((token) => distinct.has(token));
}

function evaluate(owner: NormalizedOwner, org: NormalizedOrganization): Candidate {
  const result = scoreNormalized(owner, org);
  const compared = result.nameField === "NAME" ? org.name : org.altName;
  const leftName = owner.name.comparisonKey;
  const rightName = compared.comparisonKey;
  const ownerChapter = chapterKey(owner.name.original);
  const primaryChapter = chapterKey(org.name.original);
  const alternateChapter = chapterKey(org.altName.original, primaryChapter);
  const ownerGroup = schoolGroupType(leftName);
  const comparedGroup = schoolGroupType(rightName);
  const primaryGroup = schoolGroupType(org.name.comparisonKey);
  const irsDba = splitDba(org.name);
  const verifiedTradeName = Boolean(
    (owner.dba && exactNameMatch(owner.dba.primary, irsDba?.primary ?? org.name)
      && exactNameMatch(owner.dba.trade, org.altName)
      && (!irsDba || exactNameMatch(owner.dba.trade, irsDba.trade)))
    || (!owner.dba && irsDba && exactNameMatch(owner.name, org.altName)
      && exactNameMatch(irsDba.trade, org.altName)),
  );
  const reasonCodes: ReasonCode[] = [];

  if (!leftName || !rightName) reasonCodes.push("missing_name");
  if (result.cityConflict) reasonCodes.push("city_conflict");
  if (result.zipConflict) reasonCodes.push("zip_conflict");
  if (result.streetConflict) reasonCodes.push("street_conflict");
  if ((primaryChapter && primaryChapter !== ownerChapter)
    || (alternateChapter && alternateChapter !== ownerChapter)
    || (ownerChapter && !primaryChapter && !alternateChapter)) {
    reasonCodes.push("chapter_conflict");
  }
  if (ownerGroup && ((comparedGroup && ownerGroup !== comparedGroup)
    || (primaryGroup && ownerGroup !== primaryGroup))) {
    reasonCodes.push("name_conflict");
  }
  const legalEndingConflict = result.legalEndingConflict || [org.name, org.altName].some((name) =>
    name.comparisonKey === leftName && conflictingLegalEndings(owner.name, name));
  if (legalEndingConflict && !verifiedTradeName) reasonCodes.push("legal_ending_conflict");
  if (!verifiedTradeName && [leftName, org.name.comparisonKey, rightName].some((name) => dbaMarker.test(name))) {
    reasonCodes.push("unverified_dba");
  }
  if (!verifiedTradeName && isHostCampusName(owner, org, result.nameField)) reasonCodes.push("host_campus_name");
  if (org.original.statusWarning) reasonCodes.push("status_warning");
  if ((!owner.name.informativeTokens.length || !compared.informativeTokens.length)
    && !(result.sameCity && result.anchor)) {
    reasonCodes.push("generic_name");
  }

  const why = verifiedTradeName
    ? [...result.why, "The recorded trade name matches IRS SORT_NAME"]
    : result.why;
  return { ...result, ein: org.original.ein, verifiedTradeName, reasonCodes, why };
}

function decision(
  propertyId: Match["propertyId"],
  tier: Tier,
  best: Candidate | null,
  candidates: Candidate[],
  margin: number | null,
  reasonCodes: ReasonCode[],
): Decision {
  return {
    propertyId,
    tier,
    best,
    candidates,
    margin,
    reasonCodes,
    why: [...(best?.why ?? []), ...reasonCodes.map((reason) => reasonText[reason])],
  };
}

export function decide(
  property: OwnerInput,
  organizations: readonly OrganizationInput[] | CandidateIndex,
): Decision {
  const owner = normalizeOwner(property);
  const index = "candidatesFor" in organizations ? organizations : createCandidateIndex(organizations);
  const candidates = index.candidatesFor(owner).map((org) => evaluate(owner, org))
    .sort((a, b) => b.nameScore - a.nameScore || Number(b.exactName) - Number(a.exactName));
  const viable = candidates.filter(({ reasonCodes }) => reasonCodes.length === 0);
  const best = viable[0] ?? candidates[0] ?? null;
  if (!best) {
    const reasons: ReasonCode[] = ["no_candidates"];
    if (!owner.name.comparisonKey) reasons.push("missing_name");
    else if (!owner.name.informativeTokens.length) reasons.push("generic_name");
    return decision(property.id, "cant_tell", null, candidates, null, reasons);
  }

  // An exact-name peer can remain plausible despite a changed address or status warning.
  const competing = candidates.find((candidate) => candidate !== best && (
    !candidate.reasonCodes.length
    || ((candidate.exactName || candidate.verifiedTradeName) && (candidate.sameCity || candidate.anchor)
      && candidate.reasonCodes.every((code) => (
        code === "zip_conflict" || code === "street_conflict" || code === "status_warning"
      )))
  ));
  const sharedVerifiedTradeName = best.verifiedTradeName && candidates.some((candidate) =>
    candidate !== best && candidate.verifiedTradeName && candidate.sameCity && candidate.anchor
      && candidate.reasonCodes.length === 0,
  );
  const margin = sharedVerifiedTradeName ? 0
    : competing ? Math.round((best.nameScore - competing.nameScore) * 10) / 10 : null;
  const reasons = [...best.reasonCodes];
  if (margin !== null && margin < 10) reasons.push("ambiguous");
  if (!reasons.length && best.sameCity && best.anchor && (best.exactName || best.verifiedTradeName)) {
    const confirmation = best.exactName ? "exact_name_and_anchor" : "verified_trade_name_and_anchor";
    return decision(property.id, "confirmed", best, candidates, margin, [confirmation]);
  }
  if (!reasons.length && best.nameScore >= 80 && best.sameCity && best.sharedInformativeTokens.length > 0) {
    return decision(property.id, "likely", best, candidates, margin, ["strong_name_and_city"]);
  }
  if (!best.anchor) reasons.push("missing_anchor");
  if (!best.sameCity && !best.cityConflict) reasons.push("missing_city");
  if (!best.exactName && !best.sharedInformativeTokens.length) reasons.push("missing_informative_token");
  if (best.nameScore < 80) reasons.push("weak_name");
  return decision(property.id, "cant_tell", best, candidates, margin, reasons);
}

export function explain(result: Decision): string[] {
  return [...result.why];
}
