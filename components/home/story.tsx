// "How Owed finds it" on the home page: three plain steps on the green band. Server component, nothing moves.
import Link from "next/link";
import type { StoryStrings } from "@/components/home/story-strings";
import type { HomeStrings } from "@/lib/ui/home-strings";

const LINK_ON_GREEN = "inline-flex min-h-12 items-center text-lg font-semibold text-paper underline underline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-paper";

export function HowScene({ h, s }: { h: HomeStrings; s: StoryStrings }) {
  return (
    <section aria-labelledby="how-title" className="fx-how bleed">
      <h2 id="how-title" className="fx-h2">{h.howTitle}</h2>
      <span className="fx-how-line" aria-hidden="true" />
      <ol className="fx-steps">
        {h.steps.map((step, i) => (
          <li key={step.title}>
            <p className="fx-step-n">{s.stepOf(i + 1, h.steps.length)}</p>
            <h3 className="fx-step-h">{step.title}</h3>
            <p className="fx-step-p">{step.body}</p>
          </li>
        ))}
      </ol>
      <p className="flex flex-wrap gap-x-6 gap-y-1">
        <Link href={h.howHref} className={LINK_ON_GREEN}>{h.howLink}</Link>
        <Link href={h.methodHref} className={LINK_ON_GREEN}>{h.methodLink}</Link>
      </p>
    </section>
  );
}
