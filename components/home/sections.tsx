// The home page bands below the hero. Server components: every number comes in as a prop, added up by code.
import Link from "next/link";
import { BadgeCheck, FileSpreadsheet, GitCompareArrows } from "lucide-react";
import { KindIcon } from "@/components/home/KindIcon";
import { kindGroupOf, type CountyTotal, type GroupRow, type KindTotal } from "@/lib/ui/home-data";
import type { HomeStrings } from "@/lib/ui/home-strings";
import { formatDollars } from "@/lib/ui/money";
import { STATE_TOTAL_QUOTE } from "@/lib/ui/sourced";
import type { SiteStats } from "@/lib/ui/stats";

const LINK = "font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
const SOFT = "shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)]";

export function SectionTitle({ id, title, sub }: { id: string; title: string; sub?: string }) {
  return (
    <div className="max-w-2xl space-y-2">
      <h2 id={id} className="font-heading text-3xl leading-tight sm:text-4xl">{title}</h2>
      {sub ? <p className="text-lg text-quiet">{sub}</p> : null}
    </div>
  );
}

/** What Owed read: four counts from the stats file. Hidden when there is no stats file. */
export function ScaleStrip({ stats, h, sco, irs }: { stats: SiteStats; h: HomeStrings; sco: string; irs: string }) {
  const items: [string, number | null, string][] = [
    ["properties", stats.propertiesScanned, h.scale.properties],
    ["nonprofits", stats.nonprofitsChecked, h.scale.nonprofits],
    ["pairs", stats.pairsCompared, h.scale.pairs],
    ["people", stats.peoplePublished, h.scale.people],
  ];
  return (
    <section aria-labelledby="scale-title" className="space-y-6" data-testid="scale-strip">
      <SectionTitle id="scale-title" title={h.scaleTitle} />
      <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
        {items.filter(([, n]) => n !== null).map(([key, n, label]) => (
          <div key={key} className="flex flex-col-reverse gap-1" data-testid={`scale-${key}`}>
            <dt className="text-base leading-snug text-quiet">{label}</dt>
            <dd className="font-heading text-3xl tabular-nums sm:text-5xl">{(n ?? 0).toLocaleString("en-US")}</dd>
          </div>
        ))}
      </dl>
      <p className="max-w-2xl text-base text-quiet">{h.scaleNote(sco, irs)} {h.peopleNote}</p>
    </section>
  );
}

export function WhyItMatters({ h }: { h: HomeStrings }) {
  return (
    <section aria-labelledby="why-title" className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-start">
      <SectionTitle id="why-title" title={h.whyTitle} />
      <div className="space-y-5">
        <figure className="space-y-3">
          <blockquote lang="en" className="font-heading text-2xl leading-snug sm:text-3xl">
            <p>&ldquo;{STATE_TOTAL_QUOTE.text}&rdquo;</p>
          </blockquote>
          <figcaption className="text-base text-quiet">
            {h.quoteWho}, <a href={STATE_TOTAL_QUOTE.url} className={LINK}>{h.quoteSource}</a>
          </figcaption>
        </figure>
        <p className="max-w-2xl text-lg">{h.whyBody}</p>
      </div>
    </section>
  );
}

/** Top 10 by Confirmed $. Bars are to scale against the biggest one. */
export function TopGroups({ rows, h, orgBase }: { rows: readonly GroupRow[]; h: HomeStrings; orgBase: string }) {
  const max = rows[0]?.dollars ?? 0;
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
              </span>
              <span className="block h-2 overflow-hidden rounded-full bg-field" aria-hidden="true">
                <span className="block h-full rounded-full bg-money" style={{ width: `${max > 0 ? Math.max(1, (g.dollars / max) * 100) : 0}%` }} />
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

export function TopCounties({ counties, hrefs, h }: { counties: readonly CountyTotal[]; hrefs: ReadonlySet<string>; h: HomeStrings }) {
  return (
    <ol className="space-y-1" data-testid="top-counties">
      {counties.map((c) => {
        const inner = (
          <>
            <span className="min-w-0">
              <span className="block font-semibold">{c.name}</span>
              <span className="block text-base text-quiet">{h.mapGroups(c.orgCount)}</span>
            </span>
            <span className="font-heading text-xl tabular-nums text-money">{formatDollars(c.dollars)}</span>
          </>
        );
        const cls = "flex min-h-12 items-center justify-between gap-4 rounded-xl px-3 py-2 text-lg";
        return (
          <li key={c.slug}>
            {hrefs.has(c.slug) ? (
              <Link href={`/place/${c.slug}`} className={`${cls} hover:bg-white focus-visible:outline-3 focus-visible:outline-focus`}>{inner}</Link>
            ) : <div className={cls}>{inner}</div>}
          </li>
        );
      })}
    </ol>
  );
}

export function KindBars({ kinds, h }: { kinds: readonly KindTotal[]; h: HomeStrings }) {
  const max = Math.max(0, ...kinds.map((k) => k.dollars));
  return (
    <ul className="space-y-5" data-testid="kind-bars">
      {kinds.map((k) => (
        <li key={k.group} className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="flex items-center gap-2 text-lg font-semibold"><KindIcon group={k.group} />{h.kinds[k.group]}</span>
            <span className="text-lg">
              <span className="font-heading text-2xl tabular-nums text-money">{formatDollars(k.dollars)}</span>
              <span className="text-quiet">, {h.kindGroups(k.orgCount)}</span>
            </span>
          </div>
          <span className="block h-3 overflow-hidden rounded-full bg-white" aria-hidden="true">
            <span className="block h-full rounded-full bg-money" style={{ width: `${max > 0 && k.dollars > 0 ? Math.max(1, (k.dollars / max) * 100) : 0}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

const STEP_ICONS = [FileSpreadsheet, GitCompareArrows, BadgeCheck];

export function HowSteps({ h }: { h: HomeStrings }) {
  return (
    <section aria-labelledby="how-title" className="space-y-8">
      <SectionTitle id="how-title" title={h.howTitle} />
      <ol className="grid gap-6 md:grid-cols-3">
        {h.steps.map((s, i) => {
          const Icon = STEP_ICONS[i] ?? BadgeCheck;
          return (
            <li key={s.title} className="space-y-3">
              <span className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-full bg-money font-heading text-xl text-white">{i + 1}</span>
                <Icon aria-hidden="true" className="size-7 text-money" strokeWidth={1.5} />
              </span>
              <h3 className="text-xl font-semibold">{s.title}</h3>
              <p className="text-lg text-quiet">{s.body}</p>
            </li>
          );
        })}
      </ol>
      <p className="flex flex-wrap gap-x-6 gap-y-2 text-lg">
        <Link href={h.howHref} className={`inline-flex min-h-12 items-center ${LINK}`}>{h.howLink}</Link>
        <Link href={h.methodHref} className={`inline-flex min-h-12 items-center ${LINK}`}>{h.methodLink}</Link>
      </p>
    </section>
  );
}

export function ClaimBand({ h, safety, lang }: { h: HomeStrings; safety: string; lang: "en" | "es" }) {
  return (
    <section aria-labelledby="claim-title" className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-center">
      <div className="space-y-4">
        <h2 id="claim-title" className="font-heading text-3xl leading-tight sm:text-4xl">{h.claimTitle}</h2>
        <p className="max-w-xl text-lg">{h.claimBody}</p>
        <Link
          href={h.claimHref}
          className="inline-flex min-h-14 items-center rounded-xl bg-money px-7 text-lg font-semibold text-white hover:bg-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {h.claimButton}
        </Link>
      </div>
      <p className="rounded-2xl bg-rose-tint p-5 text-lg font-semibold text-rose-ink" data-testid={lang === "es" ? "safety-line-es" : undefined}>
        {safety}
      </p>
    </section>
  );
}
