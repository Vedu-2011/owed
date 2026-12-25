// Every public page a search engine should know. Printed notices (noindex), the packet (needs a group) and downloads stay out.
import { readIndex } from "@/lib/ui/data";
import { readAllOkOrgs } from "@/lib/ui/ok-data";
import { readPlaces } from "@/components/place/data";

/** Pages in English and, under /es, in Spanish. */
const BOTH = ["/check", "/checkup", "/claim", "/explore", "/extension", "/insights", "/method", "/research", "/privacy"];
const ENGLISH_ONLY = ["/how", "/places", "/ok"];

export function sitemapPaths(): string[] {
  const groups = readIndex().orgs.flatMap((o) => [`/org/${o.ein}`, `/es/org/${o.ein}`]);
  return [
    "/", "/es",
    ...BOTH.flatMap((p) => [p, `/es${p}`]),
    ...ENGLISH_ONLY,
    ...readPlaces().places.map((p) => `/place/${p.slug}`),
    ...groups,
    ...readAllOkOrgs().map((r) => `/ok/org/${r.org.ein}`),
  ];
}
