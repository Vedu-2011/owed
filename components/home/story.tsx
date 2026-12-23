// The scroll story under the home headline: the pinned "how" scene, the row of app recordings and the closing screen.
// Server components; the motion is added by components/motion/HomeMotion.tsx and is never needed to read the page.
import Link from "next/link";
import type { ReactNode } from "react";
import { ClipTile } from "@/components/motion/ClipTile";
import type { HomeStrings } from "@/lib/ui/home-strings";
import type { StoryStrings } from "@/components/home/story-strings";

const LINK_ON_GREEN = "inline-flex min-h-12 items-center text-lg font-semibold text-paper underline underline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-paper";
const PANEL = { width: 800, height: 600 } as const;
const TILE = { width: 720, height: 900 } as const;
/** One recording of the real app per step, in step order (scripts/record-clips.mjs). */
const HOW_CLIPS = ["read", "proof", "claim"] as const;

/** (b) How Owed finds it: three steps, each with a recording of the real page. Pins on wide screens. */
export function HowScene({ h, s }: { h: HomeStrings; s: StoryStrings }) {
  return (
    // The full-width wrapper is the pin's parent, so the pinned scene keeps the whole screen width.
    <div className="fx-pin-wrap">
    <section aria-labelledby="how-title" data-how className="fx-how">
      <div className="fx-how-in">
        <div className="fx-how-copy">
          <h2 id="how-title" className="fx-h2 text-paper">{h.howTitle}</h2>
          <span className="fx-how-line" aria-hidden="true" />
          <ol className="fx-steps">
            {h.steps.map((step, i) => (
              <li key={step.title} data-step className="fx-step">
                <div className="fx-step-text">
                  <p className="fx-step-n">{s.stepOf(i + 1, h.steps.length)}</p>
                  <h3 className="fx-step-h">{step.title}</h3>
                  <p className="fx-step-p">{step.body}</p>
                </div>
                <div className="fx-step-panel" data-panel>
                  <ClipTile name={HOW_CLIPS[i] ?? HOW_CLIPS[0]} {...PANEL} />
                </div>
              </li>
            ))}
          </ol>
          <p className="flex flex-wrap gap-x-6 gap-y-1">
            <Link href={h.howHref} className={LINK_ON_GREEN}>{h.howLink}</Link>
            <Link href={h.methodHref} className={LINK_ON_GREEN}>{h.methodLink}</Link>
          </p>
        </div>
      </div>
    </section>
    </div>
  );
}

export interface ReelTile { clip: string; label: string; href: string }

/** (c) A row of recordings of the real pages. Slides sideways on wide screens, swipes on phones. */
export function ClipReel({ s, tiles }: { s: StoryStrings; tiles: readonly ReelTile[] }) {
  return (
    <div className="fx-pin-wrap">
    <section aria-labelledby="reel-title" data-reel className="fx-reel">
      <div className="fx-reel-head">
        <h2 id="reel-title" className="fx-h2" data-reveal="lines">{s.reelTitle}</h2>
        <p className="text-lg text-quiet">{s.reelSub}</p>
      </div>
      <div className="fx-reel-view" data-reel-view>
        <ul className="fx-reel-track" data-reel-track>
          {tiles.map((t) => (
            <li key={t.clip} className="fx-card">
              <Link href={t.href} prefetch={false} className="fx-card-link" aria-label={s.reelOpen(t.label)}>
                <ClipTile name={t.clip} {...TILE} />
                <span className="fx-card-label">{t.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
    </div>
  );
}

/** (d) The closing screen: the claim call to action over one giant pale word. */
export function Closing({ children }: { children: ReactNode }) {
  return (
    <div className="fx-close bleed">
      <span className="fx-bgword" data-bgword aria-hidden="true">Owed</span>
      <div className="fx-close-in">{children}</div>
    </div>
  );
}
