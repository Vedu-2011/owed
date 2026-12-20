// The home page bands below the hero. Server components: every number comes in as a prop, added up by code.
import { ScrollCount } from "@/components/motion/ScrollCount";
import { ScrubFill } from "@/components/motion/ScrubFill";
import Link from "next/link";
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
      <h2 id={id} className="text-4xl leading-[1.05] sm:text-5xl">{title}</h2>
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
      <dl className="space-y-2 lg:space-y-0">
        {items.filter(([, n]) => n !== null).map(([key, n, label]) => (
          <div key={key} className="flex flex-col-reverse gap-1 lg:flex-row-reverse lg:items-end lg:justify-end lg:gap-8" data-testid={`scale-${key}`}>
            <dt className="text-lg leading-snug text-quiet lg:max-w-[28ch] lg:pb-4 lg:text-2xl">{label}</dt>
            <dd className="font-heading text-6xl font-bold leading-[0.95] tracking-[-0.04em] tabular-nums text-money sm:text-7xl lg:min-w-[4.2ch] lg:text-right lg:text-[8.5rem]"><ScrollCount value={n ?? 0} /></dd>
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
          <blockquote lang="en" className="text-3xl font-semibold leading-tight tracking-[-0.02em] sm:text-5xl lg:text-6xl lg:leading-[1.02]">
            <ScrubFill as="p">&ldquo;{STATE_TOTAL_QUOTE.text}&rdquo;</ScrubFill>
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
              <span className="font-mono text-2xl tabular-nums text-money">{formatDollars(k.dollars)}</span>
              <span className="text-quiet">, {h.kindGroups(k.orgCount)}</span>
            </span>
          </div>
          <span className="block h-4 overflow-hidden bg-white" aria-hidden="true">
            <span className="block h-full bg-money" style={{ width: `${max > 0 && k.dollars > 0 ? Math.max(1, (k.dollars / max) * 100) : 0}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function ClaimBand({ h, safety, lang }: { h: HomeStrings; safety: string; lang: "en" | "es" }) {
  return (
    <section aria-labelledby="claim-title" className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-center">
      <div className="space-y-4">
        <h2 id="claim-title" className="text-4xl leading-tight sm:text-5xl">{h.claimTitle}</h2>
        <p className="max-w-xl text-lg">{h.claimBody}</p>
        <Link
          href={h.claimHref}
          className="inline-flex min-h-14 items-center rounded-md bg-money px-8 text-xl font-bold text-white transition-[background-color,transform] hover:bg-money-dark active:translate-y-px focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {h.claimButton}
        </Link>
      </div>
      <p className="stamp px-5 py-4 text-xl font-bold" data-testid={lang === "es" ? "safety-line-es" : undefined}>
        {safety}
      </p>
    </section>
  );
}
