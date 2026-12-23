"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import type { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { endIntroWait, introAllowed, prefersReducedMotion, setupGsap, splitLines } from "@/lib/motion/gsap";
import { heroIntro, heroParallax } from "@/lib/motion/intro";
import { backgroundWord, hidingNav, howScene, reelScene, scrubStatement, sheetTops, stackedSteps } from "@/lib/motion/scenes";

const PIN_QUERY = "(min-width: 1024px)";
const LIGHT_FOLLOW_SECONDS = 0.9;

/** Home page choreography: Lenis smooth scroll, the load intro, hero parallax, the scrubbed statement, the pinned
 *  "how" scene, the clip reel, the background word and a soft light under the mouse.
 *  Reduced motion: none of it runs, everything shows its final state at once (and there is no Lenis). */
export function HomeMotion() {
  useEffect(() => {
    if (prefersReducedMotion()) { endIntroWait(); return; }
    const gsap = setupGsap();

    const lenis = new Lenis({ autoRaf: false, lerp: 0.11, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const splits: SplitText[] = [];
    const ctx = gsap.context(() => {
      if (introAllowed()) heroIntro(splits);
      else endIntroWait();
      heroParallax();
    });

    // pinned scenes first, in page order, so everything below them measures the extra scroll length
    const mm = gsap.matchMedia();
    mm.add(PIN_QUERY, () => {
      scrubStatement(splits);
      const how = document.querySelector<HTMLElement>("[data-how]");
      const offHow = how ? howScene(how) : undefined;
      const reel = document.querySelector<HTMLElement>("[data-reel]");
      const offReel = reel ? reelScene(reel) : undefined;
      return () => { offHow?.(); offReel?.(); };
    });
    mm.add(`not all and ${PIN_QUERY}`, () => { scrubStatement(splits); stackedSteps(splits); });

    const after = gsap.context(() => {
      backgroundWord();
      sheetTops();
      document.querySelectorAll<HTMLElement>("[data-reveal='lines']").forEach((el) => splits.push(splitLines(el, { scroll: true })));
    });
    const offNav = hidingNav();

    // the soft light under the cursor (mouse only)
    const light = document.querySelector<HTMLElement>(".fx-light");
    let offLight = () => {};
    if (light && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const x = gsap.quickTo(light, "x", { duration: LIGHT_FOLLOW_SECONDS, ease: "power3.out" });
      const y = gsap.quickTo(light, "y", { duration: LIGHT_FOLLOW_SECONDS, ease: "power3.out" });
      const move = (e: PointerEvent) => { light.classList.add("is-on"); x(e.clientX); y(e.clientY); };
      window.addEventListener("pointermove", move, { passive: true });
      offLight = () => window.removeEventListener("pointermove", move);
    }
    ScrollTrigger.refresh();

    return () => {
      offLight();
      offNav();
      after.revert();
      mm.revert();
      ctx.revert();
      splits.forEach((s) => s.revert());
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return <div className="fx-light" aria-hidden="true" />;
}
