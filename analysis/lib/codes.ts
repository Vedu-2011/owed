// Code meanings. Every label below comes from the IRS "Exempt Organizations Business Master File
// Extract (EO BMF)" documentation, November 2023 edition (https://www.irs.gov/pub/irs-soi/eo-info.pdf).
// Quotes and line references are in analysis/SOURCES.md. The GROUPINGS (rollups, decades) are ours.

/** ASSET_CD / INCOME_CD table, copied from the IRS "ASSET CODE/INCOME CODE TABLE". */
export const BAND_LABELS: Readonly<Record<string, string>> = {
  "0": "$0",
  "1": "$1 to $9,999",
  "2": "$10,000 to $24,999",
  "3": "$25,000 to $99,999",
  "4": "$100,000 to $499,999",
  "5": "$500,000 to $999,999",
  "6": "$1 million to $4.99 million",
  "7": "$5 million to $9.99 million",
  "8": "$10 million to $49.99 million",
  "9": "$50 million or more",
};

export const BAND_CODES = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

/** IRS "FILING REQUIREMENT CODE" table. */
export const FILING_LABELS: Readonly<Record<string, string>> = {
  "00": "Not required to file (all other)",
  "01": "Form 990 (all other) or 990-EZ",
  "02": "Form 990-N (income under $50,000)",
  "03": "Group return",
  "04": "Form 990-BL (black lung trusts)",
  "06": "Not required to file (church)",
  "07": "Government 501(c)(1)",
  "13": "Not required to file (religious organization)",
  "14": "Not required to file (instrumentality of a state or political subdivision)",
};

/** Our grouping of the IRS filing codes (four groups, so no group is tiny). */
export function filingGroup(code: string | null): string {
  switch (code) {
    case "01":
    case "03":
    case "04":
      return "Files a full return (990, 990-EZ, group)";
    case "02":
      return "Small: files Form 990-N";
    case "06":
    case "13":
    case "14":
    case "07":
      return "Church, religious or government: not required to file";
    case "00":
      return "Other: not required to file";
    default:
      return "Other: not required to file";
  }
}

export const FILING_GROUPS = [
  "Files a full return (990, 990-EZ, group)",
  "Small: files Form 990-N",
  "Church, religious or government: not required to file",
  "Other: not required to file",
] as const;

/** IRS "NTEE Common Codes (first digit)" table. */
export const NTEE_LETTERS: Readonly<Record<string, string>> = {
  A: "Arts, Culture and Humanities",
  B: "Education",
  C: "Environment",
  D: "Animal-Related",
  E: "Health Care",
  F: "Mental Health & Crisis Intervention",
  G: "Voluntary Health Associations & Medical Disciplines",
  H: "Medical Research",
  I: "Crime & Legal-Related",
  J: "Employment",
  K: "Food, Agriculture and Nutrition",
  L: "Housing & Shelter",
  M: "Public Safety, Disaster Preparedness and Relief",
  N: "Recreation & Sports",
  O: "Youth Development",
  P: "Human Services",
  Q: "International, Foreign Affairs and National Security",
  R: "Civil Rights, Social Action & Advocacy",
  S: "Community Improvement & Capacity Building",
  T: "Philanthropy, Voluntarism and Grantmaking Foundations",
  U: "Science & Technology",
  V: "Social Science",
  W: "Public & Societal Benefit",
  X: "Religion-Related",
  Y: "Mutual & Membership Benefit",
  Z: "Unknown",
};

export const NTEE_NONE = "-";

/** First NTEE letter, or "-" when the IRS file has no (or an unreadable) NTEE code. */
export function nteeLetter(code: string | null): string {
  const c = (code ?? "").trim().toUpperCase();
  const first = c.slice(0, 1);
  return first >= "A" && first <= "Z" ? first : NTEE_NONE;
}

/**
 * Our rollup of the 26 letters into 14 groups, used only for the model and the headline table.
 * Chosen from the IRS letter names (not from the results) and merged so every group has at least
 * 6 Confirmed organizations.
 */
export const NTEE_ROLLUP: ReadonlyArray<{ id: string; label: string; letters: string }> = [
  { id: "A", label: "Arts, culture, humanities (A)", letters: "A" },
  { id: "B", label: "Education (B)", letters: "B" },
  { id: "CD", label: "Environment and animals (C, D)", letters: "CD" },
  { id: "E", label: "Health care (E)", letters: "E" },
  { id: "FGH", label: "Mental health, health groups, medical research (F, G, H)", letters: "FGH" },
  { id: "IJ", label: "Crime and legal, employment (I, J)", letters: "IJ" },
  { id: "KLM", label: "Food, housing, public safety and disaster relief (K, L, M)", letters: "KLM" },
  { id: "N", label: "Recreation and sports (N)", letters: "N" },
  { id: "OP", label: "Youth development and human services (O, P)", letters: "OP" },
  { id: "S", label: "Community improvement (S)", letters: "S" },
  { id: "T", label: "Philanthropy and grantmaking (T)", letters: "T" },
  { id: "X", label: "Religion-related (X)", letters: "X" },
  { id: "OTHER", label: "Other letters (Q, R, U, V, W, Y, Z)", letters: "QRUVWYZ" },
  { id: "NONE", label: "No NTEE code in the IRS file", letters: NTEE_NONE },
];

export function nteeRollup(code: string | null): string {
  const letter = nteeLetter(code);
  const hit = NTEE_ROLLUP.find((g) => g.letters.includes(letter));
  return hit ? hit.id : "NONE";
}

/** Reference group for the model: a typical charity (youth and human services). */
export const NTEE_REFERENCE = "OP";

/** Ruling date is YYYYMM per the IRS doc. Our age groups are by ruling year. */
export const AGE_GROUPS = [
  { id: "pre1950", label: "Ruled exempt before 1950", test: (y: number) => y < 1950 },
  { id: "1950s", label: "1950s, or no usable ruling date", test: (y: number) => y >= 1950 && y < 1960 },
  { id: "1960s", label: "1960s", test: (y: number) => y >= 1960 && y < 1970 },
  { id: "1970s", label: "1970s", test: (y: number) => y >= 1970 && y < 1980 },
  { id: "1980s", label: "1980s", test: (y: number) => y >= 1980 && y < 1990 },
  { id: "1990s", label: "1990s", test: (y: number) => y >= 1990 && y < 2000 },
  { id: "2000s", label: "2000s", test: (y: number) => y >= 2000 && y < 2010 },
  { id: "2010s", label: "2010s", test: (y: number) => y >= 2010 && y < 2020 },
  { id: "2020s", label: "2020 to 2026", test: (y: number) => y >= 2020 },
] as const;

/**
 * Only 369 organizations have no usable ruling date and very few of them have Confirmed money. A group that
 * small would be hidden, and a hidden group can be worked out from the totals. So they are counted inside the
 * 1950s group, and its label says so.
 */
export const AGE_FOLDED_UNKNOWN = "1950s";
export const AGE_REFERENCE = "1990s";

/** Ruling year from the IRS RULING field (YYYYMM), or null when it is blank, 0000 or not a plausible year. */
export function rulingYear(ruling: string | null): number | null {
  const m = /^(\d{4})\d{2}$/.exec((ruling ?? "").trim());
  if (!m) return null;
  const y = Number(m[1]);
  return y >= 1900 && y <= 2026 ? y : null;
}

export function ageGroup(ruling: string | null): string {
  const y = rulingYear(ruling);
  if (y === null) return AGE_FOLDED_UNKNOWN;
  const hit = AGE_GROUPS.find((g) => g.test(y));
  return hit ? hit.id : AGE_FOLDED_UNKNOWN;
}

export function ageLabel(id: string): string {
  return AGE_GROUPS.find((g) => g.id === id)?.label ?? id;
}

/** IRS subsection codes we name; everything else is "other". Table: "TABLE OF EO SUBSECTION AND CLASSIFICATION CODES". */
export function subsectionGroup(code: string | null): "501(c)(3)" | "Other subsections" {
  return (code ?? "").trim() === "03" ? "501(c)(3)" : "Other subsections";
}

export const SUBSECTION_LABELS: Readonly<Record<string, string>> = {
  "01": "501(c)(1) Government instrumentality",
  "03": "501(c)(3) Charitable, educational, religious and similar",
  "04": "501(c)(4) Civic league, social welfare",
  "05": "501(c)(5) Labor, agricultural",
  "06": "501(c)(6) Business league, chamber of commerce",
  "07": "501(c)(7) Social and recreational club",
  "09": "501(c)(9) Voluntary employees' beneficiary association",
  "10": "501(c)(10) Domestic fraternal society",
  "12": "501(c)(12) Benevolent life insurance, mutual ditch",
};

/** Income band grouping used by the model: codes 1 and 2 are merged (13 Confirmed organizations together). */
export const INCOME_MODEL_LEVELS = ["0", "1-2", "3", "4", "5", "6", "7", "8", "9"] as const;

export function incomeModelLevel(code: string | null): (typeof INCOME_MODEL_LEVELS)[number] {
  const c = (code ?? "").trim();
  if (c === "1" || c === "2") return "1-2";
  if ((INCOME_MODEL_LEVELS as readonly string[]).includes(c)) return c as (typeof INCOME_MODEL_LEVELS)[number];
  return "0";
}
