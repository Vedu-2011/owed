"use client";
// A number that counts up the first time it scrolls into view. The server prints the real number, so no-JS,
// reduced motion and screen readers always get the final value. Numbers already on screen at load are left alone.
import { useEffect, useRef } from "react";
import { countUp, loadGsap, prefersReducedMotion } from "@/components/motion/gsap";

const COUNT_SECONDS = 1.4;

export function ScrollCount({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || value <= 0 || prefersReducedMotion()) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    const { ScrollTrigger } = loadGsap();
    const final = value.toLocaleString("en-US");
    el.textContent = "0";
    let tween: ReturnType<typeof countUp> = null;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      once: true,
      onEnter: () => { el.textContent = final; tween = countUp(el, { duration: COUNT_SECONDS }); },
    });
    return () => { st.kill(); tween?.kill(); el.textContent = final; };
  }, [value]);

  return <span ref={ref} className={className}>{value.toLocaleString("en-US")}</span>;
}
