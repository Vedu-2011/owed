// Puts the page's own wording on every label, so sorting and the CSV see the same words the reader sees.
import type { ExploreTable } from "./model";
import type { ExploreStrings } from "./strings";

export function localize(table: ExploreTable, t: ExploreStrings): ExploreTable {
  return {
    ...table,
    rows: table.rows.map((r) => ({
      ...r,
      label: table.view === "holder" ? t.holderKind(r.id, r.label) : t.labelFor(table.view, r.id, r.label),
    })),
  };
}
