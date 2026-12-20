"use client";
// The hero's one orchestrated moment (desktop only; phones get the CSS rise in globals.css). One GSAP timeline:
//   first visit: the preloader name rises and holds until the 3D check has drawn its first frame (max 1.6 s), so
//   the GPU warm-up happens behind it and never freezes the sequence. Then, from the moment it lets go:
//   0.00  the mint line snaps full; 0.15 the green panel wipes up
//   0.30  the total rises out of a blur and counts up to the real number (0.9 s, nearly done before the check shows)
//   0.55  the words rise line by line
//   0.90  the 3D check eases in
//   1.20  the amount line (the one check motif) draws itself
//   1.40  search, safety line and note rise; 1.60 the nav drops in.   Settled by ~2.2 s after the hold.
// Then scroll: the total and words drift up at different speeds (depth) and the check sinks and turns toward the
// next scene. Reduced motion or a late start (the <head> script already showed everything): nothing runs.
import { useEffect, useRef, type ReactNode } from "react";
import { SCENE_READY_EVENT } from "@/components/home/check3d/ready";
import { countUp, EASE, EASE_OUT, loadGsap, prefersReducedMotion, revealLines } from "@/components/motion/gsap";

const DESKTOP = "(min-width: 768px)";
const PRE_INTRO = 0.45; // the preloader name's rise; the hold never ends before this
const PRE_MAX_HOLD = 1.6; // seconds: stop waiting for the 3D check after this
const AFTER_WIPE = 0.3; // the total starts this long after the wipe starts

export function HeroMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    const html = document.documentElement;
    if (!root || prefersReducedMotion() || !window.matchMedia(DESKTOP).matches) return;
    const { gsap } = loadGsap();
    const ctx = gsap.context(() => {
      const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel);
      const amount = q("[data-hero-count]");
      const amountBox = amount?.parentElement ?? null;
      const lines = q("[data-hero-lines]");
      const rule = q("[data-hero-rule]");
      const after = q("[data-hero-after]");
      const object = q("[data-hero-3d]");
      const header = document.querySelector<HTMLElement>("[data-site-header]");
      const pre = q("[data-preloader]");

      let release: (() => void) | null = null;
      if (!html.classList.contains("hero-played")) {
        const withPre = Boolean(pre && getComputedStyle(pre).display !== "none");
        const at = withPre ? AFTER_WIPE : 0;
        const tl = gsap.timeline({ paused: withPre, defaults: { ease: EASE_OUT }, onComplete: () => html.classList.add("hero-played") });
        if (withPre && pre) {
          gsap.from(pre.firstElementChild, { yPercent: 120, autoAlpha: 0, duration: 0.3, ease: EASE_OUT });
          // A mint line fills while it holds, so the wait reads as a beat, not a stall. It snaps full on release.
          const bar = pre.querySelector("[data-preloader-bar]");
          const fill = bar ? gsap.to(bar, { scaleX: 0.85, duration: PRE_MAX_HOLD, ease: "power1.out" }) : null;
          if (bar) tl.to(bar, { scaleX: 1, duration: 0.2, ease: EASE, onStart: () => { fill?.kill(); } }, 0);
          tl.to(pre, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.6, ease: EASE }, 0.15).set(pre, { display: "none" });
          // Let go when the 3D check is drawn (or after the max hold), never before the name has risen.
          const started = performance.now();
          let done = false;
          const go = () => {
            if (done) return;
            done = true;
            const wait = Math.max(0, PRE_INTRO - (performance.now() - started) / 1000);
            gsap.delayedCall(wait, () => tl.play());
          };
          window.addEventListener(SCENE_READY_EVENT, go, { once: true });
          gsap.delayedCall(PRE_MAX_HOLD, go);
          release = () => window.removeEventListener(SCENE_READY_EVENT, go);
        }
        if (amount && amountBox) {
          tl.set(amount, { autoAlpha: 1 }, at)
            .from(amountBox, { yPercent: 28, filter: "blur(14px)", autoAlpha: 0, duration: 0.95, clearProps: "filter" }, at);
          const count = countUp(amount, { duration: 0.9 });
          if (count) tl.add(count, at);
        }
        if (lines) tl.add(() => { revealLines(lines, { stagger: 0.08 }); }, at + 0.25);
        if (object) tl.fromTo(object, { autoAlpha: 0, yPercent: 14, scale: 0.86, rotate: -6 }, { autoAlpha: 1, yPercent: 0, scale: 1, rotate: 0, duration: 1.1 }, at + 0.6);
        if (rule) tl.fromTo(rule, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: EASE }, at + 0.9);
        // The block, not its children: the search inside streams in (Suspense) and must not be touched before it hydrates.
        if (after) tl.fromTo(after, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.6, clearProps: "transform" }, at + 1.1);
        if (header) tl.fromTo(header, { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.6, clearProps: "transform" }, at + 1.3);
      }

      // Scroll depth: the total leaves fastest, the words slower, the check sinks and turns toward the next scene.
      const scrub = { trigger: root, start: "top top", end: "bottom top", scrub: 0.5 };
      // Each scroll tween moves a different element from the load tweens, so the two never fight over a transform.
      const title = q("h1");
      if (title) gsap.to(title, { yPercent: -22, ease: "none", scrollTrigger: scrub });
      if (lines) gsap.to(lines, { yPercent: -14, ease: "none", scrollTrigger: scrub });
      const objectInner = q("[data-hero-3d-inner]");
      if (objectInner) gsap.to(objectInner, { yPercent: 45, xPercent: -12, scale: 0.9, ease: "none", scrollTrigger: scrub });
      return () => release?.();
    }, root);
    return () => ctx.revert();
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}
