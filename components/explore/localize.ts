// Puts the page's own wording on every label, so sorting and the CSV see the same words the reader sees.
import { typeName } from "@/lib/ui/insights";
import type { ExploreTable } from "./model";
import type { ExploreStrings } from "./strings";

export function localize(table: ExploreTable, t: ExploreStrings): ExploreTable {
  return {
    ...table,
    rows: table.rows.map((r) => ({
      ...r,
      label: rowLabel(table, r, t),
    })),
  };
}

function rowLabel(table: ExploreTable, r: ExploreTable["rows"][number], t: ExploreStrings): string {
  if (table.view === "holder") return t.holderKind(r.id, r.label);
  if (table.view === "type" && t.base.startsWith("/es")) {
    const es = typeName(r.id, "es");
    return es.lang === "es" ? es.text : r.label;
  }
  return t.labelFor(table.view, r.id, r.label);
}
