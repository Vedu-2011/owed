// TEMPORARY stand-in for `@/engine`, written from docs/MATCHING-SPEC.md §2–4 with the same function shapes as the
// engine lane's draft (normalize · score · decide · explain). Only /how uses it, and only until BOARD says
// "engine on next" — then components/how/engine-adapter.ts switches its one import line and this file goes.
// It compares ONE owner with ONE organization (the /how page never has competing candidates).

export type OwnerInput = {
  id: string;
  ownerName: string;
  ownerCity: string | null;
  ownerZip: string | null;
  ownerStreet: string | null;
};

export type OrganizationInput = {
  ein: string;
  name: string;
  altName: string | null;
  city: string;
  zip: string;
  street: string;
  statusWarning?: boolean;
};

export type Tier = "confirmed" | "likely" | "cant_tell";

const LEGAL_ENDINGS = new Map([
  ["incorporated", "inc"], ["inc", "inc"], ["corporation", "corp"], ["corp", "corp"],
  ["limited", "ltd"], ["ltd", "ltd"], ["company", "co"], ["co", "co"],
]);

const SHORT_FORMS = new Map([
  ["assn", "association"], ["assoc", "association"], ["fndn", "foundation"], ["ctr", "center"],
  ["elem", "elementary"], ["pta", "parent teacher association"],
  ["ptsa", "parent teacher student association"], ["pto", "parent teacher organization"],
]);

const GENERIC_WORDS = new Set([
  "a", "an", "and", "association", "at", "by", "center", "chapter", "church", "club", "community",
  "elementary", "for", "foundation", "friends", "group", "in", "local", "of", "organization", "parent",
  "school", "society", "student", "teacher", "the", "to",
]);

function textKey(value: string): string {
  return value.normalize("NFKC").trim().toLowerCase().normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/&/g, " and ")
    .replace(/['’](?=\p{L})/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function normalizeName(original: string | null) {
  const tokens = textKey(original ?? "").split(" ").filter(Boolean);
  if (tokens[0] === "the") tokens.shift();
  let endingStart = tokens.length;
  while (endingStart > 0 && LEGAL_ENDINGS.has(tokens[endingStart - 1])) {
    tokens[endingStart - 1] = LEGAL_ENDINGS.get(tokens[endingStart - 1])!;
    endingStart -= 1;
  }
  const expansions: string[] = [];
  const comparisonTokens = tokens.slice(0, endingStart).flatMap((token) => {
    const long = SHORT_FORMS.get(token);
    if (!long) return [token];
    if (!expansions.includes(token)) expansions.push(token);
    return long.split(" ");
  });
  return {
    original,
    key: [...comparisonTokens, ...tokens.slice(endingStart)].join(" "),
    comparisonKey: comparisonTokens.join(" "),
    tokens: comparisonTokens,
    informativeTokens: [...new Set(comparisonTokens.filter((token) => !GENERIC_WORDS.has(token)))],
    expansions,
  };
}

function normalizeZip(original: string | null) {
  const zip = /^(\d{5})(?:(?: *- *)? *\d{4})?$/.exec(original?.trim() ?? "")?.[1];
  // 00000 / 99999 are placeholders, not places: treat them as missing.
  return { original, key: zip && zip !== "00000" && zip !== "99999" ? zip : null };
}

export function normalize(record: { name: string | null; city: string | null; zip: string | null; street?: string | null }) {
  return {
    name: normalizeName(record.name),
    city: { original: record.city, key: textKey(record.city ?? "") || null },
    zip: normalizeZip(record.zip),
    street: { original: record.street ?? null, key: textKey(record.street ?? "") || null },
  };
}

function jaccard(left: readonly string[], right: readonly string[]): number {
  const a = new Set(left);
  const b = new Set(right);
  const shared = [...a].filter((token) => b.has(token)).length;
  const union = a.size + b.size - shared;
  return union === 0 ? 0 : shared / union;
}

function letterSimilarity(left: string, right: string): number {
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
  return 1 - previous[b.length] / Math.max(a.length, b.length, 1);
}

const same = (a: string | null, b: string | null) => a !== null && a === b;
const differ = (a: string | null, b: string | null) => a !== null && b !== null && a !== b;

export function score(owner: OwnerInput, org: OrganizationInput) {
  const left = normalize({ name: owner.ownerName, city: owner.ownerCity, zip: owner.ownerZip, street: owner.ownerStreet });
  const right = normalize(org);
  const exactName = Boolean(left.name.comparisonKey && left.name.comparisonKey === right.name.comparisonKey);
  const raw = exactName ? 100
    : left.name.comparisonKey && right.name.comparisonKey
      ? 60 * jaccard(left.name.tokens, right.name.tokens) + 40 * letterSimilarity(left.name.comparisonKey, right.name.comparisonKey)
      : 0;
  const sameZip = same(left.zip.key, right.zip.key);
  const sameCity = same(left.city.key, right.city.key);
  const sameStreet = same(left.street.key, right.street.key);
  const informative = new Set(left.name.informativeTokens);
  return {
    exactName,
    nameScore: Math.round(raw * 10) / 10,
    sharedInformativeTokens: right.name.informativeTokens.filter((token) => informative.has(token)),
    nameField: "NAME" as const,
    addressScore: (sameZip || sameStreet ? 70 : 0) + (sameCity ? 30 : 0),
    sameZip,
    sameCity,
    sameStreet,
    anchor: sameZip || sameStreet,
    cityConflict: differ(left.city.key, right.city.key),
    zipConflict: differ(left.zip.key, right.zip.key),
    streetConflict: differ(left.street.key, right.street.key),
    why: [] as string[],
  };
}

function chapterKey(name: string): string {
  return [...name.matchAll(/(?:^| )(chapter|local)(?: (?:no|number))?(?: ([0-9]+[a-z]?))?(?= |$)/g)]
    .filter(([, marker, number]) => marker === "chapter" || number !== undefined) // "Local Food Bank" is just a name
    .map(([, marker, number]) => `${marker} ${number ?? ""}`)
    .join("|");
}

function schoolGroupType(name: string): string | undefined {
  return /\bparent teacher (?:student association|association|organization)\b/.exec(name)?.[0];
}

export type Decision = { tier: Tier; reasonCodes: string[]; why: string[] };

export function decide(owner: OwnerInput, organizations: readonly OrganizationInput[]): Decision {
  const org = organizations[0];
  const result = score(owner, org);
  const left = normalizeName(owner.ownerName);
  const right = normalizeName(org.name);
  const codes: string[] = [];
  if (!left.comparisonKey || !right.comparisonKey) codes.push("missing_name");
  if (result.cityConflict) codes.push("city_conflict");
  if (result.zipConflict) codes.push("zip_conflict");
  if (result.streetConflict) codes.push("street_conflict");
  if (chapterKey(left.comparisonKey) !== chapterKey(right.comparisonKey)) codes.push("chapter_conflict");
  const leftGroup = schoolGroupType(left.comparisonKey);
  const rightGroup = schoolGroupType(right.comparisonKey);
  if (leftGroup && rightGroup && leftGroup !== rightGroup) codes.push("name_conflict");
  if (org.statusWarning) codes.push("status_warning");
  if ((!left.informativeTokens.length || !right.informativeTokens.length) && !(result.sameCity && result.anchor)) {
    codes.push("generic_name");
  }
  if (!codes.length && result.exactName && result.anchor && result.sameCity) return { tier: "confirmed", reasonCodes: ["exact_name_and_anchor"], why: [] };
  if (!codes.length && result.nameScore >= 80 && result.sameCity && result.sharedInformativeTokens.length) {
    return { tier: "likely", reasonCodes: ["strong_name_and_city"], why: [] };
  }
  if (!result.anchor) codes.push("missing_anchor");
  if (!result.sameCity && !result.cityConflict) codes.push("missing_city");
  if (!result.exactName && !result.sharedInformativeTokens.length) codes.push("missing_informative_token");
  if (result.nameScore < 80) codes.push("weak_name");
  return { tier: "cant_tell", reasonCodes: codes, why: [] };
}

export function explain(result: Decision): string[] {
  return [...result.why];
}
