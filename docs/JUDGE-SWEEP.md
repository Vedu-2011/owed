# JUDGE SWEEP — mock judges on live data (Dec 10, 2026)

Three fresh Sonnet judges used the live build (OWED_DATA=live, port 3005) at 375px and 1440px, then read DEVPOST.md.
Round 1 was run by mistake on practice data (the server was started without OWED_DATA=live); every judge re-ran on live data.
Scores below are the live re-runs. Not real judges; a guide only.

| Rubric | Nonprofit leader | CS teacher | Accessibility tester |
|---|---|---|---|
| Impact /30 | 22 | 22 | 25 |
| Creativity /20 | 14 | 14 | 15 |
| CS /15 | 13 | 13 | 12 |
| Working demo /15 | 12 | 12 | 13 |
| Accessibility /10 | 7 | 8 | 8 |
| Presentation /10 | 7 | 7 | 7 |
| Total | ~75 | ~76 | 80 |

## What all three agreed on
1. About 51% of the headline is one hospital ($1,544,006.13, mostly one commission). Fix: say it next to the headline; typical group ~ $1,293.
2. /places total ($2,864,527) is $165,155 under the home page ($3,029,682) with no explanation (38 groups have no county).
3. Spanish pages: footer safety line and "why we think this is you" lines still English; `<html lang>` is "en" on /es/*; /es/how is 404.
4. 300-pair test unscored (no accuracy number).

## Fixed here (docs/)
- DEVPOST: typo "anything,." fixed; stale "live data is still OFF" note; 3-line summary on top; biggest-group + median + /places-gap paragraph.
- Still to do in step 4 (after job L): final numbers, bench result, "two blind Claude reviewers, not a person" line, SCRIPT biggest-group line.

## For the lead (not my folders) — logged on BOARD as JUDGE FIX for lead
1. `lang="es"` on every /es/* page (root layout hardcodes en). Accessibility judge's #1.
2. Translate the English "why" reason lines on /es/org/*, and the footer safety line on /es.
3. Home page: show "without the biggest group" + typical (median ~ $1,293) beside the 51% line; say "nonprofits", not only "charities and PTAs".
4. /places: one line under the headline saying groups with no county are left out (~$165,000, 38 groups); make town/county links at least 44px tall at 375px.
5. Search: "Second Harvest" and "pta" find little; add "no result does not mean nothing is owed" + a link to the State's own search. Check the PTA California match that carries a local PTA's $500 via SORT_NAME.
6. Duplicate "· Owed · Owed" in titles of /how and /claim; Spanish titles on /es/org/*.
7. Plain words for State property codes (CK01, MS11…); "Reported on: Not given" explanation.
8. One word set for tiers (site says "Strong match", docs say Confirmed/Likely).
9. Console: React hydration error #418 at 375px once; /search?q= is 404 (search is /?q=).
