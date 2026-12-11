"use client";
// The biggest finds, with a switch to sort them another way (most records, or newest file date when the data has
// dates). Every list is worked out on the server; this only picks which one shows.
import Link from "next/link";
import { useState } from "react";
import { KindIcon } from "@/components/home/KindIcon";
import { kindGroupOf, type GroupRow } from "@/lib/ui/home-data";
import { HOME_STRINGS } from "@/lib/ui/home-strings";
import { formatDollars } from "@/lib/ui/money";

export type SortKey = "biggest" | "records" | "newest";
export type TopLists = Partial<Record<SortKey, GroupRow[]>>;

const SOFT = "shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)]";
const ORDER: SortKey[] = ["biggest", "records", "newest"];

interface TopFindsProps { lists: TopLists; lang: "en" | "es"; orgBase: string }

export function TopFinds({ lists, lang, orgBase }: TopFindsProps) {
  const h = HOME_STRINGS[lang];
  const keys = ORDER.filter((k) => (lists[k]?.length ?? 0) > 0);
  const [sort, setSort] = useState<SortKey>(keys[0] ?? "biggest");
  const rows = lists[sort] ?? [];
  return (
    <div className="space-y-4">
      {keys.length > 1 ? (
        <div role="group" aria-label={h.sortLabel} className="flex flex-wrap items-center gap-2" data-testid="top-sort">
          <span className="mr-1 text-base text-quiet" aria-hidden="true">{h.sortLabel}</span>
          {keys.map((k) => (
            <button
              key={k} type="button" aria-pressed={sort === k} onClick={() => setSort(k)}
              className={`min-h-12 rounded-full px-5 text-base font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                sort === k ? "bg-money text-white" : "bg-white text-money hover:bg-green-tint"
              }`}
            >
              {h.sorts[k]}
            </button>
          ))}
        </div>
      ) : null}
      <TopList rows={rows} byRecords={sort === "records"} lang={lang} orgBase={orgBase} />
    </div>
  );
}

/** One ranked list. Bars are to scale against the first row (by dollars, or by records when sorted that way). */
function TopList({ rows, byRecords, lang, orgBase }: { rows: readonly GroupRow[]; byRecords: boolean; lang: "en" | "es"; orgBase: string }) {
  const h = HOME_STRINGS[lang];
  const size = (g: GroupRow) => (byRecords ? g.confirmedProperties : g.dollars);
  const max = Math.max(0, ...rows.map(size));
  return (
    <ol className="space-y-2" data-testid="top-groups">
      {rows.map((g, i) => (
        <li key={g.ein}>
          <Link
            href={`${orgBase}/${g.ein}`}
            className={`group grid grid-cols-[2rem_1fr] gap-x-3 gap-y-2 rounded-xl bg-white p-4 hover:bg-green-tint focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus sm:grid-cols-[2.5rem_1fr_auto] sm:items-center ${SOFT}`}
          >
            <span className="font-heading text-2xl tabular-nums text-quiet">{i + 1}</span>
            <span className="min-w-0 space-y-1">
              <span className="block text-lg font-semibold leading-snug" lang="en">{g.name}</span>
              <span className="flex flex-wrap items-center gap-x-2 text-base text-quiet">
                <KindIcon group={kindGroupOf(g.kind)} />
                <span>{h.kinds[kindGroupOf(g.kind)]}, <span lang="en">{g.city}</span></span>
                {byRecords ? <span className="font-semibold text-ink">· {h.recordsCount(g.confirmedProperties)}</span> : null}
              </span>
              <span className="block h-2 overflow-hidden rounded-full bg-field" aria-hidden="true">
                <span className="block h-full rounded-full bg-money" style={{ width: `${max > 0 ? Math.max(1, (size(g) / max) * 100) : 0}%` }} />
              </span>
            </span>
            <span className="col-start-2 flex items-baseline justify-between gap-4 sm:col-start-3 sm:flex-col sm:items-end">
              <span className="font-heading text-2xl tabular-nums text-money sm:text-3xl">{formatDollars(g.dollars)}</span>
              <span className="text-base font-semibold text-money underline underline-offset-4 group-hover:no-underline">{h.seeProof}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
