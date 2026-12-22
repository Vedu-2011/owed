# QA G3 — Dec 22, 2026 (gf2, branch gf-b)

**Verdict: GO** for merging gf-b into gf. Production deploy is the planner's step.

## Gate results (local production build, OWED_DATA=live, port 3031)
| Check | Result |
|---|---|
| `tsc --noEmit` | clean |
| vitest (full) | 94 files passed; 1226 passed, 1 skipped (1227) |
| `next build` | pass |
| tests/a11y + tests/e2e-gf (prod build) | 52 passed, 0 failed |
| tests/ui (root playwright config) | 115 passed, 1 skipped, 0 failed |
| live-crawl (/ /es /check /es/check /insights /research /ok /places) | 2,374 pages, 0 broken |

## The 7 red tests, and the cause of each
1. **og:image twice on / and /es (and /org, /es/org): fixed.** No `metadataBase` was set, so the server copy pointed at `localhost:3000` and the browser copy at the real host. Next could not merge them. `app/layout.tsx` now sets `metadataBase` to https://owed-ashen.vercel.app. The browser DOM has exactly one og:image now.
2. **Packet printed 2–4 sheets: the test was stale, not the data.** The claim kit (Dec 19) has a checklist, steps and a board note on its own page. Measured: 1 property = 2 sheets, 11 = 3 (EN and ES), 37 = 4. Tests assert those exact counts and that the board note starts a new page.
3. **3 sideways scrolls at 375: real bug, fixed.** Between 1024 and 1279 px the English nav row was 15 px wider than its column, so "Español" stuck out on every page. English now wraps like Spanish below 1280 px. No overflow at 600, 800, 1024 or 1280.

No test was skipped or weakened.

## Mock-judges-4
- **#3 one count everywhere.** 487 groups and 782 properties appear on home, /method, /research, /es, README and Devpost. /method and /research explain the near-numbers (806 found − 24 held back = 782; 493 groups with a Confirmed record vs 487 owed cash; 56 Likely found vs 53 published; 287,207 vs 287,063 rows). Nothing to change.
- **#4 which sample backs which claim.** New table on /method (EN + ES): the two random draws (147 of 150 on Dec 10, 100 of 100 on Dec 17), the street check (119 of 120, a different group of pairs), the first test before the fix (11 right, 2 wrong, history) and the recall check (about 17%). README line says 287 = 147 + 100 + the controls, and that the street check is not added in.

## Not run / notes
- The Dec 20 deploy used the real URL; the local build now also shows it in og:image, which is expected.
- Not deployed to Vercel by me.
