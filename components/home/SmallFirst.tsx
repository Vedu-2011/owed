// "Small groups like these": the first groups a visitor sees on the home are small ones (Confirmed cash under a
// line), so the page does not read as "only big charities". Each card links to its proof and to its "Tell this
// group" kit. Server component; every number comes from the published files.
import Link from "next/link";
import { KindIcon } from "@/components/home/KindIcon";
import { DriftRow } from "@/components/motion/DriftRow";
import { SectionTitle } from "@/components/home/sections";
import { kindGroupOf, type GroupRow } from "@/lib/ui/home-data";
import type { HomeStrings } from "@/lib/ui/home-strings";
import { formatDollars } from "@/lib/ui/money";

const LINK = "inline-flex min-h-12 items-center text-lg font-semibold text-money underline underline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";

interface SmallFirstProps { picks: readonly GroupRow[]; under: number; h: HomeStrings; orgBase: string }

export function SmallFirst({ picks, under, h, orgBase }: SmallFirstProps) {
  if (picks.length === 0) return null;
  return (
    <section id="small-first" aria-labelledby="small-first-title" className="bleed scroll-mt-32 space-y-8 overflow-x-clip bg-paper py-14" data-testid="small-first">
      <SectionTitle id="small-first-title" title={h.smallFirstTitle} sub={h.smallFirstSub(formatDollars(under))} />
      <DriftRow>
      <ul className="ledger max-w-4xl lg:grid lg:max-w-none lg:grid-cols-3 lg:gap-4" data-testid="small-first-picks">
        {picks.map((g) => (
          <li key={g.ein} className="grid gap-x-6 gap-y-1 px-4 py-5 sm:grid-cols-[10rem_1fr] sm:px-5 lg:grid-cols-1 lg:content-start lg:gap-y-2 lg:rounded-lg lg:p-7" data-tilt data-testid="small-first-card" data-dollars={g.dollars}>
            <span className="font-heading text-3xl font-bold tracking-[-0.03em] tabular-nums text-money sm:row-span-3 lg:row-span-1 lg:pb-2 lg:text-5xl">{formatDollars(g.dollars)}</span>
            <span className="text-xl font-semibold leading-snug" lang="en">{g.name}</span>
            <span className="flex flex-wrap items-center gap-x-2 text-base text-quiet">
              <KindIcon group={kindGroupOf(g.kind)} />
              <span>{h.kinds[kindGroupOf(g.kind)]}, <span lang="en">{g.city}</span></span>
            </span>
            <span className="flex flex-wrap gap-x-5">
              <Link href={`${orgBase}/${g.ein}`} aria-label={h.seeProofFor(g.name)} className={LINK}>{h.seeProof}</Link>
              <Link href={`${orgBase}/${g.ein}#tell`} aria-label={h.tellThemFor(g.name)} className={LINK} data-testid="small-first-tell">{h.tellThem}</Link>
            </span>
          </li>
        ))}
      </ul>
      </DriftRow>
    </section>
  );
}
