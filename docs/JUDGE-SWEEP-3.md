# JUDGE SWEEP 3 — mock judges modeled on the real panel (Dec 10, 2026, job W)

Three fresh Sonnet judges, each given the criteria wording (CLAUDE.md "Judging" line + planner notes (private)), the live production
build on :3000 (OWED_DATA=live, via Playwright at 375 and 1440) and docs/SCRIPT.md as the "video". Not real judges; a guide only.
Personas follow planner notes (private): a senior distributed-systems engineer, a senior engineer at a big social network, a
forward-deployed AI engineer.

Note: the judges may have read SCRIPT v2 (it still said "$3,029,681.92 … 363 groups"). SCRIPT v3 landed on `next` during the
run and already uses the live numbers ($3,234,207.61, 374 groups), so the "script numbers are stale" findings are fixed by v3.

## Before (round 1)

| Criterion | Distributed systems | Social network | Forward-deployed AI |
|---|---|---|---|
| Impact /30 | 24 | 23 | 24 |
| Creativity /20 | 15 | 14 | 15 |
| CS /15 | 12 | 11 | 12 |
| Working result /15 | 10 | 10 | 11 |
| Accessibility /10 | 8 | 8 | 8 |
| Presentation /10 | 6 | 6 | 7 |
| **Total /100** | **75** | **72** | **77** |

## What they found, checked against the raw pages (round 1)

| # | Finding | Judges | Checked? | Where it goes |
|---|---|---|---|---|
| 1 | Home headline shows a different total on every load; /es "differs" from / | all 3 | REAL, but the cause was the count-up animation: the server sends $3,234,208 on / and /es; screenshots caught it mid-count ($2.5M–$3.0M). A paused video frame would too. | SITE: count-up removed |
| 2 | 608 Confirmed vs 586 published vs 380 groups vs 374 nonprofits: no reason given | dist, FDE | REAL (608 − 22 held back for privacy = 586 published, in 380 groups; 374 of them are owed cash = the home number) | SITE: one line under the diagram |
| 3 | LA County: 90 groups on the home page, 93 on /places (Riverside 11 vs 12) | dist | REAL (home counted groups owed cash; /places counted groups with any Confirmed record) | SITE: home uses the /places rule; test checks every county |
| 4 | "1 in 959" doesn't follow from the numbers shown (284,440 × 204,755 / 60.5M ≈ 962) | dist | REAL (the matcher compared 283,484 rows; 284,440 is the State-file filter count before cleaning) | SITE: diagram shows the 283,484 rows actually compared |
| 5 | Diagram small on desktop; reproducibility claims not shown how to check | dist | see fixes | SITE |
| 6 | Search: "food bank", "PTA", "booster club" each find 1 group; typo finds nothing, no suggestion | social | see fixes | SITE |
| 7 | One hospital dominates; the 47.7% line is far below the headline | social, FDE | REAL (line is under the top-10 list) | SITE |
| 8 | Group page long on a phone: reasons repeat per record; "Reported on: Not given" on every record | social | see fixes | SITE |
| 9 | /es "Por qué importa" quote is in English with no translation | social | see fixes | SITE |
| 10 | No printable checklist for the treasurer | FDE | see fixes | SITE |
| 11 | Accuracy test (11 of 13) was taken before the honor-society fix and not re-run | dist, FDE | REAL (said on /method) | PLANNER: re-score the frozen 300 pairs ($0, saved labels) — not app/ components/ lib/ui/ |
| 12 | SCRIPT row 2:15–2:40 too dense; show the pipeline picture; show /es on screen | all 3 | — | PLANNER: docs/SCRIPT.md (not this job's folders) |

## What impressed them
- Honest limits stated in plain words: tiers, held-back groups, misses listed, "No AI decides a match".
- Checkable proof on each group page: the State's property ID, side-by-side name/city/ZIP/street, plain reasons.
- No console errors, no sideways scroll at 375, friendly 404 and no-result states, 0 private people shown.

## What I fixed after round 1 (job W step 3, branch feat/lead-engineers)

| # | Fix | Checked on the live build (:3000) |
|---|---|---|
| 1 | Hero number is plain text from the first frame (no count-up; job Y's animated copy dropped in the merge) | headline reads "$3,234,208 that the State is holding for 374 California nonprofits" on load |
| 2 | /method: "How the numbers connect: 608 Confirmed records, minus 22 held back for privacy, leaves 586 published, for 380 groups. 374 of those groups are owed cash. That is the number on the home page." (EN + ES; shown only when the numbers add up, by code) | text read on /method and /es/method |
| 3 | Home county group counts use the /places rule (any Confirmed record) | unit test checks every county against /places |
| 4 | Diagram's "keep rows that look like a group" box shows the 283,484 rows the matcher actually compared | /method |
| 5 | Wide diagram spills past the text column on ≥1280px; "same answer twice" fact shows the run fingerprint (SHA-256 of code + both inputs, d67c75d97fe0) | screenshot at 1440, no sideways scroll |
| 6 | Search forgives a 1-letter slip in words of 5+ letters ("elementry", "hospitl foundation" now find groups); "PTA"/"PTO"/"PTSA" alone finds every school parent group (1 → 5). "food bank" still finds 1: only 1 food bank is in the data | Playwright searches on :3000 |
| 7 | One line right under the headline: "One group holds $1,544,006 of this (47.7%). Without it, the total is $1,690,201 for 373 groups." (EN + ES; shown when one group ≥ 20%) | home + /es |
| 8 | Group page: a record with the exact same reasons as an earlier one shows "Same reasons as record <ID> above." instead of the box again; the "Reported on: Not given" row is hidden (0 of 629 live records have a date) | /org/465322628: 11 cards, 10 short lines, 0 "Not given" |
| 9 | /es quote: Spanish translation under the English original, marked "Traducción:" | /es |
| 10 | /claim: "Print this checklist" button (EN + ES); on paper the header/footer hide, steps and "what you'll need" get tick boxes, the ClaimIt link prints its address | print-media screenshot |
| 11, 12 | Not this job's folders (accuracy re-score, SCRIPT) — left for the planner | — |

## After (round 2, same 3 personas, fresh Sonnet judges, live build with all the fixes above)

| Criterion | Distributed systems | Social network | Forward-deployed AI |
|---|---|---|---|
| Impact /30 | 24 → 22 | 23 → 22 | 24 → 24 |
| Creativity /20 | 15 → 14 | 14 → 13 | 15 → 14 |
| CS /15 | 12 → 13 | 11 → 11 | 12 → 12 |
| Working result /15 | 10 → 11 | 10 → 11 | 11 → 12 |
| Accessibility /10 | 8 → 8 | 8 → 8 | 8 → 8 |
| Presentation /10 | 6 → 7 | 6 → 7 | 7 → 7 |
| **Total /100** | **75 → 75** | **72 → 72** | **77 → 77** |

Honest read: totals did not move. Every round-1 site finding was gone in round 2 (they praised the numbers-connect line, the
fingerprint, the collapsed reasons, the print checklist), but each judge found new things, and the biggest ones are not in the site code:

| Finding (round 2) | Judges | Checked? | Where it goes |
|---|---|---|---|
| SCRIPT says "almost seven hundred billion checks" (3.36M × 204,755); /method says 58 billion (283,484 × 204,755) | dist, FDE | REAL mismatch | PLANNER: docs/SCRIPT.md — say "58 billion" or label both |
| SCRIPT says "about five minutes"; /method says 6 minutes (359 s, from the run log) | dist, FDE | REAL | PLANNER: SCRIPT → "about six minutes" |
| Accuracy 11 of 13 measured before the honor-society fix, "not run again" | all 3 | REAL (same as round-1 #11) | PLANNER: re-score frozen 300 pairs ($0) |
| Data is mostly hospitals/universities; hero names "PTAs" (5 of 374 groups) | dist, social, FDE | REAL: the hero kinds list is built by code from the data, PTAs included because 5 exist | PLANNER: wording/emphasis decision (not changed) |
| "$654,912 … claim started" — what does it mean, is the rest still claimable? | dist, FDE | REAL | FIXED: "… says the State's file. $2,579,296 has no claim yet." (EN + ES) |
| Phone nav cut off ("Meth…"), sideways scroll with no cue | dist, FDE | REAL (nav 520px wide in a 375px bar) | FIXED: links wrap to 2 rows on phones; header sticky only from 768px up |
| Hero says "Confirmed matches only." and "These are confirmed matches…" | social | REAL | FIXED: said once |
| Enter in the search box does nothing | FDE | NOT REAL: the list filters as you type; Enter leaves the results in place (5 results for "booster") | — |
| Likely rows mixed into search results; weak close-name suggestions | social | Likely rows already carry "Likely match only" + how-to-check (job Y) | not changed |
| /es quote still English above the translation; Spanish only AI-checked | dist, FDE | by design (original quote + labeled translation); native check needs a person | NEEDS-VEDHANTH (native speaker) |
| SCRIPT too dense; show a miss/typo moment; say "Likely shown but never counted" | social | — | PLANNER: SCRIPT |

The three round-2 fixes above were made after round 2 and were not judged again (the job says re-run once).
