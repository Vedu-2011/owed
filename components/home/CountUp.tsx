"use client";
// The hero dollar number. The server sends the real value (so it is right with no JavaScript and for screen
// readers); after load it counts up from 0 once, unless the person asked for less motion.
import { useEffect, useRef } from "react";
import { formatDollars } from "@/lib/ui/money";

const DURATION_MS = 1400;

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

  return <span ref={ref} className="tabular-nums">{formatDollars(dollars)}</span>;
}
