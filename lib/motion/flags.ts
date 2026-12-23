// Small motion flags with no GSAP in them, so the 3D slot, the clip tiles and the motion loader can read them
// without pulling the animation bundle into the first download.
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
