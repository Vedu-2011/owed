"use client";
// The hero's one orchestrated moment (desktop only; phones get the CSS rise in globals.css):
// the payee words rise line by line and the total counts up to the real number. All done by ~1.9 s.
// Reduced motion: nothing runs, the server-printed final state stays.
import { useEffect, useRef, type ReactNode } from "react";
import { countUp, loadGsap, prefersReducedMotion, revealLines } from "@/components/motion/gsap";

const DESKTOP = "(min-width: 768px)";

export function HeroMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion() || !window.matchMedia(DESKTOP).matches) return;
    const { gsap } = loadGsap();
    const ctx = gsap.context(() => {
      const amount = root.querySelector<HTMLElement>("[data-hero-count]");
      const lines = root.querySelector<HTMLElement>("[data-hero-lines]");
      if (amount) {
        amount.style.visibility = "visible";
        countUp(amount, { duration: 1.6, delay: 0.1 });
      }
      if (lines) revealLines(lines, { delay: 0.25, stagger: 0.09 });
    }, root);
    return () => ctx.revert();
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}
