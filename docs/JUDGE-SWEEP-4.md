# JUDGE SWEEP 4 — "What gets +3 points?" (Dec 11, 2026, job HH)

Four fresh Sonnet judges (not real judges; a guide only). Each got the criteria wording (planner notes (private)), the live production build
(`OWED_DATA=live`, :3005, Playwright at 375 and 1440) and docs/SCRIPT.md v4 as "the video". Personas: senior distributed-systems
engineer, senior engineer at a big social network, forward-deployed AI engineer, high-school CS student.
Round 3 averaged 74.7 (75/72/77); this round is a different mix of judges, so the averages are not a clean before/after.

## Scores

| Criterion | Dist. sys. | Social net. | FDE (AI) | HS student | Avg |
|---|---|---|---|---|---|
| Impact /30 | 21 | 21 | 22 | 22 | 21.5 |
| Creativity /20 | 12 | 13 | 14 | 14 | 13.3 |
| CS /15 | 11 | 11 | 12 | 13 | 11.8 |
| Working result /15 | 11 | 11 | 12 | 12 | 11.5 |
| Accessibility /10 | 8 | 8 | 7 | 8 | 7.8 |
| Presentation /10 | 6 | 7 | 8 | 8 | 7.3 |
| **Total /100** | **69** | **71** | **75** | **77** | **73.0** |

Checked by the judges: all pages 200, no sideways scroll at 375, no console errors, numbers on the pages match SCRIPT v4
($3,234,208 · 374 groups · $1,311 median · 47.7% one group). Home renders with JavaScript off.

## Ranked changes by expected points (duplicates merged; estimates are the judges' own)

| # | Change | Who said it (their +pts) | Avg gain | Where it goes |
|---|---|---|---|---|
| 1 | Show a real outcome: a group (or its treasurer) confirming "that is us", or a claim actually started in ClaimIt; or a one-click "tell this group" (prefilled letter) | all 4 (+5, +5/6, +4, +2) | ~4 | VIDEO + Vedhanth (needs a real person; the app has no private data). Safe fallback: show the State ID traced into ClaimIt's own search on screen |
| 2 | Open on a small group's story, not the hospital; lead with "median group is owed $1,311" or "without it, $1.69M for 373 groups" | dist, FDE, HS, social (+3, +2, +4, +1) | ~2.5 | SCRIPT (open on the small-group page) + home order; the 47.7% line already exists |
| 3 | Trim the TECH numbers (58B, 60M, 359 s, 11 of 13, 147/0/3, 18) to about three said aloud; show the rest on screen | dist, social, HS (+3, +3, +1) | ~2 | SCRIPT |
| 4 | Fix wording that contradicts the script: home / quote text still says "PTAs" though only 5 of 374 are PTAs | social, HS (+1, +1) | ~1 | SITE copy (EN + ES) — small |
| 5 | Spanish end to end: translate the /es quote inline, show a Spanish phone/claim moment in the video | social, HS, FDE, dist (+1 each) | ~1 | SITE + VIDEO |
| 6 | Say the limits out loud (AI-checked, not a person; recall unknown; only Confirmed counted) | dist, FDE (+1/+2, +1) | ~1 | SCRIPT |
| 7 | One real human spot-check of matches (even 30 pairs) next to the 147/150 AI check | social, FDE (+1, +1) | ~1 | Vedhanth |
| 8 | "A few hundred dollars" wording vs groups actually shown ($874–$1,314) | FDE (+1.5) | ~1 (single judge; not re-checked by me) | SCRIPT |
| 9 | Search by kind: "pantry"/"food" finds nothing | FDE (+1) | ~0.5 | SITE (only 1 food bank is in the data) |
| 10 | Real 404 status for an unknown EIN; confirm /es/org pages are translated | dist (+1) | ~0.5 (single judge; not re-checked by me) | SITE |
| 11 | Phone moment: search and open a group on the phone, with a visible page-size number | HS, dist (+2, +1) | ~1 | VIDEO |

Not re-verified by me: items 8 and 10 come from one judge each. Item 4 was reported by two judges against live pages; check the
home and /es text before editing.

## What they would remember after 50 projects
- The honesty: "half of it is one hospital, six groups hold 60%, 237 of 374 are owed under $2,000", held-back groups, and "no match is not the same as owed nothing" (all 4).
- /how: type two names and watch the computer clean, compare and decide (FDE, HS, social).
- The bug story: a university matched to an honor-society chapter, caught by the test and fixed with a rule (HS, dist).
- What is missing: a face or a story. Three of four said one real human moment ("we found $412 for a real club") would make it unforgettable.

## Bottom line
Everyone lands 69–77. The three cheap, doable moves are #2 (open small), #3 (fewer numbers aloud) and #4 (PTA wording). The biggest
single gain (#1, a real outcome on screen) needs Vedhanth or a real group and cannot be faked.
