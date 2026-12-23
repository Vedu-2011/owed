// Turns two typed-in records into the steps /how shows. Every decision comes from the matcher (engine-adapter);
// this file only adds the "show your work" pieces (word lists, letter changes) a kid can follow.
import { decide, normalize, score } from "./engine-adapter";
import type { OrganizationInput, OwnerInput } from "./engine-adapter";

export type HowRecord = { name: string; city: string; zip: string };
export type HowTier = "confirmed" | "likely" | "cant_tell";

export type TidySide = {
  original: string;
  tidied: string;
  expansions: { short: string; long: string }[];
  setAside: string | null;
  compared: string;
  words: string[];
};

export type ZipState = "ok" | "blank" | "not_five_digits";

export type Walkthrough = {
  left: TidySide;
  right: TidySide;
  words: { shared: string[]; onlyLeft: string[]; onlyRight: string[]; union: number; similarity: number };
  letters: { changes: number; longest: number; similarity: number };
  exactName: boolean;
  nameScore: number;
  place: {
    sameCity: boolean;
    sameZip: boolean;
    cityConflict: boolean;
    zipConflict: boolean;
    zips: [ZipState, ZipState];
    cities: [boolean, boolean];
  };
  tier: HowTier;
  reasons: string[];
};

const SHORT_FORMS: Record<string, string> = {
  assn: "association",
  assoc: "association",
  fndn: "foundation",
  ctr: "center",
  elem: "elementary",
  pta: "parent teacher association",
  ptsa: "parent teacher student association",
  pto: "parent teacher organization",
};

export const TIER_WORDS: Record<HowTier, { title: string; meaning: string }> = {
  confirmed: { title: "Confirmed", meaning: "Same group. Only these count toward Owed's total." },
  likely: { title: "Likely", meaning: "Probably the same group, but a person should check." },
  cant_tell: { title: "Can't tell", meaning: "The computer won't guess. It never counts these." },
};

const REASON_WORDS: Record<string, string> = {
  exact_name_and_anchor: "After tidying, the names match exactly, and the town and ZIP code match too.",
  strong_name_and_city: "The names are very close (80 or more) and the town is the same.",
  no_candidates: "The computer only compares groups that share a ZIP code, or a town plus a real word in the name.",
  missing_name: "One of the names is empty.",
  missing_anchor: "The ZIP codes don't match (or one is missing), so it can't be Confirmed.",
  missing_city: "A town is missing.",
  missing_informative_token: "The names don't share a special word (words like “school” or “club” don't count).",
  weak_name: "The name score is under 80, so the names are too different to call it Likely.",
  generic_name: "Lots of groups have this name, so the town AND the ZIP code must both match.",
  city_conflict: "The towns are different.",
  zip_conflict: "The ZIP codes are different.",
  street_conflict: "The streets are different.",
  chapter_conflict: "One name has a chapter or local number the other doesn't.",
  name_conflict: "One is a PTA and the other a PTO or PTSA. Those are different kinds of groups.",
  unverified_dba: "One name has a “DBA” (another name the group uses), and the computer can't check that.",
  status_warning: "The IRS list has a warning on this group.",
  ambiguous: "Another group is just as close, so the computer won't pick one.",
  host_campus_name: "The only match is a school's name written on another group's record (like a student club at that school).",
};

/** Longest name /how compares (letter counting gets slow on very long text). */
export const MAX_NAME_LENGTH = 120;

function displayTidy(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/&/g, " and ")
    .replace(/['’](?=\p{L})/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/^the( |$)/, "");
}

function tidySide(original: string, city: string, zip: string): TidySide {
  const name = normalize({ name: original, city: city || null, zip: zip || null }).name;
  const setAside = name.key.slice(name.comparisonKey.length).trim();
  return {
    original,
    tidied: displayTidy(original),
    expansions: name.expansions.map((short) => ({ short, long: SHORT_FORMS[short] ?? short })),
    setAside: setAside || null,
    compared: name.comparisonKey,
    words: [...new Set(name.tokens)],
  };
}

function zipState(zip: string): ZipState {
  if (!zip.trim()) return "blank";
  return normalize({ name: null, city: null, zip }).zip.key ? "ok" : "not_five_digits";
}

function letterChanges(left: string, right: string): number {
  const a = Array.from(left);
  const b = Array.from(right);
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + Number(a[i - 1] !== b[j - 1]));
    }
    previous = current;
  }
  return previous[b.length];
}

function bounded(record: HowRecord): HowRecord {
  return { name: record.name.slice(0, MAX_NAME_LENGTH), city: record.city.slice(0, 80), zip: record.zip.slice(0, 12) };
}

export function walkThrough(rawLeft: HowRecord, rawRight: HowRecord): Walkthrough {
  const left = bounded(rawLeft);
  const right = bounded(rawRight);
  const owner: OwnerInput = {
    id: "how-example",
    ownerName: left.name,
    ownerCity: left.city.trim() || null,
    ownerZip: left.zip.trim() || null,
    ownerStreet: null,
  };
  const org: OrganizationInput = {
    ein: "HOW-EXAMPLE",
    name: right.name,
    altName: null,
    city: right.city,
    zip: right.zip,
    street: "",
  };
  const leftSide = tidySide(left.name, left.city, left.zip);
  const rightSide = tidySide(right.name, right.city, right.zip);
  const rightWords = new Set(rightSide.words);
  const leftWords = new Set(leftSide.words);
  const shared = leftSide.words.filter((word) => rightWords.has(word));
  const union = leftWords.size + rightWords.size - shared.length;
  const changes = letterChanges(leftSide.compared, rightSide.compared);
  const longest = Math.max(Array.from(leftSide.compared).length, Array.from(rightSide.compared).length);
  const result = score(owner, org);
  const decision = decide(owner, [org]);

  return {
    left: leftSide,
    right: rightSide,
    words: {
      shared,
      onlyLeft: leftSide.words.filter((word) => !rightWords.has(word)),
      onlyRight: rightSide.words.filter((word) => !leftWords.has(word)),
      union,
      similarity: union === 0 ? 0 : shared.length / union,
    },
    letters: { changes, longest, similarity: longest === 0 ? 0 : 1 - changes / longest },
    exactName: result.exactName,
    nameScore: result.nameScore,
    place: {
      sameCity: result.sameCity,
      sameZip: result.sameZip,
      cityConflict: result.cityConflict,
      zipConflict: result.zipConflict,
      zips: [zipState(left.zip), zipState(right.zip)],
      cities: [left.city.trim() !== "", right.city.trim() !== ""],
    },
    tier: decision.tier,
    reasons: [...new Set(decision.reasonCodes)].map((code) => REASON_WORDS[code] ?? code),
  };
}
