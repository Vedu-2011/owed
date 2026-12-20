"use client";
// The hero's one orchestrated moment (desktop only; phones get the CSS rise in globals.css). One GSAP timeline:
//   0.00  preloader name rises, then the green panel wipes up (first visit only)
//   0.45  the total rises out of a blur and counts up to the real number
//   0.70  the words rise line by line
//   0.80  the 3D check eases in
//   1.35  the amount line (the one check motif) draws itself
//   1.55  search, safety line and note rise; 1.75 the nav drops in.   Settled by ~2.3 s.
// Then scroll: the total and words drift up at different speeds (depth) and the check sinks and turns toward the
// next scene. Reduced motion or a late start (the <head> script already showed everything): nothing runs.
import { useEffect, useRef, type ReactNode } from "react";
import { countUp, EASE, EASE_OUT, loadGsap, prefersReducedMotion, revealLines } from "@/components/motion/gsap";

const DESKTOP = "(min-width: 768px)";
const PRELOAD = 0.45; // seconds the preloader takes before the total starts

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

      if (!html.classList.contains("hero-played")) {
        const withPre = Boolean(pre && getComputedStyle(pre).display !== "none");
        const at = withPre ? PRELOAD : 0;
        const tl = gsap.timeline({ defaults: { ease: EASE_OUT }, onComplete: () => html.classList.add("hero-played") });
        if (withPre && pre) {
          tl.from(pre.firstElementChild, { yPercent: 120, autoAlpha: 0, duration: 0.3 }, 0)
            .to(pre, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.6, ease: EASE }, 0.3)
            .set(pre, { display: "none" });
        }
        if (amount && amountBox) {
          tl.set(amount, { autoAlpha: 1 }, at)
            .from(amountBox, { yPercent: 28, filter: "blur(14px)", autoAlpha: 0, duration: 0.95, clearProps: "filter" }, at);
          const count = countUp(amount, { duration: 1.5 });
          if (count) tl.add(count, at);
        }
        if (lines) tl.add(() => { revealLines(lines, { stagger: 0.08 }); }, at + 0.25);
        if (object) tl.fromTo(object, { autoAlpha: 0, yPercent: 14, scale: 0.86, rotate: -6 }, { autoAlpha: 1, yPercent: 0, scale: 1, rotate: 0, duration: 1.1 }, at + 0.35);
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
    }, root);
    return () => ctx.revert();
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}
