"use client";
import { useEffect } from "react";
import { endIntroWait, introAllowed, prefersReducedMotion } from "@/lib/motion/flags";

const IDLE_TIMEOUT_MS = 2000;

/** Home page choreography (lib/motion/run-home.ts), loaded on demand:
 *  - wide screens with the load intro: right away, so the intro can play;
 *  - phones (no intro, the hero is already in its final state): on the first free moment, so it never slows the load.
 *  Reduced motion: none of it loads, everything shows its final state at once (and there is no Lenis). */
export function HomeMotion() {
  useEffect(() => {
    if (prefersReducedMotion()) { endIntroWait(); return; }
    let stop: (() => void) | undefined;
    let cancelled = false;
    let idle = 0;
    const load = () => {
      import("@/lib/motion/run-home")
        .then(({ startHomeMotion }) => { if (!cancelled) stop = startHomeMotion(); })
        // The page already shows its final state; if the motion bundle fails to load, nothing is lost but the motion.
        .catch(() => endIntroWait());
    };
    if (introAllowed() || !("requestIdleCallback" in window)) load();
    else idle = window.requestIdleCallback(load, { timeout: IDLE_TIMEOUT_MS });
    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(idle);
      stop?.();
    };
  }, []);
  return <div className="fx-light" aria-hidden="true" />;
}
