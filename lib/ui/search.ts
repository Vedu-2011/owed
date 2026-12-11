import MiniSearch from "minisearch";

/** Anything with these fields can be searched (the index rows on the server, the home rows in the browser). */
export interface SearchDoc { ein: string; name: string; altName?: string | null; city: string; county: string | null }

// Same low-risk short forms as docs/MATCHING-SPEC.md section 2, so "PTA" finds "Parent Teacher Association".
const SHORT_FORMS: Record<string, string> = {
  pta: "parent teacher association", ptsa: "parent teacher student association", pto: "parent teacher organization",
  assn: "association", assoc: "association", fndn: "foundation", ctr: "center", elem: "elementary",
};
const tidy = (s: string) =>
  s.normalize("NFKC").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim()
    .split(" ").map((w) => SHORT_FORMS[w] ?? w).join(" ");

// Typed alone, "PTA", "PTO" or "PTSA" means "a school's parent group", so it finds all of them (a parent at a school
// with a PTO still types "PTA"). Next to other words, the short form keeps its exact meaning ("Marblehead PTA").
const PARENT_GROUP_ALONE = new Set(["pta", "pto", "ptsa"].map((w) => SHORT_FORMS[w]));
const PARENT_GROUP_ANY = "parent teacher";

const FIELDS = ["name", "altName", "city", "county"] as const;

// One index per list of orgs, built the first time someone searches (on the server, or in the browser on the home page).
const built = new WeakMap<readonly SearchDoc[], MiniSearch<SearchDoc>>();

function indexFor(orgs: readonly SearchDoc[]): MiniSearch<SearchDoc> {
  const hit = built.get(orgs);
  if (hit) return hit;
  const ms = new MiniSearch<SearchDoc>({
    idField: "ein",
    fields: [...FIELDS],
    extractField: (doc, field) => {
      const value = String((doc as unknown as Record<string, unknown>)[field] ?? "");
      return field === "ein" ? value : tidy(value); // the id stays exactly as it is
    },
    processTerm: (term) => term,
    tokenize: (text) => text.split(" ").filter(Boolean),
  });
  ms.addAll([...orgs]);
  built.set(orgs, ms);
  return ms;
}

// A typed word of 5+ letters may be off by about 1 letter in 5 ("elementry" finds "elementary"); short words must be exact,
// so "moon moht" or a 3-letter word never pulls in look-alikes. Exact hits still rank first.
const TYPO_MIN_LETTERS = 5;
const TYPO_SHARE = 0.2;
const forgiveTypos = (term: string): number | false => (term.length >= TYPO_MIN_LETTERS ? TYPO_SHARE : false);

/** A typed 9-digit EIN (with or without the dash) as plain digits, or null if the text is not an EIN. */
export function parseEin(query: string): string | null {
  const m = /^\s*(\d{2})-?(\d{7})\s*$/.exec(query);
  return m ? `${m[1]}${m[2]}` : null;
}

/** Word search over name, other name, town and county. Every typed word must match (as a word start, or with a small
 * typo). A 9-digit EIN finds that group. */
export function searchOrgs<T extends SearchDoc>(orgs: readonly T[], query: string, limit = 25): T[] {
  const ein = parseEin(query);
  if (ein) return orgs.filter((o) => o.ein.replace(/\D/g, "") === ein).slice(0, 1);
  const tidied = tidy(query);
  if (!tidied) return [];
  const q = PARENT_GROUP_ALONE.has(tidied) ? PARENT_GROUP_ANY : tidied;
  const byEin = new Map(orgs.map((o) => [o.ein, o]));
  return indexFor(orgs)
    .search(q, { combineWith: "AND", prefix: true, fuzzy: forgiveTypos, boost: { name: 3, altName: 2 } })
    .slice(0, limit)
    .map((r) => byEin.get(String(r.id)))
    .filter((o): o is T => o !== undefined);
}

/** Up to `limit` names that are close to what was typed (spelling slips, a missing word). Used only when nothing matched. */
export function closeNames<T extends SearchDoc>(orgs: readonly T[], query: string, limit = 3): T[] {
  const q = tidy(query);
  if (!q || parseEin(query)) return [];
  const byEin = new Map(orgs.map((o) => [o.ein, o]));
  return indexFor(orgs)
    .search(q, { combineWith: "OR", prefix: true, fuzzy: (term) => (term.length >= 5 ? 0.25 : false), // short words stay exact, so "this" never fuzzes into unrelated names
    boost: { name: 3, altName: 2 } })
    .slice(0, limit)
    .map((r) => byEin.get(String(r.id)))
    .filter((o): o is T => o !== undefined);
}
