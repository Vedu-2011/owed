"use client";
// The one place GSAP is set up (MOTION-SYSTEM.md). GSAP's standard license is free and includes SplitText, ScrollTrigger and CustomEase.
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

let ready = false;

/** Easing names used on the home page. "rise" = headline lines, "out" = UI entrances, "stamp" = the Confirmed stamp. */
export const EASE = { rise: "owed-rise", out: "owed-out", stamp: "owed-stamp" } as const;

export function setupGsap() {
  if (ready || typeof window === "undefined") return gsap;
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
  CustomEase.create(EASE.rise, "0.65,0,0.35,1");
  CustomEase.create(EASE.out, "0.23,1,0.32,1");
  // a rubber stamp: fast in, a tiny overshoot as the ink hits the paper, then settle
  CustomEase.create(EASE.stamp, "M0,0 C0.2,0 0.3,1.18 0.55,1.08 0.75,1 0.85,1 1,1");
  ready = true;
  return gsap;
}

/** True when the person asked for less motion. Everything shows its final state at once. */
export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** The load intro only runs when the inline head script marked the page "mw" (wide screen + motion OK) and its safety
 *  timer has not fired yet. Otherwise the hero already shows its final state. */
export function introAllowed() {
  return typeof document !== "undefined" && document.documentElement.classList.contains("mw") && !prefersReducedMotion();
}

/** Fired once the hero intro is over (or skipped), so the 3D check can start loading without janking it. */
export const INTRO_DONE_EVENT = "owed:intro-done";
const INTRO_DONE_FLAG = "introDone";

export function endIntroWait() {
  document.documentElement.classList.remove("mw");
  document.documentElement.dataset[INTRO_DONE_FLAG] = "1";
  window.dispatchEvent(new Event(INTRO_DONE_EVENT));
}

export function introIsDone() {
  return document.documentElement.dataset[INTRO_DONE_FLAG] === "1";
}

/** Lines rise and un-blur as they scroll in. Never touches opacity (axe reads mid-states). */
export function splitLines(el: Element, opts: { delay?: number; stagger?: number; duration?: number; scroll?: boolean } = {}) {
  const g = setupGsap();
  return SplitText.create(el, {
    type: "lines",
    autoSplit: true,
    aria: "none", // the split pieces keep their real text, so screen readers read it as before
    onSplit(self) {
      return g.from(self.lines, {
        yPercent: 45,
        filter: "blur(12px)",
        duration: opts.duration ?? 0.95,
        ease: EASE.rise,
        stagger: opts.stagger ?? 0.08,
        delay: opts.delay ?? 0,
        clearProps: "filter,transform",
        scrollTrigger: opts.scroll ? { trigger: el, start: "top 88%", once: true } : undefined,
      });
    },
  });
}

/** Counts a dollar amount up to the value already printed in the HTML. The element's own text is the truth: it is put
 *  back exactly as the server wrote it when the count ends, so the total is never formatted twice. */
export function countUpDollars(el: HTMLElement, opts: { duration?: number } = {}) {
  const g = setupGsap();
  const finalText = el.textContent ?? "";
  const to = Number(finalText.replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(to) || to <= 0) return null;
  const fmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
  const state = { v: to * 0.62 }; // starts well above zero so every frame reads as a real seven-figure sum
  const restore = () => { el.textContent = finalText; };
  return g.to(state, {
    v: to,
    duration: opts.duration ?? 1.1,
    ease: "power3.out",
    onUpdate: () => { el.textContent = `$${fmt.format(Math.round(state.v))}`; },
    onComplete: restore,
    onInterrupt: restore,
  });
}
