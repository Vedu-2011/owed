import type { OrgSummary } from "@/lib/ui/data";

// Same low-risk short forms as docs/MATCHING-SPEC.md section 2, so "PTA" finds "Parent Teacher Association".
const SHORT_FORMS: Record<string, string> = {
  pta: "parent teacher association", ptsa: "parent teacher student association", pto: "parent teacher organization",
  assn: "association", assoc: "association", fndn: "foundation", ctr: "center", elem: "elementary",
};
const tidy = (s: string) =>
  s.normalize("NFKC").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim()
    .split(" ").map((w) => SHORT_FORMS[w] ?? w).join(" ");

/** Simple word search over name, town and county. Every typed word must appear. */
export function searchOrgs(orgs: OrgSummary[], query: string, limit = 25): OrgSummary[] {
  const words = tidy(query).split(" ").filter(Boolean);
  if (words.length === 0) return [];
  return orgs
    .filter((o) => {
      const hay = ` ${tidy(`${o.name} ${o.city} ${o.county ?? ""}`)} `;
      return words.every((w) => hay.includes(` ${w}`));
    })
    .slice(0, limit);
}
