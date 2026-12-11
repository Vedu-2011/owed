import MiniSearch from "minisearch";
import type { OrgSummary } from "@/lib/ui/data";

// Same low-risk short forms as docs/MATCHING-SPEC.md section 2, so "PTA" finds "Parent Teacher Association".
const SHORT_FORMS: Record<string, string> = {
  pta: "parent teacher association", ptsa: "parent teacher student association", pto: "parent teacher organization",
  assn: "association", assoc: "association", fndn: "foundation", ctr: "center", elem: "elementary",
};
const tidy = (s: string) =>
  s.normalize("NFKC").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim()
    .split(" ").map((w) => SHORT_FORMS[w] ?? w).join(" ");

const FIELDS = ["name", "altName", "city", "county"] as const;

// One index per list of orgs, built the first time someone searches (on the server; nothing is sent to the browser).
const built = new WeakMap<OrgSummary[], MiniSearch<OrgSummary>>();

function indexFor(orgs: OrgSummary[]): MiniSearch<OrgSummary> {
  const hit = built.get(orgs);
  if (hit) return hit;
  const ms = new MiniSearch<OrgSummary>({
    idField: "ein",
    fields: [...FIELDS],
    extractField: (doc, field) => {
      const value = String((doc as unknown as Record<string, unknown>)[field] ?? "");
      return field === "ein" ? value : tidy(value); // the id stays exactly as it is
    },
    processTerm: (term) => term,
    tokenize: (text) => text.split(" ").filter(Boolean),
  });
  ms.addAll(orgs);
  built.set(orgs, ms);
  return ms;
}

/** Word search over name, other name, town and county. Every typed word must match (as a word start). */
export function searchOrgs(orgs: OrgSummary[], query: string, limit = 25): OrgSummary[] {
  const q = tidy(query);
  if (!q) return [];
  const byEin = new Map(orgs.map((o) => [o.ein, o]));
  return indexFor(orgs)
    .search(q, { combineWith: "AND", prefix: true, boost: { name: 3, altName: 2 } })
    .slice(0, limit)
    .map((r) => byEin.get(String(r.id)))
    .filter((o): o is OrgSummary => o !== undefined);
}
