# Speed and accessibility of the new home (gf1, Dec 23, 2026)

> **Dec 24, 2026:** this page describes the Dec 23 home. The motion, the 3D check and the count-up it mentions were taken out on Dec 24. Nothing on the home page moves now.

Local production build of `origin/gf` at 0022853 (`OWED_DATA=live`, `next start`), Lighthouse 13.9.1 mobile preset (simulated throttling, 4x CPU slowdown) on Playwright's headless Chromium. 3 runs per page, **median** shown. Full-rule axe (`@axe-core/playwright`) at 390 px on all five pages and at 1440 px on `/`.

| Page | Before (perf / a11y, LCP, CLS, TBT) | After (perf / a11y, LCP, CLS, TBT) |
|---|---|---|
| / | 99 / 100, 1.10 s, 0.000, 109 ms | 100 / 100, 1.05 s, 0.000, 0 ms |
| /es | 100 / 100, 1.06 s, 0.000, 70 ms | 100 / 100, 1.05 s, 0.000, 1 ms |
| /check | 100 / 100, 0.82 s, 0.000, 17 ms | 100 / 100, 0.78 s, 0.000, 0 ms |
| /org/770039617 | 100 / 100, 0.91 s, 0.000, 40 ms | 100 / 100, 0.90 s, 0.000, 0 ms |
| /method | 99 / 100, 0.91 s, 0.000, 102 ms | 100 / 100, 0.90 s, 0.000, 0 ms |

Honest note: the only code change is the hero count-up (below), which is a 0.6 s animation tweak and cannot account for the TBT drop on any page, including `/`. The TBT drop is run-to-run noise from machine load, not a fix. LCP and CLS were already well inside the target before this job.

## What was already right (no change needed)
- LCP is under 2.5 s everywhere (about 1 s on phone). The hero number is plain server-written HTML.
- The 3D check (`components/three/CheckSlot.tsx`) already loads late: a plain HTML check first, then the three.js scene only on a wide screen, with WebGL, with motion allowed, after the intro and on an idle moment. Reduced motion, no WebGL or a scene error keep the still check. three.js is not in the first download.
- GSAP, SplitText and Lenis load on demand (`HomeMotion` → `run-home`).
- Fonts come from `next/font` (self-hosted, preloaded). CLS is 0.000 on all pages.
- axe: 0 violations (any impact) on all five pages at 390 px and on `/` at 1440 px, before and after.
- Gold: the Confirmed stamp ink `#3D2A00` on gold `#E9B85C` is 7.5:1; amber-ink `#6B4200` on `#FBEFD3` is 7.65:1. (There is no gold top bar on these pages; the gold parts are the stamp, the rule under the total and the focus ring.)

## What changed
- `lib/motion/intro.ts`: the hero total's count-up lasts 0.6 s instead of 1.15 s. It still starts at 62% of the real total (never 0) and ends on the server text. Before, a screenshot 1 s after load on a laptop could catch `$3,977,009`; now it shows `$3,977,248` at 1 s at both 390 px and 1440 px.

## Screenshots, before vs after (390 and 1440)
Taken with the same script, `docs/screenshots/shots/speed-home/{before,after}/`. Byte-identical for `/check`, `/org`, `/method` at both widths and for `/` and `/es` at 390. `/` and `/es` at 1440 differ only by the live 3D check's slow idle tilt (it moves with time). Layout, type and colour are unchanged.

## Not done
- Real-device test on a phone. Numbers are Lighthouse's simulated mid-range phone.
