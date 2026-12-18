// /insights "Where nonprofit money gets lost". Server component: every number comes from insights.json.
// Bars are decoration only (aria-hidden); the dollars, counts and shares are real text next to them.
import Link from "next/link";
import type { Insights } from "@/lib/schema/insights";
import { SIZE_BUCKETS } from "@/lib/schema/insights";
import { bigSentence, finderLine, otherHolderNote, pct, spreadLines, treasurerTips } from "@/lib/ui/insights";
import { INSIGHTS_EN, type InsightsStrings } from "@/lib/ui/insights-strings";
import { formatDate, formatDollars } from "@/lib/ui/money";
import { SampleNote } from "@/components/sample-note";

type Lang = "en" | "es";

const CARD = "rounded-2xl bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgb(28_36_32/0.06),0_4px_16px_rgb(28_36_32/0.06)]";
const LINK = "inline-flex min-h-12 items-center text-lg font-semibold text-money underline underline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
/** How many property types to show before the rest are folded into one line. */
const TYPES_SHOWN = 8;

function Section({ id, title, sub, children }: { id: string; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-5">
      <div className="max-w-2xl space-y-2">
        <h2 id={id} className="font-heading text-3xl leading-tight sm:text-4xl">{title}</h2>
        {sub ? <p className="text-lg text-quiet">{sub}</p> : null}
      </div>
      {children}
    </section>
  );
}

interface BarRow { key: string; label: string; cash: number; detail: string }

function Bars({ rows, total, t, lang, testId }: { rows: BarRow[]; total: number; t: InsightsStrings; lang: Lang; testId: string }) {
  const max = Math.max(0, ...rows.map((r) => r.cash));
  return (
    <ul className="space-y-5" data-testid={testId}>
      {rows.map((r) => (
        <li key={r.key} className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="text-lg font-semibold">{r.label}</span>
            <span className="text-lg">
              <span className="font-heading text-2xl tabular-nums text-money">{formatDollars(r.cash)}</span>
              <span className="text-quiet">, {t.ofTotal(pct(r.cash, total, lang))}</span>
            </span>
          </div>
          <span className="block h-3 overflow-hidden rounded-full bg-field" aria-hidden="true">
            <span className="block h-full rounded-full bg-money" style={{ width: `${max > 0 && r.cash > 0 ? Math.max(1, (r.cash / max) * 100) : 0}%` }} />
          </span>
          <p className="text-base text-quiet">{r.detail}</p>
        </li>
      ))}
    </ul>
  );
}

/** The calendar day (Pacific time) a timestamp from the file falls on, as YYYY-MM-DD. */
function pacificDay(stamp: string): string {
  const d = new Date(stamp);
  if (Number.isNaN(d.getTime())) return stamp;
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

function typeRows(d: Insights, t: InsightsStrings, lang: Lang): BarRow[] {
  const sorted = [...d.byPropertyType].sort((a, b) => b.cash - a.cash);
  const shown = sorted.slice(0, TYPES_SHOWN).map((x) => ({
    key: x.code, label: lang === "es" ? x.labelEs : x.label, cash: x.cash,
    detail: `${t.paymentsWord(x.properties)} · ${t.groupsWord(x.groups)}`,
  }));
  const rest = sorted.slice(TYPES_SHOWN);
  if (rest.length === 0) return shown;
  const cents = rest.reduce((s, x) => s + Math.round(x.cash * 100), 0);
  const props = rest.reduce((s, x) => s + x.properties, 0);
  return [...shown, { key: "rest", label: t.restLabel(rest.length), cash: cents / 100, detail: t.paymentsWord(props) }];
}

function TopHolders({ d, t, lang }: { d: Insights; t: InsightsStrings; lang: Lang }) {
  const kindLabel = (k: string) => (k in t.holderKinds ? t.holderKinds[k as keyof typeof t.holderKinds] : t.holderKinds.other);
  return (
    <div className={`${CARD} px-0 sm:px-0`}>
      <table className="w-full text-left text-base sm:text-lg" data-testid="top-holders">
        <caption className="sr-only">{t.topCaption}</caption>
        <thead>
          <tr className="text-quiet">
            <th scope="col" className="px-4 pb-2 font-semibold sm:px-6">{t.colHolder}</th>
            <th scope="col" className="px-2 pb-2 text-right font-semibold">{t.colGroups}</th>
            <th scope="col" className="px-4 pb-2 text-right font-semibold sm:px-6">{t.colCash}</th>
          </tr>
        </thead>
        <tbody>
          {d.topHolders.map((h, i) => (
            <tr key={`${h.name}-${i}`} className="odd:bg-paper">
              <th scope="row" className="px-4 py-3 align-top font-normal sm:px-6">
                <span className="block break-words font-semibold">{h.name}</span>
                <span className="block text-sm text-quiet">{kindLabel(h.kind)}</span>
              </th>
              <td className="px-2 py-3 text-right align-top tabular-nums">{h.groups.toLocaleString(lang === "es" ? "es-US" : "en-US")}</td>
              <td className="px-4 py-3 text-right align-top font-semibold tabular-nums text-money sm:px-6">{formatDollars(h.cash)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SizeList({ d, t }: { d: Insights; t: InsightsStrings }) {
  const rows = SIZE_BUCKETS.map((b) => d.bySize.find((x) => x.bucket === b) ?? { bucket: b, groups: 0, cash: 0 });
  const max = Math.max(0, ...rows.map((r) => r.groups));
  return (
    <ul className="space-y-4" data-testid="size-bars">
      {rows.map((r) => (
        <li key={r.bucket} className="grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-x-4 gap-y-1 sm:grid-cols-[12rem_1fr_auto]">
          <span className="text-lg font-semibold">{t.sizeBuckets[r.bucket]}</span>
          <span className="block h-3 overflow-hidden rounded-full bg-field" aria-hidden="true">
            <span className="block h-full rounded-full bg-money" style={{ width: `${max > 0 && r.groups > 0 ? Math.max(1, (r.groups / max) * 100) : 0}%` }} />
          </span>
          <span className="col-span-2 text-base sm:col-span-1 sm:text-right">
            <span className="font-semibold">{t.groupsWord(r.groups)}</span>
            <span className="text-quiet"> · {formatDollars(r.cash)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function OtherNote({ d, lang }: { d: Insights; lang: Lang }) {
  const note = otherHolderNote(d, lang);
  return note ? <p className="max-w-3xl rounded-xl bg-gray-tint p-4 text-lg text-gray-ink" data-testid="other-note">{note}</p> : null;
}

function Spread({ d, lang }: { d: Insights; lang: Lang }) {
  const s = spreadLines(d, lang);
  if (!s) return null;
  return (
    <ul className="max-w-3xl space-y-2 rounded-2xl bg-green-tint p-5 text-lg text-green-ink" data-testid="spread-lines">
      <li>{s.middle}</li>
      <li>{s.under500}</li>
      {s.biggest ? <li>{s.biggest}</li> : null}
    </ul>
  );
}

export function InsightsView({ data, t = INSIGHTS_EN, lang = "en", showCheckLink = false }: {
  data: Insights | null; t?: InsightsStrings; lang?: Lang; showCheckLink?: boolean;
}) {
  const other: Lang = lang === "es" ? "en" : "es";
  const top = data ? bigSentence(data, lang) : null;
  return (
    <div lang={lang} className="space-y-14 text-[17px] leading-relaxed text-ink xl:text-[19px]">
      <header className="space-y-4">
        <a href={t.switchLink.href} lang={other} hrefLang={other} className={LINK}>{t.switchLink.label}</a>
        <p className="text-lg font-semibold text-money">{t.kicker}</p>
        <h1 className="font-heading text-[34px] leading-tight sm:text-5xl">{t.h1}</h1>
        <SampleNote lang={lang} />
        {!data ? <p className="text-xl" data-testid="insights-missing">{t.missing}</p> : null}
        {top ? (
          <div className="space-y-3 rounded-2xl bg-green-tint p-5 text-green-ink sm:p-7" data-testid="big-sentence">
            <p className="font-heading text-2xl leading-snug sm:text-3xl">{top.lead}</p>
            {top.count ? <p className="text-lg sm:text-xl">{top.count}</p> : null}
          </div>
        ) : null}
        {data ? <p className="text-lg text-quiet">{t.totalsLine(formatDollars(data.totals.cash, { cents: true }), data.totals.groups, data.totals.properties)}</p> : null}
      </header>

      {data ? (
        <>
          <Section id="by-type" title={t.typeTitle} sub={t.typeSub}>
            <Bars rows={typeRows(data, t, lang)} total={data.totals.cash} t={t} lang={lang} testId="type-bars" />
          </Section>

          <Section id="by-holder" title={t.holderTitle} sub={t.holderSub}>
            <Bars
              rows={[...data.byHolderKind].filter((k) => k.cash > 0 || k.properties > 0).sort((a, b) => b.cash - a.cash).map((k) => ({
                key: k.kind, label: t.holderKinds[k.kind], cash: k.cash,
                detail: `${t.paymentsWord(k.properties)} · ${t.groupsWord(k.groups)}`,
              }))}
              total={data.totals.cash} t={t} lang={lang} testId="holder-bars"
            />
            <OtherNote d={data} lang={lang} />
          </Section>

          {data.topHolders.length > 0 ? (
            <Section id="top-holders-title" title={t.topTitle} sub={t.topSub}><TopHolders d={data} t={t} lang={lang} /></Section>
          ) : null}

          <Section id="by-size" title={t.sizeTitle} sub={t.sizeSub}>
            <Spread d={data} lang={lang} />
            <SizeList d={data} t={t} />
          </Section>

          <Section id="tips" title={t.tipsTitle} sub={t.tipsSub}>
            <ol className="grid gap-4 md:grid-cols-2" data-testid="tips">
              {treasurerTips(data, lang).map((tip, i) => (
                <li key={tip.id} className={`${CARD} flex gap-4`}>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-money font-heading text-lg text-white" aria-hidden="true">{i + 1}</span>
                  <span className="space-y-1">
                    <span className="block text-lg">{tip.text}</span>
                    {tip.because ? <span className="block text-base text-quiet">{tip.because}</span> : null}
                  </span>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="finder" title={t.finderTitle}>
            <p className="rounded-2xl bg-amber-tint p-5 text-xl font-semibold text-amber-ink sm:text-2xl" data-testid="finder-line">{finderLine(data, lang)}</p>
            <p className="flex flex-wrap gap-x-6">
              {showCheckLink ? <Link href={t.checkLink.href} className={LINK}>{t.checkLink.label}</Link> : null}
              <Link href={t.claimLink.href} className={LINK}>{t.claimLink.label}</Link>
            </p>
          </Section>

          <Section id="dates" title={t.datesTitle}>
            <div className="space-y-1 text-lg" data-testid="file-dates">
              <p>{t.datesLine(formatDate(data.fileDate, lang), formatDate(data.irsDate, lang))}</p>
              {data.newSince ? (
                <p className="font-semibold" data-testid="new-since">
                  {t.newSince(formatDate(data.newSince.prevFileDate, lang), data.newSince.newProperties, data.newSince.newGroups, formatDollars(data.newSince.newCash, { cents: true }))}
                </p>
              ) : null}
              <p className="text-quiet">{t.countedOn(formatDate(pacificDay(data.generatedAt), lang))}</p>
            </div>
          </Section>
        </>
      ) : null}

      <div className="space-y-3">
        <p className="rounded-2xl bg-rose-tint p-5 text-lg font-semibold text-rose-ink" data-testid="insights-safety">{t.safetyLine}</p>
        <p className="text-lg text-quiet" data-testid="learning-line">{t.learningLine}</p>
      </div>
    </div>
  );
}
