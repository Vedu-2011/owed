"use client";
// The site's one motion layer: Lenis smooth scroll, GSAP ScrollTrigger synced to it, and three declarative hooks
// any server component can use with a data attribute:
//   data-reveal="lines"   a big statement whose lines rise in when it scrolls into view
//   data-parallax="0.12"  drifts up to 12% of its height while it passes the screen
//   data-hrow             a row of items that slides sideways while it passes the screen
// With prefers-reduced-motion: none of this runs and everything is shown in its final state at once.
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { loadGsap, prefersReducedMotion, revealLines } from "@/components/motion/gsap";

const MAX_PARALLAX = 0.15;
const HROW_SHIFT = 12; // percent of the row's width

export function MotionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (prefersReducedMotion()) {
      root.classList.remove("js-motion");
      return;
    }
    const { gsap, ScrollTrigger } = loadGsap();
    const instance = new Lenis({ autoRaf: false, anchors: true, lerp: 0.11 });
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    root.classList.add("motion-ready");
    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
    };
  }, []);

  // Re-scan the page after every client navigation.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const { gsap, ScrollTrigger } = loadGsap();
    const ctx = gsap.context(() => {
      document.querySelectorAll<HTMLElement>("[data-reveal='lines']").forEach((el) => {
        ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: () => revealLines(el) });
      });
      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        const amount = Math.min(MAX_PARALLAX, Math.abs(Number(el.dataset.parallax) || 0.1));
        gsap.fromTo(el, { yPercent: amount * 100 }, {
          yPercent: -amount * 100, ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
      document.querySelectorAll<HTMLElement>("[data-hrow]").forEach((el) => {
        gsap.fromTo(el, { xPercent: HROW_SHIFT / 2 }, {
          xPercent: -HROW_SHIFT, ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    });
    const unbindMagnets = bindMagnets(gsap);
    // Fonts change line breaks; measure again once they are in.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => { unbindMagnets(); ctx.revert(); };
  }, [pathname]);

  return <>{children}</>;
}

const MAGNET_PULL = 0.18;

/** Buttons marked data-magnetic lean a few pixels toward a mouse pointer (never on touch). One listener for the page,
 * so buttons that stream in later (Suspense) work too. */
function bindMagnets(gsap: ReturnType<typeof loadGsap>["gsap"]): () => void {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  let current: HTMLElement | null = null;
  const release = () => {
    if (current) gsap.to(current, { x: 0, y: 0, duration: 0.45, ease: "power3.out" });
    current = null;
  };
  const move = (e: PointerEvent) => {
    const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-magnetic]") : null;
    if (el !== current) release();
    if (!el) return;
    current = el;
    const r = el.getBoundingClientRect();
    gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * MAGNET_PULL, y: (e.clientY - r.top - r.height / 2) * MAGNET_PULL, duration: 0.3, ease: "power3.out" });
  };
  document.addEventListener("pointermove", move, { passive: true });
  return () => { document.removeEventListener("pointermove", move); release(); };
}

/**
 * Runs in <head> before paint: hides the elements that will be revealed, only when motion is allowed.
 * If the motion layer has not started after 3 s (script error, slow phone), everything is shown anyway.
 */
export const MOTION_HEAD_SCRIPT = `(function(){try{var d=document.documentElement;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('js-motion');setTimeout(function(){if(!d.classList.contains('motion-ready'))d.classList.remove('js-motion')},3000)}catch(e){}})();`;
