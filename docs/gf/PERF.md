# Speed and accessibility pass (gf1, Dec 23, 2026)

Lighthouse 13.9.1 on a local production build (`OWED_DATA=live npm run build`, `next start -p 3030`), Playwright's headless Chromium, default simulated throttling. Phone = Lighthouse mobile, laptop = desktop preset. Scores are performance / accessibility / best practices (0–100).

| Page | Phone before (perf/a11y/best) | Phone after | Laptop before | Laptop after |
|---|---|---|---|---|
| / | 89 / 100 / 100 (LCP 1.1s, TBT 457ms, CLS 0.00) | unchanged (not re-run) | 100 / 100 / 100 (LCP 0.3s, TBT 19ms, CLS 0.00) | unchanged (not re-run) |
| /check (example verdict link) | 86 / 100 / 100 (LCP 0.8s, TBT 571ms, CLS 0.00) | unchanged (not re-run) | 100 / 100 / 100 (LCP 0.2s, TBT 0ms, CLS 0.00) | unchanged (not re-run) |
| /check/packet?org=770039617 | 100 / 100 / 100 (LCP 0.8s, TBT 12ms, CLS 0.00) | unchanged (not re-run) | 100 / 100 / 100 (LCP 0.2s, TBT 0ms, CLS 0.00) | unchanged (not re-run) |
| /insights | 100 / 100 / 100 (LCP 0.8s, TBT 57ms, CLS 0.00) | unchanged (not re-run) | 100 / 100 / 100 (LCP 0.2s, TBT 0ms, CLS 0.00) | unchanged (not re-run) |
| /research | 100 / 100 / 100 (LCP 0.9s, TBT 0ms, CLS 0.00) | unchanged (not re-run) | 100 / 100 / 100 (LCP 0.2s, TBT 0ms, CLS 0.00) | unchanged (not re-run) |
| /extension | 98 / 100 / 100 (LCP 2.4s, TBT 0ms, CLS 0.00) | 100 / 100 / 100 (LCP 1.9s, TBT 19ms, CLS 0.00) | 100 / 100 / 100 (LCP 0.5s, TBT 0ms, CLS 0.00) | 100 / 100 / 100 (LCP 0.4s, TBT 0ms, CLS 0.00) |
| /es | 100 / 100 / 100 (LCP 1.1s, TBT 0ms, CLS 0.00) | unchanged (not re-run) | 100 / 100 / 100 (LCP 0.3s, TBT 0ms, CLS 0.00) | unchanged (not re-run) |
| /es/extension | not measured before | 100 / 100 / 100 (LCP 0.8s, TBT 0ms, CLS 0.00) | not measured before | 100 / 100 / 100 (LCP 0.4s, TBT 0ms, CLS 0.00) |

("/es" is the Spanish home. /es/extension was only measured after.)

## What I found
- Accessibility was already 100 and best practices 100 on every page I measured, on phone and laptop. Nothing to fix there.
- Layout shift is 0.00 everywhere. No fonts or images to fix on the pages except the one below.
- The one real image problem: the two /extension screenshots were 1100 px wide PNGs (105 KB and 54 KB) shown at about 380 px on a phone. Lighthouse flagged about 68 KB wasted. I made WebP copies (55 KB and 32 KB), pointed the page at them, and made the second one lazy. The PNGs stay in public/extension/ for anyone who linked them.
- Phone "Total Blocking Time" on / (about 460 ms) and /check (about 570 ms) is the only thing under 90. Most of it is the shared Next.js client runtime (one 224 KB chunk that every page loads) on Lighthouse's 4x slowed CPU. I left it alone: the home hero belongs to the redesign job, and /check belongs to gf3 (app/check, components/check). Written for them, not changed here.

## Not changed on purpose
- Home hero layout, /check page code.
- No numbers or copy touched.
