// The CSV download for /explore (shared by /explore/csv and /es/explore/csv). Same view + sort as the page.
import { DATA_DIR } from "@/lib/ui/data";
import { loadTable, parseSort, parseView, sortRows, tableToCsv } from "./model";
import { EXPLORE_ES, EXPLORE_EN, type Lang } from "./strings";

export function exploreCsvResponse(request: Request, lang: Lang): Response {
  const q = new URL(request.url).searchParams;
  const view = parseView(q.get("view"));
  const table = loadTable(DATA_DIR, view);
  if (!table || table.rows.length === 0) return new Response("This view is not ready yet.\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  const t = lang === "es" ? EXPLORE_ES : EXPLORE_EN;
  // The file keeps the page's wording for labels, so a Spanish page downloads Spanish labels.
  const labelled = {
    ...table,
    rows: table.rows.map((r) => ({ ...r, label: view === "holder" ? t.holderKind(r.id, r.label) : t.labelFor(view, r.id, r.label) })),
  };
  const sorted = sortRows(labelled.rows, parseSort(view, q.get("sort"), q.get("dir")));
  return new Response(`\uFEFF${tableToCsv(labelled, sorted)}`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="owed-explore-${view}.csv"`,
      "cache-control": "public, max-age=300",
    },
  });
}
