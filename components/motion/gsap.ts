// One place that loads GSAP and its free plugins (SplitText, ScrollTrigger, CustomEase) and defines the house ease.
// Client only. License note: docs/DESIGN-DIRECTION.md (round 2).
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

let registered = false;

/** The house ease from VEDHANTH-TASTE.md: slow start, slow finish. */
export const EASE = "owed";
/** A gentler ease for things that settle into place (enter only). */
export const EASE_OUT = "owedOut";

export function loadGsap() {
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
    CustomEase.create(EASE, "0.65,0,0.35,1");
    CustomEase.create(EASE_OUT, "0.23,1,0.32,1");
    registered = true;
  }
  return { gsap, ScrollTrigger, SplitText };
}

/** True when the person asked for less motion (or there is no window). */
export function prefersReducedMotion(): boolean {
  return typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Lines rise out of a mask and un-blur, one after another. Returns the timeline (or null when the element is empty).
 * The element is made visible as soon as it is split, so a failure never leaves text hidden.
 */
export function revealLines(el: HTMLElement, opts: { delay?: number; stagger?: number; duration?: number } = {}) {
  const { gsap: g, SplitText: ST } = loadGsap();
  const split = ST.create(el, { type: "lines,words", mask: "lines", linesClass: "split-line",
    // "auto" puts aria-label on the host; axe flags that on a plain span. The words stay real text, so "none" is safe.
    aria: "none" });
  el.style.visibility = "visible";
  if (!split.lines.length) return null;
  return g.from(split.lines, {
    yPercent: 110,
    filter: "blur(6px)",
    duration: opts.duration ?? 0.9,
    stagger: opts.stagger ?? 0.08,
    delay: opts.delay ?? 0,
    ease: EASE_OUT,
    clearProps: "filter",
    onComplete: () => split.revert(),
  });
}

/**
 * Counts a dollar amount up from 0 to its real value. The text always ends on the exact number the server printed,
 * so a paused frame after the tween is the real total.
 */
export function countUp(el: HTMLElement, opts: { duration?: number; delay?: number } = {}) {
  const { gsap: g } = loadGsap();
  // Keep the server-printed text so a second run (React strict mode, remount) never counts to "$0".
  const finalText = el.dataset.final ?? el.textContent ?? "";
  el.dataset.final = finalText;
  const to = Number(finalText.replace(/[^\d]/g, ""));
  if (!Number.isFinite(to) || to <= 0) return null;
  const prefix = finalText.match(/^[^\d]*/)?.[0] ?? "";
  const state = { n: 0 };
  el.textContent = `${prefix}0`;
  return g.to(state, {
    n: to,
    duration: opts.duration ?? 1.6,
    delay: opts.delay ?? 0,
    ease: "expo.out",
    onUpdate: () => { el.textContent = `${prefix}${Math.round(state.n).toLocaleString("en-US")}`; },
    onComplete: () => { el.textContent = finalText; },
    onInterrupt: () => { el.textContent = finalText; },
  });
}
