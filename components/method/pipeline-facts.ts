// The "two files" box on /method: the file dates and row counts come from pipeline.json, not from typed text.
// The sizes and download dates are not in pipeline.json, so they stay in facts.ts (checked against the notes).
import { formatDate } from "@/lib/ui/money";
import type { PipelineStats } from "@/lib/ui/pipeline";
import type { MethodStrings } from "./content";

type Lang = "en" | "es";
const STATE_ROWS = { date: 0, ownerRows: 3, properties: 4, groupRows: 5 } as const;
const IRS_ROWS = { posted: 0, groups: 3 } as const;

const n = (x: number) => x.toLocaleString("en-US");

/** A copy of the page text with the file facts taken from pipeline.json. No pipeline.json: text unchanged. */
export function withPipelineFacts(t: MethodStrings, p: PipelineStats | null, lang: Lang): MethodStrings {
  if (!p) return t;
  const set = (rows: MethodStrings["files"][number]["rows"], values: Record<number, string>) =>
    rows.map((r, i) => (values[i] === undefined ? r : { ...r, value: values[i] }));
  const files = t.files.map((f, i) =>
    i === 0
      ? { ...f, rows: set(f.rows, {
          [STATE_ROWS.date]: formatDate(p.fileDate, lang), [STATE_ROWS.ownerRows]: n(p.stateRows),
          [STATE_ROWS.properties]: n(p.stateProperties), [STATE_ROWS.groupRows]: n(p.groupRows) }) }
      : i === 1
        ? { ...f, rows: set(f.rows, { [IRS_ROWS.posted]: formatDate(p.irsDate, lang), [IRS_ROWS.groups]: n(p.irsGroups) }) }
        : f,
  );
  return { ...t, files };
}
