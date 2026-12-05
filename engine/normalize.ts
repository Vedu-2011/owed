const legalEndings = new Map([
  ["incorporated", "inc"], ["inc", "inc"],
  ["corporation", "corp"], ["corp", "corp"],
  ["limited", "ltd"], ["ltd", "ltd"],
  ["company", "co"], ["co", "co"],
]);

const abbreviations = new Map([
  ["assn", "association"],
  ["assoc", "association"],
  ["fndn", "foundation"],
  ["ctr", "center"],
  ["elem", "elementary"],
  ["pta", "parent teacher association"],
  ["ptsa", "parent teacher student association"],
  ["pto", "parent teacher organization"],
]);

const genericTokens = new Set([
  "a", "an", "and", "association", "at", "by", "center", "chapter", "church",
  "club", "community", "elementary", "for", "foundation", "friends", "group",
  "in", "local", "of", "organization", "parent", "school", "society", "student",
  "teacher", "the", "to",
]);

function textKey(value: string): string {
  return value.normalize("NFKC").trim().toLowerCase().normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ß/g, "ss")
    .replace(/ς/g, "σ")
    .replace(/&/g, " and ")
    .replace(/['’](?=\p{L})/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function normalizeName<T extends string | null>(original: T) {
  const tokens = textKey(original ?? "").split(" ").filter(Boolean);
  if (tokens[0] === "the") tokens.shift();

  let endingStart = tokens.length;
  while (endingStart > 0) {
    const ending = legalEndings.get(tokens[endingStart - 1]);
    if (!ending) break;
    tokens[--endingStart] = ending;
  }

  const expansions = new Set<string>();
  const comparisonTokens = tokens.slice(0, endingStart).flatMap((token) => {
    const expansion = abbreviations.get(token);
    if (!expansion) return [token];
    expansions.add(token);
    return expansion.split(" ");
  });

  return {
    original,
    key: [...comparisonTokens, ...tokens.slice(endingStart)].join(" "),
    legalEndings: tokens.slice(endingStart),
    comparisonKey: comparisonTokens.join(" "),
    tokens: comparisonTokens,
    informativeTokens: [...new Set(comparisonTokens.filter((token) => !genericTokens.has(token)))],
    expansions: [...expansions],
  };
}

type Name = ReturnType<typeof normalizeName>;

export function conflictingLegalEndings(left: Name, right: Name): boolean {
  return left.legalEndings.length > 0 && right.legalEndings.length > 0
    && left.legalEndings.join(" ") !== right.legalEndings.join(" ");
}

export function splitDba(name: Name) {
  const [primary, trade, ...rest] = name.key.split(/\b(?:dba|d b a|doing business as)\b/);
  if (!primary?.trim() || !trade?.trim() || rest.length) return null;
  return { primary: normalizeName(primary), trade: normalizeName(trade) };
}

export function normalizeZip<T extends string | null>(original: T) {
  const value = original?.trim() ?? "";
  const zip = /^(\d{5})(?: *(?:- *)?\d{4})?$/.exec(value)?.[1];
  return { original, key: zip && zip !== "00000" && zip !== "99999" ? zip : null };
}

export function normalize<T extends {
  name: string | null;
  city: string | null;
  zip: string | null;
  street?: string | null;
}>(record: T) {
  return {
    name: normalizeName(record.name),
    city: { original: record.city, key: textKey(record.city ?? "") || null },
    zip: normalizeZip(record.zip),
    street: { original: record.street ?? null, key: textKey(record.street ?? "") || null },
  };
}
