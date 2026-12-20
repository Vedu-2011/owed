"use client";
// "How Owed finds it": the three steps, each with a real screenshot of the app doing that step.
// Phones, reduced motion and no-JS get a plain stacked list. On a wide screen with motion the section pins and the
// steps swap in place while you scroll (one ScrollTrigger timeline, scrubbed), with a rail that fills as you go.
// Text is only faded (never visibility:hidden), so screen readers still read all three steps in order.
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { EASE, loadGsap, prefersReducedMotion } from "@/components/motion/gsap";
import type { HomeStrings } from "@/lib/ui/home-strings";

const PIN_QUERY = "(min-width: 1024px)";
const SCROLL_PER_STEP = 90; // % of the viewport height scrolled for each step change
const HOLD = 0.25; // timeline units (one per step change) spent holding before a swap starts
const SWAP = 0.25; // each half of a swap (out, then in)
// Real pixel sizes of the screenshots in public/how, so next/image keeps their shape.
const SHOT_SIZES: Record<string, [number, number]> = {
  "/how/step1-en.png": [1080, 560], "/how/step1-es.png": [1080, 560],
  "/how/step2.png": [1500, 930],
  "/how/step3-en.png": [1680, 840], "/how/step3-es.png": [1680, 840],
};
const DEFAULT_SIZE: [number, number] = [1500, 930];
const LINK = "font-semibold text-white underline decoration-2 underline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";

/** Only plain strings cross into this client component (HomeStrings also holds functions). */
export type HowPinnedStrings = Pick<HomeStrings, "howTitle" | "steps" | "howHref" | "howLink" | "methodHref" | "methodLink">;

export function HowPinned({ h }: { h: HowPinnedStrings }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion() || !window.matchMedia(PIN_QUERY).matches) return;
    const { gsap } = loadGsap();
    const ctx = gsap.context(() => {
      const steps = gsap.utils.toArray<HTMLElement>("[data-how-step]", el);
      const shots = gsap.utils.toArray<HTMLElement>("[data-how-shot]", el);
      if (steps.length < 2) return;
      el.classList.add("is-pinned");
      gsap.set([...steps.slice(1), ...shots.slice(1)], { opacity: 0 });
      gsap.set(steps.slice(1), { yPercent: 18 });
      gsap.set(shots, { transformPerspective: 1400, transformOrigin: "50% 100%" });
      gsap.set(shots.slice(1), { yPercent: 10, scale: 0.94, rotateX: 14 });

      const tl = gsap.timeline({
        defaults: { ease: EASE, duration: 1 },
        scrollTrigger: {
          trigger: el,
          pin: true,
          scrub: 0.6,
          start: "top top",
          end: `+=${(steps.length - 1) * SCROLL_PER_STEP}%`,
        },
      });
      tl.fromTo("[data-how-rail]", { scaleY: 1 / steps.length }, { scaleY: 1, ease: "none", duration: steps.length - 1 }, 0);
      // Each step change: the old step leaves fully, then the new one arrives, with a short hold on either side.
      for (let i = 1; i < steps.length; i++) {
        const out = i - 1 + HOLD;
        const inn = out + SWAP;
        tl.to(steps[i - 1], { opacity: 0, yPercent: -18, duration: SWAP }, out)
          .to(shots[i - 1], { opacity: 0, yPercent: -8, scale: 0.96, rotateX: -10, duration: SWAP }, out)
          .to(steps[i], { opacity: 1, yPercent: 0, duration: SWAP }, inn)
          .to(shots[i], { opacity: 1, yPercent: 0, scale: 1, rotateX: 0, duration: SWAP }, inn);
      }
    }, el);
    return () => {
      ctx.revert();
      el.classList.remove("is-pinned");
    };
  }, []);

  return (
    <div className="full-bleed">{/* the pin wrapper drops negative margins, so the bleed lives one level up */}
    <section ref={root} aria-labelledby="how-title" className="how-pin bg-money-dark text-white" data-testid="how-pinned">
      <div className="how-inner mx-auto flex max-w-[96rem] flex-col gap-10 px-4 py-16 sm:px-[4vw] lg:min-h-svh lg:justify-center lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 id="how-title" className="text-5xl leading-[0.95] sm:text-6xl lg:text-7xl">{h.howTitle}</h2>
          <p className="flex flex-wrap gap-x-6 gap-y-2 text-lg">
            <Link href={h.howHref} className={`inline-flex min-h-12 items-center ${LINK}`}>{h.howLink}</Link>
            <Link href={h.methodHref} className={`inline-flex min-h-12 items-center ${LINK}`}>{h.methodLink}</Link>
          </p>
        </div>
        <div className="how-body grid gap-10 lg:items-center lg:gap-12">
          <div aria-hidden="true" className="how-rail-wrap relative h-full min-h-72 w-2 rounded-full bg-white/15">
            <span data-how-rail className="absolute inset-0 origin-top rounded-full bg-[#43D18F]" />
          </div>
          <ol className="how-stack space-y-14">
            {h.steps.map((s, i) => (
              <li key={s.title} data-how-step className="how-step space-y-4">
                <span aria-hidden="true" className="block font-mono text-7xl font-medium leading-none text-[#43D18F] sm:text-8xl">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-3xl leading-tight sm:text-4xl">{s.title}</h3>
                <p className="max-w-md text-xl text-white/80">{s.body}</p>
                <ShotFrame src={s.shot} alt={s.shotAlt} className="how-shot-inline" />
              </li>
            ))}
          </ol>
          <div aria-hidden="true" className="how-shots">
            {h.steps.map((s) => (
              <ShotFrame key={s.shot + s.title} src={s.shot} alt="" data-how-shot />
            ))}
          </div>
        </div>
      </div>
    </section>
    </div>
  );
}

function ShotFrame({ src, alt, className = "", ...rest }: { src: string; alt: string; className?: string; "data-how-shot"?: boolean }) {
  return (
    <figure
      className={`how-shot overflow-hidden rounded-lg bg-paper p-2 shadow-[0_30px_80px_-20px_rgb(0_0_0/.55),0_0_0_6px_rgb(67_209_143/.14)] ${className}`}
      {...rest}
    >
      <Image src={src} alt={alt} width={(SHOT_SIZES[src] ?? DEFAULT_SIZE)[0]} height={(SHOT_SIZES[src] ?? DEFAULT_SIZE)[1]} sizes="(min-width: 1024px) 52vw, 92vw" className="h-auto w-full rounded-md" />
    </figure>
  );
}
