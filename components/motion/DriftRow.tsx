"use client";
// A row of items that slides a little sideways while it passes the screen (wide screens with motion only).
// The shift is a few percent of the row's width, smaller than the page's side padding, so nothing leaves the screen.
import { useEffect, useRef, type ReactNode } from "react";
import { loadGsap, prefersReducedMotion } from "@/components/motion/gsap";

const MAX_SHIFT = 4; // percent of the row's width
const WIDE = "(min-width: 1024px)";

export function DriftRow({ shift = 3, children }: { shift?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia(WIDE).matches) return;
    const { gsap } = loadGsap();
    const amount = Math.min(MAX_SHIFT, Math.abs(shift));
    const tween = gsap.fromTo(el, { xPercent: amount }, {
      xPercent: -amount,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(el, { clearProps: "transform" });
    };
  }, [shift]);

  return <div ref={ref}>{children}</div>;
}
