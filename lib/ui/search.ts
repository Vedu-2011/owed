import type { OrgSummary } from "@/lib/ui/data";

const tidy = (s: string) => s.normalize("NFKC").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();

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
