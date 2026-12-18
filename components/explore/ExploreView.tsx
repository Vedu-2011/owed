// /explore: pick a view, read a sortable table and a bar chart, download the table as CSV.
// No client JavaScript: the view picker and the sort headers are plain links, so every view works without JS.
import { SampleNote } from "@/components/sample-note";
import { formatDate, formatDollars } from "@/lib/ui/money";
import { localize } from "./localize";
import {
  VIEW_IDS, exploreHref, nextSort, sortRows, type ExploreRow, type ExploreTable, type MeasureUnit, type Sort, type SortKey, type ViewId,
} from "./model";
import type { ExploreStrings, Lang } from "./strings";

const CARD = "rounded-2xl bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgb(28_36_32/0.06),0_4px_16px_rgb(28_36_32/0.06)]";
const LINK = "inline-flex min-h-12 items-center text-lg font-semibold text-money underline underline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
/** The chart shows this many rows at most; the table and the CSV have all of them. */
export const CHART_ROWS = 15;

const locale = (lang: Lang) => (lang === "es" ? "es-US" : "en-US");
const fixed = (n: number, digits: number, lang: Lang) => n.toLocaleString(locale(lang), { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const whole = (n: number, lang: Lang) => n.toLocaleString(locale(lang));

/** A measure in its own unit: "1.08" per 1,000 or "47.2%" of the dollars. */
export function measureText(x: number, unit: Exclude<MeasureUnit, null>, lang: Lang): string {
  return unit === "percent" ? `${fixed(x, 1, lang)}%` : fixed(x, 2, lang);
}

function rangeText(r: ExploreRow, unit: Exclude<MeasureUnit, null>, t: ExploreStrings, lang: Lang): string | null {
  if (r.lo === null || r.hi === null) return null;
  return `${measureText(r.lo, unit, lang)} ${t.rangeWord} ${measureText(r.hi, unit, lang)}`;
}

function labelOf(_table: ExploreTable, r: ExploreRow, _t: ExploreStrings): string {
  return r.label; // already in the page's language (see localize)
}

function ViewPicker({ view, t }: { view: ViewId; t: ExploreStrings }) {
  return (
    <nav aria-label={t.pickTitle} data-testid="view-picker">
      <ul className="flex flex-wrap gap-2">
        {VIEW_IDS.map((id) => {
          const on = id === view;
          return (
            <li key={id}>
              <a
                href={exploreHref(t.base, id, null)}
                aria-current={on ? "page" : undefined}
                className={`inline-flex min-h-12 items-center rounded-full px-5 text-base font-semibold sm:text-lg ${FOCUS} ${on ? "bg-money text-white" : "bg-white text-money shadow-[0_1px_2px_rgb(28_36_32/0.08)] hover:bg-green-tint"}`}
              >
                {t.views[id].tab}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Chart({ table, rows, t, lang }: { table: ExploreTable; rows: ExploreRow[]; t: ExploreStrings; lang: Lang }) {
  const unit = table.unit;
  const shown = rows.filter((r) => !r.hidden).slice(0, CHART_ROWS);
  const value = (r: ExploreRow) => (unit ? r.measure : r.dollars) ?? 0;
  const top = (r: ExploreRow) => Math.max(value(r), r.hi ?? 0);
  const max = Math.max(0, ...shown.map(top));
  const pct = (x: number) => (max > 0 ? Math.min(100, (x / max) * 100) : 0);
  const about = unit === "per1000" ? t.chartAbout.per1000 : unit === "percent" ? t.chartAbout.percent : t.chartAbout.dollars;
  return (
    <figure className={`${CARD} space-y-4`} data-testid="explore-chart">
      <figcaption className="space-y-1">
        <span className="block font-heading text-2xl">{t.chartTitle}</span>
        <span className="block text-base text-quiet">{about} {t.chartTable}{rows.filter((r) => !r.hidden).length > CHART_ROWS ? ` ${t.chartFirst(CHART_ROWS)}` : ""}</span>
      </figcaption>
      <ul className="space-y-3" aria-hidden="true">
        {shown.map((r) => (
          <li key={r.id} className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-[14rem_1fr_auto] sm:items-center">
            <span className="truncate text-base font-semibold" title={labelOf(table, r, t)}>{labelOf(table, r, t)}</span>
            <span className="relative block h-4 rounded-full bg-field">
              <span className="absolute inset-y-0 left-0 block rounded-full bg-money" style={{ width: `${value(r) > 0 ? Math.max(0.5, pct(value(r))) : 0}%` }} />
              {r.lo !== null && r.hi !== null ? (
                <span className="absolute top-1/2 block h-1 -translate-y-1/2 rounded-full bg-ink" style={{ left: `${pct(r.lo)}%`, width: `${Math.max(0.5, pct(r.hi) - pct(r.lo))}%` }} />
              ) : null}
            </span>
            <span className="text-base text-quiet sm:text-right">{unit ? measureText(value(r), unit, lang) : formatDollars(value(r))}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

function Cell({ r, col, table, t, lang }: { r: ExploreRow; col: SortKey; table: ExploreTable; t: ExploreStrings; lang: Lang }) {
  if (col === "label") {
    const note = r.oneProperty ? t.oneProperty(`${fixed(r.oneProperty.share * 100, 0, lang)}%`, formatDollars(r.oneProperty.dollars)) : null;
    return (
      <th scope="row" className="px-3 py-3 align-top font-semibold sm:px-5">
        {labelOf(table, r, t)}
        {note ? <span className="mt-1 block text-base font-normal text-quiet">{note}</span> : null}
      </th>
    );
  }
  const num = "px-3 py-3 text-right align-top tabular-nums sm:px-5";
  if (col === "base") return <td className={num}>{r.base === null ? "—" : whole(r.base, lang)}</td>;
  if (r.hidden) {
    return col === "count" ? <td className="px-3 py-3 align-top text-quiet sm:px-5" colSpan={table.columns.length - (table.columns.includes("base") ? 2 : 1)}>{t.hiddenCell}</td> : null;
  }
  if (col === "count") return <td className={num}>{r.count === null ? "—" : whole(r.count, lang)}</td>;
  if (col === "dollars") return <td className={num}>{r.dollars === null ? "—" : formatDollars(r.dollars, { cents: true })}</td>;
  const unit = table.unit;
  if (!unit || r.measure === null) return <td className={num}>—</td>;
  const range = rangeText(r, unit, t, lang);
  return (
    <td className={num}>
      <span className="font-semibold">{measureText(r.measure, unit, lang)}</span>
      {range ? <span className="block text-base text-quiet">({range})</span> : null}
    </td>
  );
}

function HeaderCell({ col, table, sort, t }: { col: SortKey; table: ExploreTable; sort: Sort; t: ExploreStrings }) {
  const title = col === "label" ? t.views[table.view].tab : col === "measure" ? (table.unit === "percent" ? t.measureCol.percent : t.measureCol.per1000) : t.columns[col];
  const active = sort.key === col;
  const next = nextSort(sort, col);
  const arrow = active ? (sort.dir === "asc" ? " ▲" : " ▼") : "";
  return (
    <th
      scope="col"
      aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
      className={`px-3 pb-2 align-bottom text-base font-semibold leading-snug sm:px-5 sm:text-lg ${col === "label" ? "text-left" : "text-right"}`}
    >
      <a href={exploreHref(t.base, table.view, next)} aria-label={t.sortBy(title)} className={`inline-flex min-h-11 items-end text-money underline underline-offset-4 hover:no-underline ${FOCUS}`}>
        {title}{arrow}
      </a>
    </th>
  );
}

function DataTable({ table, rows, sort, t, lang }: { table: ExploreTable; rows: ExploreRow[]; sort: Sort; t: ExploreStrings; lang: Lang }) {
  const caption = t.tableCaption(t.views[table.view].title, t.rowsWord(rows.length));
  return (
    <div role="region" aria-label={caption} tabIndex={0} className={`${CARD} overflow-x-auto px-0 sm:px-0 ${FOCUS}`}>
      <table className="w-full min-w-[34rem] text-left text-base sm:min-w-0 sm:text-lg" data-testid="explore-table">
        <caption className="px-4 pb-3 text-left text-base font-semibold text-quiet sm:px-5">
          {caption}
          {sort.key ? <span className="block font-normal">{t.sortedNow(sort.key === "label" ? t.views[table.view].tab : sort.key === "measure" ? (table.unit === "percent" ? t.measureCol.percent : t.measureCol.per1000) : t.columns[sort.key], sort.dir)}</span> : null}
        </caption>
        <thead>
          <tr>{table.columns.map((c) => <HeaderCell key={c} col={c} table={table} sort={sort} t={t} />)}</tr>
        </thead>
        <tbody className="[&>tr:nth-child(even)]:bg-paper">
          {rows.map((r) => (
            <tr key={r.id}>{table.columns.map((c) => <Cell key={c} r={r} col={c} table={table} t={t} lang={lang} />)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ExploreView({ view, sort, table: rawTable, t, lang = "en", csvHref }: {
  view: ViewId; sort: Sort; table: ExploreTable | null; t: ExploreStrings; lang?: Lang; csvHref: string;
}) {
  const other: Lang = lang === "es" ? "en" : "es";
  const vt = t.views[view];
  const table = rawTable ? localize(rawTable, t) : null;
  const rows = table ? sortRows(table.rows, sort) : [];
  return (
    <div lang={lang} className="space-y-10 text-[17px] leading-relaxed text-ink xl:text-[19px]">
      <header className="space-y-4">
        <a href={t.switchLink.href} lang={other} hrefLang={other} className={LINK}>{t.switchLink.label}</a>
        <p className="text-lg font-semibold text-money">{t.kicker}</p>
        <h1 className="font-heading text-[34px] leading-tight sm:text-5xl">{t.h1}</h1>
        <SampleNote lang={lang} />
        <p className="max-w-3xl text-lg">{t.intro}</p>
      </header>

      <ViewPicker view={view} t={t} />

      <section aria-labelledby="view-title" className="space-y-5" data-testid="explore-view" data-view={view}>
        <div className="max-w-3xl space-y-2">
          <h2 id="view-title" className="font-heading text-3xl leading-tight sm:text-4xl">{vt.title}</h2>
          <p className="text-lg">{vt.about}</p>
          <p className="text-lg text-quiet">{vt.care}</p>
        </div>

        {!table || rows.length === 0 ? (
          <p className="rounded-2xl bg-amber-tint p-5 text-lg text-amber-ink" data-testid="explore-missing">{t.missing}</p>
        ) : (
          <>
            <Chart table={table} rows={rows} t={t} lang={lang} />
            <p className="text-base text-quiet sm:hidden">{t.swipeHint}</p>
            <DataTable table={table} rows={rows} sort={sort} t={t} lang={lang} />
            <div className="max-w-3xl space-y-2 text-base text-quiet">
              {table.hiddenLeftOut > 0 ? <p data-testid="hidden-left-out">{t.hiddenLeftOut(table.hiddenLeftOut)}</p> : null}
              {table.unit === "per1000" ? <p>{t.rangeNote.per1000}</p> : null}
              {table.unit === "percent" && table.resamples ? <p>{t.rangeNote.percent(whole(table.resamples, lang))}</p> : null}
              {view === "type" && t.typesEnglishNote ? <p>{t.typesEnglishNote}</p> : null}
              {table.fileDate ? <p>{t.asOf(formatDate(table.fileDate, lang))}</p> : null}
            </div>
            <div className="space-y-2">
              <a href={csvHref} download className={`inline-flex min-h-12 items-center rounded-xl bg-money px-6 text-lg font-semibold text-white hover:bg-money-dark ${FOCUS}`} data-testid="csv-link">
                {t.csvButton}
              </a>
              <p className="text-base text-quiet">{t.csvNote}</p>
            </div>
          </>
        )}
      </section>

      <div className="space-y-3">
        <p className="rounded-2xl bg-rose-tint p-5 text-lg font-semibold text-rose-ink" data-testid="explore-safety">{t.safetyLine}</p>
        <p className="text-lg text-quiet" data-testid="learning-line">{t.learningLine}</p>
      </div>
    </div>
  );
}
