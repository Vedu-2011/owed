# Judge path on production — gf7 job 190 — Wed Dec 23, 2026, 3:24 AM PT

Site: https://owed-ashen.vercel.app (production, as deployed at test time).
Test: `tests/e2e-gf/judge-path.spec.ts` · run with `npx playwright test -c tests/a11y judge-path`
(BASE_URL defaults to production; set `BASE_URL=http://localhost:PORT` to test a local build).

## Result: 8 of 10 tests PASS · 2 FAIL (one real bug, the same in English and Spanish)

The 10 tests: 4 judge-path tests (EN/ES × 390/1440; each one does every row of the first table), 2 early-typing
tests (EN, ES), 1 check that the Try-it box has links, 3 Try-it links. The 2 FAILs are the early-typing tests.

| Check | EN 390 | EN 1440 | ES 390 | ES 1440 |
|---|---|---|---|---|
| Home loads (200, one h1, right `lang`) | PASS | PASS | PASS | PASS |
| Search "somis" shows SOMIS CHRISTIAN COMMUNITY CHURCH, opens `/org/770039617` | PASS | PASS | PASS | PASS |
| Group page shows $1,314 | PASS | PASS | PASS | PASS |
| "Check an offer" link from the group page opens `/check?…org=770039617` with $1,314.20 filled in | PASS | PASS | PASS | PASS |
| 25% fee → verdict "Stop", says 10% | PASS | PASS | PASS | PASS |
| Page shows the 10% cap in dollars ($131.42) and what the church keeps at the cap ($1,182.78) and with this offer ($985.65) | PASS | PASS | PASS | PASS |
| "Print your claim kit" opens `/check/packet?org=770039617` with the total | PASS | PASS | PASS | PASS |
| `/checkup`: answer all 7 questions → to-do list shows | PASS | PASS | PASS | PASS |
| `/insights` loads | PASS | PASS | PASS | PASS |
| `/research` loads | PASS | PASS | PASS | PASS |
| `/extension` download link `/owed-extension.zip` → 200, real zip | PASS | PASS | PASS | PASS |

The dollar amounts are not typed into the test: it reads $1,314.20 from `public-data/live/orgs/770039617.json`
and works out 10% and 25% itself.

"Try it" box in `docs/gf/DEVPOST.md` (the test opens each link's path on the site under test; this run = production):

| Link | Result |
|---|---|
| /check?amount=1314.20&org=770039617&fee=25&upfront=1 | 200, PASS |
| /check/packet?org=770039617 | 200, PASS |
| /insights | 200, PASS |

## What is broken on production

**Typing in the home search before the page finishes loading is thrown away (EN and ES).**
- How to see it: open https://owed-ashen.vercel.app on a phone and type "somis" right away. When the page
  finishes loading, the box is empty and no result shows. Typing again works.
- Test: `search keeps text typed before the page is ready (en)` and `(es)` FAIL on production.
- The test makes the browser 6× slower (like a cheap phone) and types as soon as the first HTML arrives.
  Production loses the text every time. A separate quick script (not in the repo) also saw it at normal speed.
- The current `gf` branch (`next build` + `next start` on my port 3057, 3:30 AM PT) keeps the text, and both
  early-typing tests PASS there (10 of 10). So the fix is already on `gf`; it is not live yet.
- FOR the planner (deploy step): the next production deploy of `gf` should fix it. Rerun this test right after.
- A judge who reads the headline first (waits for the page) does not hit this: the main path passes.

Nothing else on the path is broken.

## Screenshots (production, 36 files)

Saved outside the repo in `~/Hackathons/_data/owed/gf/gf7/judge-path/` (too big to commit 36 PNGs).
Names are `<lang>-<width>-<step>.png`, for each of en-390, en-1440, es-390, es-1440:

01-home · 02-search · 03-group · 04-verdict · 05-packet · 06-checkup · 07-insights · 08-research · 09-extension

## Not checked
- A real phone or Safari (this used Playwright's Chromium at 390 px wide).
- Printing to paper (only that the claim kit page loads).
- Installing the extension in Chrome (only that the zip downloads and starts with the zip header).
