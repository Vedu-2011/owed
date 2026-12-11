"use client";
// The hero dollar number. A visually hidden copy always holds the final value (screen readers and screenshots never
// see a half-counted number). Only a decorative aria-hidden copy counts up, in under a second, unless less motion is asked for.
import { useEffect, useRef } from "react";
import { formatDollars } from "@/lib/ui/money";

const DURATION_MS = 800;

export function CountUp({ dollars }: { dollars: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || dollars <= 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION_MS);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = formatDollars(t >= 1 ? dollars : Math.floor(dollars * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); el.textContent = formatDollars(dollars); };
  }, [dollars]);

  return (
    <>
      <span className="sr-only">{formatDollars(dollars)}</span>
      <span ref={ref} aria-hidden="true" className="tabular-nums">{formatDollars(dollars)}</span>
    </>
  );
}
