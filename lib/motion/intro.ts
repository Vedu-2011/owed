"use client";
import { SplitText } from "gsap/SplitText";
import { EASE, countUpDollars, endIntroWait, setupGsap } from "./gsap";

const START = 0.05;
// short enough that a screenshot taken 1 s after load already shows the real total
const HERO_COUNT_SECONDS = 0.6;

/**
 * The first 2.5 s of the home page, as ONE master timeline:
 * the total rises and counts up → its amount line draws → the headline lines rise and un-blur → the Confirmed stamp
 * lands → the check drops in → the search box (the way in) is there by 1.5 s. Everything is still by about 2.3 s.
 * Never animates opacity on text (axe reads mid-states): transform, blur and clip-path only.
 */
export function heroIntro(splits: SplitText[]) {
  const gsap = setupGsap();
  const q = (s: string) => document.querySelector<HTMLElement>(`.fx-hero ${s}`);
  const tl = gsap.timeline({ defaults: { ease: EASE.out }, onComplete: endIntroWait });
  const show = (el: Element | null, at: number) => { if (el) tl.set(el, { visibility: "visible" }, at); };

  const num = q("[data-intro='num']");
  if (num) {
    show(num, START);
    tl.from(num, { yPercent: 38, filter: "blur(18px)", duration: 0.9, ease: EASE.rise, clearProps: "transform,filter" }, START);
    const digits = num.querySelector<HTMLElement>("[data-count]");
    const count = digits ? countUpDollars(digits, { duration: HERO_COUNT_SECONDS }) : null;
    if (count) tl.add(count, START + 0.1);
  }

  const rule = q(".fx-rule");
  if (rule) tl.from(rule, { scaleX: 0, duration: 0.8, ease: EASE.rise, clearProps: "transform" }, START + 0.55);

  const lead = q("[data-intro='lead']");
  if (lead) {
    const split = SplitText.create(lead, { type: "lines", aria: "none" });
    splits.push(split);
    show(lead, START + 0.3);
    tl.from(split.lines, { yPercent: 60, filter: "blur(12px)", duration: 0.85, ease: EASE.rise, stagger: 0.09, clearProps: "transform,filter" }, START + 0.3);
  }

  const stamp = q(".fx-stamp");
  if (stamp) tl.from(stamp, { scale: 1.9, rotate: -14, duration: 0.42, ease: EASE.stamp, clearProps: "transform" }, START + 1.0);

  const check = q("[data-intro='check']");
  if (check) {
    show(check, START + 0.5);
    tl.from(check, { y: -180, rotate: -16, scale: 0.86, duration: 1.1, ease: "back.out(1.4)", clearProps: "transform" }, START + 0.5);
  }

  const way = q("[data-intro='way']");
  if (way) {
    show(way, START + 0.75);
    tl.from(way, { y: 44, duration: 0.75, clearProps: "transform" }, START + 0.75);
  }
  return tl;
}

/** While the hero scrolls away, the total and the headline drift apart and the check falls behind a little. */
export function heroParallax() {
  const gsap = setupGsap();
  const hero = document.querySelector<HTMLElement>(".fx-hero");
  if (!hero) return;
  const scrub = { trigger: hero, start: "top top", end: "bottom top", scrub: 0.4 };
  // fromTo with a fixed start: these tweens are made while the intro still holds the total at yPercent 38, and a plain
  // .to() would record that as its start, so the first scroll pushed the total about 100 px down onto the headline.
  const still = { xPercent: 0, yPercent: 0, rotate: 0 };
  const drift = (sel: string, to: gsap.TweenVars) =>
    gsap.fromTo(sel, still, { ...to, ease: "none", immediateRender: false, scrollTrigger: { ...scrub } });
  drift(".fx-hero .fx-num", { xPercent: -3, yPercent: -18, rotate: 0 });
  drift(".fx-hero .fx-lead", { xPercent: 0, yPercent: -10, rotate: 0 });
  drift(".fx-hero .fx-check", { xPercent: 0, yPercent: 22, rotate: 5 });
}
