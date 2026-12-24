// The home page bands below the hero. Server components: every number comes in as a prop, added up by code.
import Link from "next/link";
import { BadgeCheck, FileSpreadsheet, GitCompareArrows } from "lucide-react";
import { KindIcon } from "@/components/home/KindIcon";
import type { KindTotal } from "@/lib/ui/home-data";
import type { HomeStrings } from "@/lib/ui/home-strings";
import { formatDollars } from "@/lib/ui/money";
import { STATE_TOTAL_QUOTE } from "@/lib/ui/sourced";
import type { SiteStats } from "@/lib/ui/stats";

const LINK = "font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";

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
          <div key={key} className="flex flex-col-reverse justify-end gap-1" data-testid={`scale-${key}`}>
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
          {h.quoteTranslation ? <p className="text-lg" data-testid="quote-translation">{h.quoteTranslation}</p> : null}
          <figcaption className="text-base text-quiet">
            {h.quoteWho}, <a href={STATE_TOTAL_QUOTE.url} className={LINK}>{h.quoteSource}</a>
          </figcaption>
        </figure>
        <p className="max-w-2xl text-lg">{h.whyBody}</p>
      </div>
    </section>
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
