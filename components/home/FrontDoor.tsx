// Home page front door (Global FinTech round 2): the money-safety band and the "Treasurer: start here" path.
// Server components. The dollar figures are added up by code and passed in as props.
import { ScrubFill } from "@/components/motion/ScrubFill";
import { ArrowRight } from "lucide-react";
import type { FrontDoorStrings } from "@/lib/ui/front-door-strings";

const LINK = "font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";

/** The one safety line everyone must see, marked by a small red dot. */
export function HeroSafetyLine({ f, checkHref }: { f: FrontDoorStrings; checkHref: string }) {
  return (
    <p className="flex max-w-xl gap-3 text-lg leading-snug text-ink" data-testid="hero-safety">
      <span aria-hidden="true" className="mt-2 size-2.5 shrink-0 rounded-full bg-stamp shadow-[0_0_0_5px_rgb(179_38_30/.14)]" />
      <span><span className="font-semibold">{f.heroLine}</span>{" "}
      <a href={checkHref} className="inline-flex min-h-11 items-center font-semibold text-stamp underline decoration-2 underline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">{f.heroLink}</a></span>
    </p>
  );
}

export interface SafetyBandProps {
  f: FrontDoorStrings;
  total: string;
  groups: string;
  fee: string;
  safety: string;
}

export function SafetyBand({ f, total, groups, fee, safety }: SafetyBandProps) {
  return (
    <section aria-labelledby="safety-title" className="space-y-8" data-testid="safety-band">
      <div className="max-w-5xl space-y-5">
        <p className="text-lg font-semibold text-stamp">{f.kicker}</p>
        <ScrubFill as="h2" id="safety-title" className="text-5xl leading-[0.98] tracking-[-0.03em] sm:text-7xl lg:text-8xl">{f.title}</ScrubFill>
        <p className="text-lg sm:text-xl" data-testid="safety-body">{f.body(total, groups, fee)}</p>
        <p className="text-base text-quiet">{f.lawNote}</p>
      </div>
      <ul className="ledger max-w-4xl">
        {f.cards.map((c) => (
          <li key={c.href}>
            <a
              href={c.href}
              data-testid={c.testid}
              className="group grid min-h-20 gap-1 px-4 py-4 transition-colors hover:bg-green-tint focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-focus sm:grid-cols-[16rem_1fr_auto] sm:items-center sm:gap-6 sm:px-5"
            >
              <span className="text-2xl font-bold text-money">{c.title}</span>
              <span className="text-lg text-ink">{c.body}</span>
              <ArrowRight aria-hidden className="hidden size-6 shrink-0 text-money transition-transform group-hover:translate-x-1 sm:block" />
            </a>
          </li>
        ))}
      </ul>
      <p className="max-w-3xl text-base text-quiet">{safety} {f.learningLine}</p>
    </section>
  );
}

export function StartHere({ f }: { f: FrontDoorStrings }) {
  return (
    <section id="start-here" aria-labelledby="start-title" className="scroll-mt-32 space-y-8" data-testid="start-here">
      <div className="max-w-2xl space-y-2">
        <h2 id="start-title" className="text-4xl leading-tight sm:text-5xl">{f.startTitle}</h2>
        <p className="text-lg text-quiet">{f.startSub}</p>
      </div>
      <ol className="ledger max-w-4xl">
        {f.steps.map((s, i) => (
          <li key={s.href} className="grid gap-x-6 gap-y-1 px-4 py-5 sm:grid-cols-[4rem_1fr_auto] sm:items-baseline sm:px-5">
            <span aria-hidden className="font-mono text-3xl font-medium text-money">{String(i + 1).padStart(2, "0")}</span>
            <span className="space-y-1">
              <span className="block text-2xl font-bold">{s.title}</span>
              <span className="block text-lg">{s.body}</span>
            </span>
            <a href={s.href} className={`inline-flex min-h-11 items-center text-lg ${LINK}`}>{s.link}</a>
          </li>
        ))}
      </ol>
      <div className="stamp w-fit max-w-3xl space-y-1 px-5 py-4 text-lg">
        <p>{f.realSite}</p>
        <p className="font-semibold">{f.neverAsk}</p>
      </div>
    </section>
  );
}
