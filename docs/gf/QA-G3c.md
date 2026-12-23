# QA gate G3c — redesign, before the Wednesday production deploy

App commit tested: **f47f40e**. The gf tip adds only this file on top of it. Run Dec 23, 2026 on the Mac mini.
It holds the old gf tip (1d84a60) plus my fixes (4ce91f7, f47f40e).

## Verdict: **GO** for f47f40e
Two data checks could not run on the mini (see "Not run"). Deploying is left to the planner.

## Checks on f47f40e (local production build, `OWED_DATA=live`, load average about 46 to 102 on 8 cores)

| Check | Result |
|---|---|
| typecheck, `next build` | PASS |
| vitest | PASS: 1,326 passed, 2 skipped |
| `scripts/gf/total-check.mjs` | PASS: every place agrees on $3,977,248.02 and 487 groups. Its live-site part reads production, not this build |
| `scripts/live-headline-check.mjs` against this build | PASS |
| `scripts/live-crawl.mjs` from `/`, `/es`, `/ok` | PASS: 2,375 pages, 0 broken |
| Playwright `tests/a11y` config (axe, all of `tests/e2e-gf`, judge path) | PASS: 68 |
| Playwright `tests/check` | PASS: 63 |
| Playwright `tests/ui` | PASS: 154, 1 skipped (PTA short form) |

## What the old tip got wrong
On 1d84a60, two judge-path tests failed: on a slow phone, letters typed before the page finished loading were lost (English and Spanish).
Vitest also failed there, but only because DuckDB and the private research notes are missing on the mini.

## Hand check at 390 and 1440, English and Spanish
Done with a script plus my own look at several screenshots, on a build **just before the last edits in 4ce91f7**. Not repeated on f47f40e.

| Looked at | Seen |
|---|---|
| Home hero | $3,977,248, 487 groups, CONFIRMED |
| Somis check | 3D at 1440. Hidden on a phone by design |
| Reduced motion, and WebGL off | The still check shows. No blank |
| Type "somis" | Card with $1,314.20, then the kit prints to PDF with the right State ID and total |
| `/org/770039617` | Card shows |
| `/check` with an offer | Verdict sits above the form |
| All of these | No console errors, no sideways scroll |

## Lighthouse, mobile (on the 4ce91f7 build, load about 40 to 50)

| Page | Performance | Accessibility | Best practices |
|---|---|---|---|
| Home, run 1 | 78 (blocking time 1,020 ms) | 100 | 100 |
| Home, run 2 | 100 (blocking time 60 ms) | 100 | 100 |
| `/check` with an offer, run 1 | 99 | 100 | 100 |
| `/check`, run 2 | no score, Lighthouse error NO_NAVSTART | | |

The home score swings a lot. The mini was busy, so I can't say what a quiet machine or a real phone would get.

## Fixed in this gate
- Early typing: letters and cursor now carry over to the real search box. 0 of 48 slow-phone tries lost text.
- Pinned scroll scenes started in the wrong place after search results made the page taller. They now re-measure.
- If the 3D check loses WebGL after it starts, the still check comes back.
- The action card and group page now say when a claim was already started, and when a record has no dollar amount.
- The phone menu closes after tapping the name or the language link.
- Write-up: the second recall check now says 1,873 pairs, a "money back" overclaim is softer, and GSAP, Lenis, three.js, React Three Fiber and drei are credited. The final pack was out of date and is rebuilt.
- `tests/check/rules.test.ts`: the research-notes check now skips when the notes files are absent. Before, it crashed. It still runs in full where the notes exist.
- New tests: `tests/e2e-gf/qa-g3c.spec.ts` (6) and more cases in `tests/check/action.test.tsx`.

## Reviews (fresh Sonnet reviewers, no Codex, by the temporary rule)
- e5121f6 to 1d84a60: 8 findings, all fixed.
- 1d84a60 to 4ce91f7: nothing serious, 2 small findings, both fixed in f47f40e. Those two small edits passed the full gate but had no second review.

## Not run
- Skipped by vitest because the files are not on the mini: "every URL and quote is in the research notes" (`/check` sources), and "published + withheld Confirmed equals the match job's stats.json to the cent". Run both on the MacBook before the deploy: `OWED_DATA=live npx vitest run tests/check/rules.test.ts tests/publish/live-files.test.ts`.
- Production was not deployed or tested. No real phone was used.

## Left open, all small
- The still check cuts "Simi Valley" short with "…".
- The hero count-up shows in-between numbers for a moment.
- Looping clips have no pause button.
- The split hero text is not re-split when the window is resized.
- The "100 of 100" row does not show its sample or range.
- Gallery card 3 says 1,179 tests. That count is from Dec 19.

## Needs Vedhanth before submitting
- The `[VEDHANTH: your 1–2 sentence why…]` line in the write-up.
- The YouTube link.
