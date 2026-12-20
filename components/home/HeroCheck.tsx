// The home hero: a real check made from the app's own data (the signature move, docs/DESIGN-DIRECTION.md).
// The amount, payee line and date come from code; the search box sits on the "pay to the order of" line.
import type { ReactNode } from "react";
import type { CheckStrings } from "@/lib/ui/check-strings";

interface HeroCheckProps {
  c: CheckStrings;
  fileDate: string;
  micr: string;
  /** The h1 (amount + payee words). */
  headline: ReactNode;
  /** The search form, written on the payee line. */
  search: ReactNode;
  /** The red stamp (safety line). */
  stamp: ReactNode;
  note?: ReactNode;
}

export function HeroCheck({ c, fileDate, micr, headline, search, stamp, note }: HeroCheckProps) {
  return (
    <div className="check-face security-paper rounded-t-md px-5 pt-5 pb-6 sm:px-9 sm:pt-7 sm:pb-8 lg:px-12" data-testid="hero-check">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <p className="font-mono text-[13px] font-medium uppercase leading-tight tracking-[0.14em] text-money">
          <span className="block">{c.issuer}</span>
          <span className="block text-quiet">{c.fund}</span>
        </p>
        <p className="flex items-baseline gap-2 font-mono text-[13px] uppercase tracking-[0.14em] text-quiet">
          {c.date}
          <span className="text-base font-medium normal-case tracking-normal text-ink shadow-[inset_0_-2px_0_var(--color-ink)]">{fileDate}</span>
        </p>
      </div>
      {note ? <div className="mt-4">{note}</div> : null}
      <div className="mt-5 sm:mt-7">{headline}</div>
      <div className="mt-7 sm:mt-9">{search}</div>
      <div className="mt-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        {stamp}
        <p aria-hidden="true" className="micr text-sm text-ink/70 sm:text-base">{micr}</p>
      </div>
    </div>
  );
}

/** The torn-off stub under the check: the fine print lives here, off the check face. */
export function CheckStub({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="relative bg-[#F7FAF6] text-ink" data-testid="check-stub">
      <div aria-hidden="true" className="perforation absolute inset-x-0 -top-[7px]" />
      <div className="space-y-6 px-5 pt-9 pb-8 sm:px-9 lg:px-12">
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
        {children}
      </div>
    </div>
  );
}
