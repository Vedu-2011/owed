// Home page front door (Global FinTech round 2): the money-safety band and the "Treasurer: start here" path.
// Server components. The dollar figures are added up by code and passed in as props.
import { ArrowRight } from "lucide-react";
import type { FrontDoorStrings } from "@/lib/ui/front-door-strings";

const LINK = "font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";

/** The red rubber stamp on the hero check: the one safety line everyone must see. */
export function HeroSafetyLine({ f, checkHref }: { f: FrontDoorStrings; checkHref: string }) {
  return (
    <p className="stamp w-fit max-w-sm rounded-sm px-4 py-3 text-lg leading-snug" data-testid="hero-safety">
      <span className="block font-bold uppercase tracking-[0.04em]">{f.heroLine}</span>
      <a href={checkHref} className="inline-flex min-h-11 items-center font-semibold text-stamp underline decoration-2 underline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">{f.heroLink}</a>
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
      <div className="max-w-3xl space-y-3">
        <p className="text-base font-semibold uppercase tracking-wide text-amber-ink">{f.kicker}</p>
        <h2 id="safety-title" className="font-heading text-3xl leading-tight sm:text-5xl">{f.title}</h2>
        <p className="text-lg sm:text-xl" data-testid="safety-body">{f.body(total, groups, fee)}</p>
        <p className="text-base text-quiet">{f.lawNote}</p>
      </div>
      <ul className="grid gap-4 md:grid-cols-3">
        {f.cards.map((c) => (
          <li key={c.href}>
            <a
              href={c.href}
              data-testid={c.testid}
              className="group flex h-full min-h-28 flex-col gap-2 rounded-2xl bg-white p-5 shadow-sm transition-shadow hover:shadow-md focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <span className="flex items-center justify-between gap-3 text-xl font-bold text-money">
                {c.title}
                <ArrowRight aria-hidden className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
              </span>
              <span className="text-base text-ink">{c.body}</span>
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
        <h2 id="start-title" className="font-heading text-3xl leading-tight sm:text-4xl">{f.startTitle}</h2>
        <p className="text-lg text-quiet">{f.startSub}</p>
      </div>
      <ol className="grid gap-4 md:grid-cols-3">
        {f.steps.map((s, i) => (
          <li key={s.href} className="flex flex-col gap-3 rounded-2xl bg-green-tint p-5">
            <span aria-hidden className="flex size-10 items-center justify-center rounded-full bg-money font-heading text-xl text-paper">{i + 1}</span>
            <p className="text-xl font-bold">{s.title}</p>
            <p className="text-base">{s.body}</p>
            <a href={s.href} className={`mt-auto inline-flex min-h-11 items-center text-lg ${LINK}`}>{s.link}</a>
          </li>
        ))}
      </ol>
      <div className="max-w-3xl space-y-1 rounded-xl bg-amber-tint p-4 text-base text-amber-ink">
        <p>{f.realSite}</p>
        <p className="font-semibold">{f.neverAsk}</p>
      </div>
    </section>
  );
}
