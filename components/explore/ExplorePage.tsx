// Shared body of /explore and /es/explore: reads the address (?view=&sort=&dir=) and the data, then draws the view.
import { DATA_DIR } from "@/lib/ui/data";
import { ExploreView } from "./ExploreView";
import { exploreHref, loadTable, parseSort, parseView } from "./model";
import type { ExploreStrings, Lang } from "./strings";

export type ExploreSearchParams = Promise<{ view?: string | string[]; sort?: string | string[]; dir?: string | string[] }>;

export async function ExplorePage({ searchParams, t, lang }: { searchParams: ExploreSearchParams; t: ExploreStrings; lang: Lang }) {
  const q = await searchParams;
  const view = parseView(q.view);
  const sort = parseSort(view, q.sort, q.dir);
  const csvHref = exploreHref(`${t.base}/csv`, view, sort);
  return <ExploreView view={view} sort={sort} table={loadTable(DATA_DIR, view)} t={t} lang={lang} csvHref={csvHref} />;
}
