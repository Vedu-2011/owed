// Tables for /research: accuracy checks, data sources, and the left-behind results. Every table has a caption and th scopes.
import type { AccuracyCheck, LeftBehind, ResearchFacts } from "@/lib/ui/research";
import { precision } from "@/lib/ui/research";
import type { ResearchStrings } from "@/lib/ui/research-strings";
import { formatDate } from "@/lib/ui/money";

export type Lang = "en" | "es";

export const CARD = "rounded-2xl bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgb(28_36_32/0.06),0_4px_16px_rgb(28_36_32/0.06)]";
const TH = "px-4 pb-2 align-bottom font-semibold sm:px-5";
const TD = "px-4 py-3 align-top sm:px-5";

const locale = (lang: Lang) => (lang === "es" ? "es-US" : "en-US");
export const int = (n: number, lang: Lang) => n.toLocaleString(locale(lang));
/** A 0–1 share as a percent with one decimal, in the page's language. */
export const pct = (x: number, lang: Lang, digits = 1) =>
  new Intl.NumberFormat(locale(lang), { style: "percent", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(x);
export const num2 = (x: number, lang: Lang) => new Intl.NumberFormat(locale(lang), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x);

function TableCard({ caption, testId, children }: { caption: string; testId: string; children: React.ReactNode }) {
  return (
    <div role="region" aria-label={caption} tabIndex={0} className={`${CARD} overflow-x-auto px-0 sm:px-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus`}>
      <table className="w-full min-w-0 text-left text-base sm:text-lg" data-testid={testId}>
        <caption className="px-4 pb-3 text-left text-base font-semibold text-quiet sm:px-5">{caption}</caption>
        {children}
      </table>
    </div>
  );
}

export function SourcesTable({ facts, t, lang }: { facts: ResearchFacts; t: ResearchStrings; lang: Lang }) {
  const p = facts.pipeline;
  const rows = [
    { name: t.stateName, date: facts.fileDate, size: p ? t.stateSize(int(p.stateRows, lang), int(p.stateProperties, lang)) : "" },
    { name: t.irsName, date: facts.irsDate, size: p ? t.irsSize(int(p.irsGroups, lang)) : "" },
  ];
  return (
    <TableCard caption={t.dataCaption} testId="sources-table">
      <thead>
        <tr className="text-quiet">
          <th scope="col" className={TH}>{t.colSource}</th>
          <th scope="col" className={TH}>{t.colDate}</th>
          {p ? <th scope="col" className={TH}>{t.colSize}</th> : null}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name} className="odd:bg-paper">
            <th scope="row" className={`${TD} font-semibold`}>{r.name}</th>
            <td className={`${TD} whitespace-nowrap`}>{formatDate(r.date, lang)}</td>
            {p ? <td className={TD}>{r.size}</td> : null}
          </tr>
        ))}
      </tbody>
    </TableCard>
  );
}

export function ChecksTable({ checks, t, lang }: { checks: AccuracyCheck[]; t: ResearchStrings; lang: Lang }) {
  return (
    <TableCard caption={t.checksCaption} testId="checks-table">
      <thead>
        <tr className="text-quiet">
          <th scope="col" className={TH}>{t.colCheck}</th>
          <th scope="col" className={`${TH} text-right`}>{t.colPairs}</th>
          <th scope="col" className={TH}>{t.colResult}</th>
          <th scope="col" className={TH}>{t.colPrecision}</th>
          <th scope="col" className={TH}>{t.colWho}</th>
        </tr>
      </thead>
      <tbody>
        {checks.map((c) => {
          const w = precision(c);
          return (
            <tr key={c.id} className="odd:bg-paper" data-testid={`check-${c.id}`}>
              <th scope="row" className={`${TD} font-normal`}>
                <span className="block font-semibold">{t.checkNames[c.id]}</span>
                <span className="block text-sm text-quiet">{c.date}{c.beforeFix ? ` · ${t.beforeFix}` : ""}</span>
              </th>
              <td className={`${TD} text-right tabular-nums`}>{int(c.shown, lang)}</td>
              <td className={`${TD} whitespace-nowrap tabular-nums`}>{t.result(c.same, c.different, c.cantTell)}</td>
              <td className={`${TD} tabular-nums`}>{w ? t.precisionCell(pct(w.p, lang), pct(w.lo, lang), pct(w.hi, lang)) : "—"}</td>
              <td className={`${TD} text-base`}>{t.whoCell(c.agree, c.agreeOf)}</td>
            </tr>
          );
        })}
      </tbody>
    </TableCard>
  );
}

export function LeftBehindBlock({ d, t, lang, tablesLabel }: { d: LeftBehind; t: ResearchStrings; lang: Lang; tablesLabel: string }) {
  const h = d.headline;
  const model = d.models?.find((m) => m.converged) ?? null;
  return (
    <div className="space-y-6" data-testid="left-behind">
      <div className="space-y-2 rounded-2xl bg-green-tint p-5 text-green-ink sm:p-7">
        <p className="font-heading text-2xl leading-snug sm:text-3xl" data-testid="left-headline">
          {t.leftHeadline(pct(h.rate, lang, 2), pct(h.rateLo, lang, 2), pct(h.rateHi, lang, 2), int(h.confirmedOrgs, lang), int(h.orgs, lang))}
        </p>
        <p className="text-lg">{t.leftDates(formatDate(d.dataDates.controllerFile, lang), formatDate(d.dataDates.irsFile, lang))}</p>
        {t.labelsInEnglish ? <p className="text-base">{t.labelsInEnglish}</p> : null}
      </div>
      <details data-testid="tables-details" className="space-y-4">
      <summary className="inline-flex min-h-12 cursor-pointer items-center text-lg font-semibold text-money underline underline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">{tablesLabel}</summary>
      <div className="mt-4 space-y-6">
      {d.partitions.map((p) => (
        <TableCard key={p.id} caption={p.title} testId={`partition-${p.id}`}>
          <thead>
            <tr className="text-quiet">
              <th scope="col" className={TH}>{t.colGroup}</th>
              <th scope="col" className={`${TH} text-right`}>{t.colOrgs}</th>
              <th scope="col" className={`${TH} text-right`}>{t.colWithMoney}</th>
              <th scope="col" className={TH}>{t.colRate}</th>
            </tr>
          </thead>
          <tbody>
            {p.cells.map((c) => (
              <tr key={c.id} className="odd:bg-paper">
                <th scope="row" className={`${TD} font-semibold`}>{c.label}</th>
                <td className={`${TD} text-right tabular-nums`}>{int(c.orgs, lang)}</td>
                <td className={`${TD} text-right tabular-nums`}>{c.suppressed || c.confirmed === null ? t.hidden : int(c.confirmed, lang)}</td>
                <td className={`${TD} tabular-nums`}>
                  {c.suppressed || c.rate === null || c.rateLo === null || c.rateHi === null
                    ? "—"
                    : t.rangeCell(pct(c.rate, lang, 2), pct(c.rateLo, lang, 2), pct(c.rateHi, lang, 2))}
                </td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      ))}
      {model ? (
        <TableCard caption={t.modelTitle(int(model.n, lang), int(model.events, lang))} testId="model-table">
          <thead>
            <tr className="text-quiet">
              <th scope="col" className={TH}>{t.colTerm}</th>
              <th scope="col" className={TH}>{t.colOdds}</th>
            </tr>
          </thead>
          <tbody>
            {model.terms.map((m) => (
              <tr key={`${m.label}-${m.reference}`} className="odd:bg-paper">
                <th scope="row" className={`${TD} font-normal`}>
                  <span className="block font-semibold">{m.label}</span>
                  <span className="block text-sm text-quiet">{t.comparedTo(m.reference)}</span>
                </th>
                <td className={`${TD} tabular-nums`}>
                  <span className="block">{t.oddsCell(num2(m.oddsRatio, lang), num2(m.oddsLo, lang), num2(m.oddsHi, lang))}</span>
                  {lang === "en" && m.plain ? <span className="block text-sm text-quiet">{m.plain}</span> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      ) : null}
      </div>
      </details>
      <p className="text-base text-quiet" lang="en">{d.disclosure}</p>
      <p className="text-base text-quiet">{t.leftReproduce(d.reproduce.command, String(d.reproduce.seed))}</p>
    </div>
  );
}

