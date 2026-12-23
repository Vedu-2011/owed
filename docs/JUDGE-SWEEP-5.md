# JUDGE SWEEP 5 — after the street fold (Dec 11, 2026, job NN)

Four fresh Sonnet judges (not real judges; a guide only). Each got the criteria wording (planner notes (private)), a production build of
`next` b18493f with live data (`OWED_DATA=live`, build and start, :3006, Playwright at 375 and 1440) and docs/SCRIPT.md v6 as
"the video". Personas: senior distributed-systems engineer, senior engineer at a big social network, forward-deployed AI engineer,
high-school CS student. Same method as round 4 (docs/JUDGE-SWEEP-4.md, avg 73.0). Different judge runs, so the change is a guide,
not a clean before/after.

## Scores

| Criterion | Dist. sys. | Social net. | FDE (AI) | HS student | Avg | Round 4 |
|---|---|---|---|---|---|---|
| Impact /30 | 23 | 22 | 25 | 24 | 23.5 | 21.5 |
| Creativity /20 | 13 | 13 | 14 | 14 | 13.5 | 13.3 |
| CS /15 | 12 | 11 | 12 | 12 | 11.8 | 11.8 |
| Working result /15 | 10 | 11 | 10 | 9 | 10.0 | 11.5 |
| Accessibility /10 | 8 | 8 | 8 | 8 | 8.0 | 7.8 |
| Presentation /10 | 7 | 7 | 7 | 7 | 7.0 | 7.3 |
| **Total /100** | **73** | **72** | **76** | **74** | **73.75** | 73.0 |

Impact went up (all four liked the "Tell this group" kit + printable notice and "Money near you"). Working result went down,
and only because the video script's numbers are now old (see #1). Fix the script and that drop goes away.

What the judges checked: every page they opened loaded (200) in about 1 s, no sideways scroll at 375, no console errors except two
404 prefetches of `/es/org/000000000` from the friendly not-found page. Search for "somis" goes straight to the church page.
ZIP 93065 in "Money near you" finds the church and Ventura County.

## Ranked changes by expected points (duplicates merged; estimates are the judges' own)

| # | Change | Who said it (their +pts) | Avg gain | Where | Status |
|---|---|---|---|---|---|
| 1 | Re-read every number in SCRIPT v6 against the live site. After the street fold the site says **$3,674,776 · 469 groups · half under $1,402 · one group 42.2% ($1,551,911) · 6 groups hold 53% · 292 of 469 under $2,000**; the script still says $3,234,207.61 · 374 · $1,311 · 47.7% · 60% · 237 of 374. `npm run script:check` crashes (next has no `public-data/live/pipeline.json`, see Problems). | all 4 (+4/6, +4/6, +5/6, +6) | ~5 | SCRIPT + Devpost | NOT done here (docs job). Still true: $1,314.20 church, 3,364,790, 204,755, 60,528,273, $858M, 147 of 150 |
| 2 | /method contradicts itself: "Street addresses are not compared" (how-matching step 3) vs the pipeline box and group pages that compare the street; Limits says "a person labeled the pairs" vs "two AI reviewers, not a person" | dist, FDE (+2/3, +2; +1/2 dist) | ~2.5 | SITE /method (owed3 files) | NOT done here (not a lead file) — see Problems |
| 3 | Home hero is dense: four small stat lines + the $858M bar before "Find your group"; on a phone the search is below the first screen | all 4 (no single +pts; part of +2 to +3) | ~1.5 | SITE home | Not done (a layout change, not a small copy fix; the script points at these lines) |
| 4 | Group kinds look wrong: SOUTHERN MONO HEALTH CARE DISTRICT shows as "Faith groups" (public-data/live/index.json kind "faith"; kinds come from pipeline/orgs/load.mts, cause not checked); "Other charities" is vague | HS, FDE (+2, +2) | ~2 | DATA (pipeline/orgs/load.mts — owed2) | NOT done here (not a lead file) |
| 5 | "Owed could prove $3.7M belongs to nonprofits (0.43%)" reads like the rest is fake / almost nothing | HS, FDE | ~1 | SITE home (EN + ES) | FIXED: "So far, Owed has proven that $3.7M belongs to nonprofits (0.43%)." |
| 6 | Group page proof: Street row says "State's record: Not shown on this site" next to "Same" | dist, HS (FDE: notice has no Street row) | ~1 | SITE org page (EN + ES) | FIXED: when the street counted, the State cell now says "Owed checked it; not shown here" (otherwise still "Not shown on this site") |
| 7 | "PTA" wording against the script's rule (only a few groups are PTAs): "Why this matters" list, search box "Type a charity, PTA or town" | HS, dist, social (+1 each) | ~1 | SITE home (EN + ES) | FIXED: "Why this matters" now lists churches, clinics, youth groups, school groups and food banks; search box says "Type a group name or a town"; the kind word "PTAs" under the headline is now "school groups" |
| 8 | Random find says "Accounts payable, reported by OAKLEY SALES CORP." — jargon | HS, FDE | ~0.5 | SITE home (EN + ES) | FIXED: "What the State calls it: Accounts payable. Sent to the State by OAKLEY SALES CORP." |
| 9 | The safety line shows twice in a row (home claim band + footer; notice + footer) | HS, dist | ~0.3 | SITE | Not changed: the rose box is the loud one and the footer is on every page; the footer is hidden when printing, so paper shows it once |
| 10 | Phone nav wraps to two rows; sticky "How to claim this — free" bar covers the bottom while scrolling | dist, social | ~0.5 | SITE layout | Not changed: two rows is on purpose (no hidden sideways scroll; not sticky on phones); the claim bar stops at the end of the page |
| 11 | Spanish: /es nav "Mapa" and "Cómo decide" go to English pages; /es/how, /es/places 404 | social (+1.5) | ~1 | SITE | One judge only; not changed. Say "home, claim, method and group pages" in Spanish in the video |
| 12 | Phone search results cut group names with "…" | social (+2) | ~1 | SITE | One judge only; not changed |
| 13 | QR / share link `owed-ashen.vercel.app/org/770039617` is 404 today | FDE (+3) | — | PRODUCTION | Production (main) still has the old data; fixed by the planned merge, not by a code change |
| 14 | Open the video on the church, then show "Tell this group": copy the message, print the notice | HS, social (+2, +1) | ~1 | VIDEO | Planner |
| 15 | Say the street-fold lift in one line ("a second rule moved more properties up, and I re-checked them") | dist (+1/2) | ~0.5 | VIDEO | Planner |

## What they would remember
- The "Tell this group" kit and printable notice: a fresh, practical idea (all 4).
- The honesty: Confirmed only, one hospital is 42%, "No match is not the same as owed nothing" (social, FDE, dist).
- /how and the bug story (60M pairs instead of 58 billion) (dist, FDE, HS).

## Bottom line
Average 73.75 (73 / 72 / 76 / 74), about the same as round 4 (73.0). The biggest cheap win by far is #1: the video numbers are
stale after the street fold, and every judge caught it. Then #2 (/method contradictions, owed3's files) and #4 (kind labels, data).
