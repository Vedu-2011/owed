"use client";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { EASE, setupGsap } from "./gsap";

/** Word fills only change -webkit-text-fill-color. `color` stays full contrast. The dim step still passes 3:1 for
 *  large text (axe reads the fill color): ink at 52% on paper ≈ 3.3:1, paper at 60% on the green scene ≈ 3.9:1. */
const FILL = {
  dark: { dim: "rgb(251 248 242 / 0.6)", lit: "rgb(251 248 242 / 1)" }, // paper words on the green scene
  light: { dim: "rgb(28 36 32 / 0.52)", lit: "rgb(28 36 32 / 1)" }, // ink words on paper
} as const;

const PIN_SCREENS = 2.6; // scroll length of the pinned "how" scene, in screen heights
const STEP_SWAP_SECONDS = 0.4;
const PANEL_SECONDS = 0.8;

function splitWordsFill(el: HTMLElement, splits: SplitText[], dim: string): HTMLElement[] {
  const s = SplitText.create(el, { type: "words", wordsClass: "w", aria: "none" });
  splits.push(s);
  setupGsap().set(s.words, { webkitTextFillColor: dim });
  return s.words as HTMLElement[];
}

/** (a) The statement: its words fill from pale to ink as it crosses the screen, and the marker wipes in behind "a floor". */
export function scrubStatement(splits: SplitText[]): void {
  const gsap = setupGsap();
  document.querySelectorAll<HTMLElement>("[data-scrub-fill]").forEach((el) => {
    const words = splitWordsFill(el, splits, FILL.light.dim);
    const mark = el.querySelector<HTMLElement>(".fx-say-n");
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 86%", end: "bottom 58%", scrub: 0.5 } });
    tl.to(words, { webkitTextFillColor: FILL.light.lit, stagger: 0.08, ease: "none", duration: 0.3 }, 0);
    if (mark) tl.fromTo(mark, { "--mark": 0 }, { "--mark": 1, ease: "none", duration: 0.4 }, ">-0.5");
  });
}

/** Phones and tablets: the three steps stay stacked. Each title fills word by word and its panel rises as it scrolls in. */
export function stackedSteps(splits: SplitText[]): void {
  const gsap = setupGsap();
  document.querySelectorAll<HTMLElement>("[data-how] .fx-step-h").forEach((el) => {
    const words = splitWordsFill(el, splits, FILL.dark.dim);
    gsap.to(words, { webkitTextFillColor: FILL.dark.lit, stagger: 0.1, ease: "none",
      scrollTrigger: { trigger: el, start: "top 88%", end: "top 55%", scrub: 0.5 } });
  });
  document.querySelectorAll<HTMLElement>("[data-how] [data-panel]").forEach((el) => {
    gsap.fromTo(el, { y: 60, scale: 0.94, rotate: 1.5 }, { y: 0, scale: 1, rotate: 0, ease: "none",
      scrollTrigger: { trigger: el, start: "top 96%", end: "top 62%", scrub: 0.5 } });
  });
}

/**
 * (b) Wide screens: the "how" scene pins. One step text shows at a time while the next recording of the real app
 * slides over the last one, and the amount line under the title draws across as you go. Returns a cleanup.
 */
export function howScene(sec: HTMLElement): () => void {
  const gsap = setupGsap();
  sec.classList.add("is-pinned");
  const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", sec);
  const steps = gsap.utils.toArray<HTMLElement>("[data-step]", sec);
  const line = sec.querySelector<HTMLElement>(".fx-how-line");
  let active = -1;
  const setActive = (i: number) => {
    if (i === active) return;
    active = i;
    steps.forEach((s, k) => s.classList.toggle("is-on", k === i));
    const text = steps[i]?.querySelector<HTMLElement>(".fx-step-text");
    if (text) gsap.fromTo(text.children, { yPercent: 46, filter: "blur(6px)" },
      { yPercent: 0, filter: "blur(0px)", duration: STEP_SWAP_SECONDS, ease: EASE.out, stagger: 0.06, overwrite: true, clearProps: "filter,transform" });
  };
  setActive(0);

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: sec, start: "top top", end: `+=${PIN_SCREENS * 100}%`, pin: true, scrub: 0.6,
      onUpdate: (self) => setActive(Math.min(steps.length - 1, Math.floor(self.progress * steps.length * 0.999))),
    },
  });
  if (line) tl.fromTo(line, { scaleX: 0.04 }, { scaleX: 1, duration: panels.length }, 0);
  panels.forEach((panel, i) => {
    if (i === 0) return;
    const at = i - PANEL_SECONDS / 2;
    tl.fromTo(panel, { yPercent: 118, rotate: 6 }, { yPercent: 0, rotate: i % 2 ? -1.5 : 1.5, duration: PANEL_SECONDS, ease: "power3.out" }, at)
      .to(panels[i - 1], { scale: 0.92, yPercent: -5, duration: PANEL_SECONDS, ease: "power2.out" }, at);
  });
  tl.to({}, { duration: 0.01 }, panels.length);

  return () => {
    sec.classList.remove("is-pinned");
    steps.forEach((s) => s.classList.remove("is-on"));
  };
}

/** (c) Wide screens: the row of app clips pins and slides sideways as you scroll. Phones swipe it (CSS scroll snap). */
export function reelScene(sec: HTMLElement): () => void {
  const gsap = setupGsap();
  const view = sec.querySelector<HTMLElement>("[data-reel-view]");
  const track = sec.querySelector<HTMLElement>("[data-reel-track]");
  if (!view || !track) return () => {};
  sec.classList.add("is-pinned");
  const distance = () => Math.max(0, track.scrollWidth - view.clientWidth);
  const cards = gsap.utils.toArray<HTMLElement>(".fx-card", track);
  gsap.from(cards, { y: 120, rotate: 4, duration: 0.9, ease: EASE.out, stagger: 0.07, clearProps: "transform",
    scrollTrigger: { trigger: sec, start: "top 55%", once: true } });
  const slide = gsap.to(track, { x: () => -distance(), ease: "none",
    scrollTrigger: { trigger: sec, start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true } });
  // Tabbing onto a card that is still off to the side scrolls the page to the point where that card is in view.
  const onFocus = (e: FocusEvent) => {
    const st = slide.scrollTrigger;
    const card = (e.target as HTMLElement).closest<HTMLElement>(".fx-card");
    if (!st || !card) return;
    const share = distance() ? Math.min(1, Math.max(0, (card.offsetLeft + card.offsetWidth - view.clientWidth) / distance())) : 0;
    st.scroll(st.start + (st.end - st.start) * share);
  };
  track.addEventListener("focusin", onFocus);
  return () => { track.removeEventListener("focusin", onFocus); sec.classList.remove("is-pinned"); };
}

/** (d) The giant pale word behind the closing screen drifts sideways at its own speed. */
export function backgroundWord(): void {
  const gsap = setupGsap();
  document.querySelectorAll<HTMLElement>("[data-bgword]").forEach((el) => {
    const sec = el.parentElement ?? el;
    gsap.fromTo(el, { xPercent: 6 }, { xPercent: -12, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: 0.6 } });
  });
}

/** A scene marked [data-sheet] rises over the last one like a sheet: its rounded top flattens as it reaches the top. */
export function sheetTops(): void {
  const gsap = setupGsap();
  document.querySelectorAll<HTMLElement>("[data-sheet]").forEach((el) => {
    gsap.fromTo(el, { borderRadius: "56px 56px 0px 0px" },
      { borderRadius: "0px 0px 0px 0px", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 12%", scrub: 0.4 } });
  });
}

const NAV_AWAY_AFTER = 240; // px scrolled before the capsule may slide away

/** The capsule slides away while you scroll down and comes back as soon as you scroll up. Returns a cleanup. */
export function hidingNav(): () => void {
  const root = document.documentElement;
  const away = ScrollTrigger.create({ start: NAV_AWAY_AFTER, end: "max",
    onUpdate: (self) => root.classList.toggle("nav-away", self.direction === 1 && !document.querySelector(".site-cap[data-open]")),
    onLeaveBack: () => root.classList.remove("nav-away") });
  return () => { away.kill(); root.classList.remove("nav-away"); };
}
