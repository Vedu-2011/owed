"use client";
// Big text that fills with ink, top line to bottom line, as it scrolls through the middle of the screen.
// The fill is a background gradient clipped to the text, so the real text color is never a low-contrast gray
// (no-JS, phones under 1024 px and reduced motion simply see solid ink).
import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { loadGsap, prefersReducedMotion } from "@/components/motion/gsap";

const WIDE = "(min-width: 1024px)";

interface ScrubFillProps {
  as?: ElementType;
  id?: string;
  className?: string;
  lang?: string;
  "data-testid"?: string;
  children: ReactNode;
}

export function ScrubFill({ as: Tag = "span", children, ...rest }: ScrubFillProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia(WIDE).matches) return;
    const { gsap } = loadGsap();
    el.classList.add("is-scrub");
    const tween = gsap.fromTo(el, { "--fill": "0%" }, {
      "--fill": "100%", ease: "none",
      scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 45%", scrub: 0.4 },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      el.classList.remove("is-scrub");
      el.style.removeProperty("--fill");
    };
  }, []);

  return <Tag ref={ref} {...rest}>{children}</Tag>;
}
