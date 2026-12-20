// The home hero: the whole first screen is the check (the signature move, docs/DESIGN-DIRECTION.md).
// Round 2 (house style): the total is set huge and counts up, the payee words rise in, the amount line draws itself,
// the red stamp lands, and a 3D check floats beside the search. Every number comes from code.
import type { ReactNode } from "react";
import { CheckSlot } from "@/components/home/check3d/CheckSlot";
import type { CheckFaceText } from "@/components/home/check3d/textures";
import { HeroMotion } from "@/components/motion/HeroMotion";
import type { CheckStrings } from "@/lib/ui/check-strings";

interface HeroCheckProps {
  c: CheckStrings;
  fileDate: string;
  micr: string;
  /** The total, already formatted ("$3,977,248"). */
  amount: string;
  /** The words after the total ("that the State is holding for …"). */
  lead: string;
  /** The search form, written on the payee line. */
  search: ReactNode;
  /** The red stamp (safety line). */
  stamp: ReactNode;
  /** Text printed on the 3D check. */
  face: CheckFaceText;
  note?: ReactNode;
}

export function HeroCheck({ c, fileDate, micr, amount, lead, search, stamp, face, note }: HeroCheckProps) {
  return (
    <div className="hero-check security-paper relative" data-testid="hero-check">
      <HeroMotion className="relative mx-auto max-w-[96rem] px-4 pt-6 pb-10 sm:px-[4vw] sm:pt-10 lg:pt-36 lg:pb-14">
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

        <h1 id="hero-title" data-testid="headline" className="mt-6 sm:mt-10">
          <span className="hero-amount relative block w-fit font-mono font-semibold text-money">
            <span className="tabular-nums" data-hero-count>{amount}</span>
            <span aria-hidden="true" className="amount-rule" />
          </span>{" "}
          <span data-hero-lines className="hero-lead mt-4 block max-w-[22ch] lg:max-w-[19ch] font-bold text-quiet sm:mt-6">{lead}</span>
        </h1>

        <div className="hero-rise relative z-10 mt-10 max-w-2xl space-y-8 lg:mt-14">
          {search}
          {stamp}
        </div>
        {/* Phones: a still picture under the stamp. Wide screens: the 3D check floats in the open right side,
            clear of the search box (it never takes clicks; it follows the pointer from anywhere on the page). */}
        <div
          className="hero-3d pointer-events-none relative mx-auto mt-10 aspect-[1.5] w-full max-w-sm md:max-w-md lg:absolute lg:right-[1vw] lg:top-[min(38%,26rem)] lg:mt-0 lg:w-[47vw] lg:max-w-[52rem]"
          data-testid="hero-3d"
        >
          <CheckSlot text={face} />
        </div>

        <p aria-hidden="true" className="micr mt-10 text-sm text-ink/70 sm:text-base">{micr}</p>
      </HeroMotion>
    </div>
  );
}

/** The torn-off stub under the check: the fine print lives here, off the check face. */
export function CheckStub({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="relative bg-[#F7FAF6] text-ink" data-testid="check-stub">
      <div aria-hidden="true" className="perforation absolute inset-x-0 -top-[7px]" />
      <div className="mx-auto max-w-5xl space-y-6 px-4 pt-12 pb-12 sm:px-9 lg:px-12">
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
        {children}
      </div>
    </div>
  );
}
