// The home hero: the whole first screen is the check (the signature move, docs/DESIGN-DIRECTION.md).
// Round 3: no paper props. The total is set huge and counts up, the words rise in, the amount line (the one check motif)
// draws itself, and the 3D check floats beside the search. Every number comes from code.
import type { ReactNode } from "react";
import { CheckSlot } from "@/components/home/check3d/CheckSlot";
import type { CheckFaceText } from "@/components/home/check3d/textures";
import { HeroMotion } from "@/components/motion/HeroMotion";

interface HeroCheckProps {
  /** The total, already formatted ("$3,977,248"). */
  amount: string;
  /** The words after the total ("that the State is holding for …"). */
  lead: string;
  /** The search form, written on the payee line. */
  search: ReactNode;
  /** The safety line. */
  stamp: ReactNode;
  /** Text printed on the 3D check. */
  face: CheckFaceText;
  note?: ReactNode;
}

export function HeroCheck({ amount, lead, search, stamp, face, note }: HeroCheckProps) {
  return (
    <div className="hero-check relative" data-testid="hero-check">
      <HeroMotion className="relative mx-auto max-w-[96rem] px-4 pt-8 pb-14 sm:px-[4vw] sm:pt-12 lg:pt-40 lg:pb-20">
        <div aria-hidden="true" className="preloader" data-preloader>
          <span className="grid justify-items-center gap-4">
            <span className="font-heading text-4xl font-bold uppercase tracking-[0.12em]">Owed</span>
            <span className="block h-1 w-40 origin-left scale-x-0 rounded-full bg-[#43D18F]" data-preloader-bar />
          </span>
        </div>
        <h1 id="hero-title" data-testid="headline">
          <span className="hero-amount relative block w-fit font-heading font-bold text-money">
            <span className="tabular-nums" data-hero-count>{amount}</span>
            <span aria-hidden="true" className="amount-rule" data-hero-rule />
          </span>{" "}
          <span data-hero-lines className="hero-lead mt-5 block max-w-[20ch] lg:max-w-[17ch] font-semibold text-ink/75 sm:mt-7">{lead}</span>
        </h1>

        <div className="hero-rise relative z-10 mt-10 max-w-2xl space-y-6 lg:mt-14" data-hero-after>
          {search}
          {stamp}
          {note}
        </div>
        {/* Phones: a still picture under the search. Wide screens: the 3D check floats in the open right side,
            clear of the search box (it never takes clicks; it follows the pointer from anywhere on the page). */}
        <div
          className="hero-3d pointer-events-none relative mx-auto mt-12 aspect-[1.5] w-full max-w-sm md:max-w-md lg:absolute lg:right-[-2vw] lg:top-[min(30%,22rem)] lg:mt-0 lg:w-[54vw] lg:max-w-[60rem]"
          data-testid="hero-3d"
          data-hero-3d
        >
          <div className="h-full w-full" data-hero-3d-inner><CheckSlot text={face} /></div>
        </div>
      </HeroMotion>
    </div>
  );
}

/** The fine print under the hero, off the first screen. */
export function CheckStub({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="relative bg-white/55 text-ink" data-testid="check-stub">
      <div className="mx-auto max-w-5xl space-y-6 px-4 pt-14 pb-14 sm:px-9 lg:px-12">
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
        {children}
      </div>
    </div>
  );
}
