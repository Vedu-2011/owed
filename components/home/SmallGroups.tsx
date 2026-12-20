// "Most groups are owed a small amount": groups by amount owed (bars to scale by group count), then a few real
// small groups near the middle amount, each with a link to its proof. Server component; every number comes from data.
import Link from "next/link";
import { KindIcon } from "@/components/home/KindIcon";
import { SectionTitle } from "@/components/home/sections";
import { kindGroupOf, type GroupRow } from "@/lib/ui/home-data";
import type { HomeStrings } from "@/lib/ui/home-strings";
import { formatDollars } from "@/lib/ui/money";
import { bucketSummary, type AmountBucket } from "@/lib/ui/small-groups";


interface SmallGroupsProps {
  buckets: readonly AmountBucket[];
  picks: readonly GroupRow[];
  h: HomeStrings;
  orgBase: string;
}

export function SmallGroups({ buckets, picks, h, orgBase }: SmallGroupsProps) {
  const sum = bucketSummary(buckets);
  if (!sum) return null;
  const maxCount = Math.max(...buckets.map((b) => b.orgCount));
  // Smallest first, so the list reads as "the small ones" from the top.
  const smallestFirst = [...picks].sort((a, b) => a.dollars - b.dollars);

  return (
    <section aria-labelledby="small-title" className="bleed space-y-8 bg-white py-14" data-testid="small-groups">
      <SectionTitle id="small-title" title={sum.below * 2 > sum.of ? h.smallTitle : h.smallTitleEven} sub={h.smallSub(sum.below, sum.of, formatDollars(sum.edge))} />
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-start">
        <figure className="space-y-4">
          <figcaption className="text-lg font-semibold">{h.bucketsCaption}</figcaption>
          <ul className="space-y-4" data-testid="amount-buckets">
            {buckets.map((b) => (
              <li key={b.low} className="space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="text-lg font-semibold">
                    {h.bucketLabel(b.low === 0 ? null : formatDollars(b.low), b.high === null ? null : formatDollars(b.high))}
                  </span>
                  <span className="text-lg">
                    <span className="font-mono text-2xl tabular-nums text-money">{h.kindGroups(b.orgCount)}</span>
                    <span className="text-quiet">, {h.bucketDollars(formatDollars(b.dollars))}</span>
                  </span>
                </div>
                <span className="block h-4 overflow-hidden bg-field" aria-hidden="true">
                  <span className="block h-full bg-money" style={{ width: `${maxCount > 0 && b.orgCount > 0 ? Math.max(1, (b.orgCount / maxCount) * 100) : 0}%` }} />
                </span>
              </li>
            ))}
          </ul>
          {sum.top.orgCount > 0 && sum.top.low > 0 ? (
            <p className="text-base text-quiet" data-testid="big-share">{h.bigShare(sum.top.orgCount, formatDollars(sum.top.low), String(sum.top.percent))}</p>
          ) : null}
        </figure>
        {picks.length > 0 ? (
          <div className="space-y-4">
            <h3 className="text-2xl">{h.smallCardsTitle}</h3>
            <ul className="space-y-1" data-testid="small-picks">
              {smallestFirst.map((g) => (
                <li key={g.ein}>
                  <Link
                    href={`${orgBase}/${g.ein}`}
                    data-tilt
                    className="group grid grid-cols-[8.5rem_1fr] items-baseline gap-x-5 gap-y-1 rounded-xl px-4 py-4 transition-colors hover:bg-green-tint focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
                  >
                    <span className="row-span-2 text-right font-heading text-4xl font-bold tracking-[-0.03em] tabular-nums text-money">{formatDollars(g.dollars)}</span>
                    <span className="text-lg font-semibold leading-snug" lang="en">{g.name}</span>
                    <span className="flex flex-wrap items-center gap-x-2 text-base text-quiet">
                      <KindIcon group={kindGroupOf(g.kind)} />
                      <span>{h.kinds[kindGroupOf(g.kind)]}, <span lang="en">{g.city}</span></span>
                      <span aria-hidden="true" className="ml-auto font-semibold text-money transition-transform group-hover:translate-x-1">{h.seeProof} &rarr;</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
