"use client";
// The site's one motion layer: Lenis smooth scroll with GSAP ScrollTrigger synced to it, and magnetic buttons.
// Scroll effects live in their own small client components (HeroMotion, HowPinned, DriftRow), so each one starts
// only after its own part of the page has hydrated. With prefers-reduced-motion none of this runs.
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { loadGsap, prefersReducedMotion } from "@/components/motion/gsap";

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

  // Magnetic buttons, and a fresh measure after every client navigation (fonts change line breaks too).
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const { gsap, ScrollTrigger } = loadGsap();
    const unbindMagnets = bindMagnets(gsap);
    const unbindTilt = bindTilt(gsap);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => { unbindMagnets(); unbindTilt(); };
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

const TILT_DEG = 6;

/** Tiles marked data-tilt lean toward a mouse pointer in 3D (never on touch); they settle flat when it leaves. */
function bindTilt(gsap: ReturnType<typeof loadGsap>["gsap"]): () => void {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  let current: HTMLElement | null = null;
  const release = () => {
    if (current) gsap.to(current, { rotateX: 0, rotateY: 0, duration: 0.5, ease: "power3.out" });
    current = null;
  };
  const move = (e: PointerEvent) => {
    const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-tilt]") : null;
    if (el !== current) release();
    if (!el) return;
    current = el;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(el, { rotateY: x * TILT_DEG * 2, rotateX: -y * TILT_DEG * 2, transformPerspective: 900, duration: 0.35, ease: "power3.out" });
  };
  document.addEventListener("pointermove", move, { passive: true });
  return () => { document.removeEventListener("pointermove", move); release(); };
}

/**
 * Runs in <head> before paint: hides the elements that will be revealed, only when motion is allowed.
 * If the motion layer has not started after 3 s (script error, slow phone), everything is shown anyway, and the home
 * hero is forced to its final state after 3.5 s ("hero-played"). The green preloader wipe runs once per tab session.
 */
export const MOTION_HEAD_SCRIPT = `(function(){try{var d=document.documentElement;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('js-motion');try{if(sessionStorage.getItem('owed-pre'))d.classList.add('pre-seen');else sessionStorage.setItem('owed-pre','1')}catch(e){d.classList.add('pre-seen')}setTimeout(function(){if(!d.classList.contains('motion-ready'))d.classList.remove('js-motion')},3000);setTimeout(function(){d.classList.add('hero-played')},3500)}catch(e){}})();`;
