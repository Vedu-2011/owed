# SCRIPT — Owed demo video v3 (target 2:46 with pauses, hard limit 3:00; the planner asked for 2:50 at most)

Written Dec 10, 2026 for the real judging rubric (docs/JUDGES.md). Voice: Vedhanth's own, "I" voice. Ask before using an AI voice.
The organizer's order is the video order: PROBLEM → DEMO → TECH → IMPACT AND INCLUSION. Most criteria are judged FROM this video.
Record on the live preview (live data on) at 1440 px wide, except the one phone moment. Every number said out loud must match the screen
at that second. Numbers were read on Dec 10 from public-data/live (`<!-- src -->` tells where; the Devpost check is `npx vitest run tests/docs`).
If the data is re-made, read the home page and fix the numbers. Say no private person's name; "this clinic" is fine.
There is no pipeline picture yet (docs/video/pipeline.png does not exist), so the TECH part uses the live `/method` page.

Story: "California is holding money for nonprofits, mostly small ones." Only 5 of the 374 groups are PTAs, so never say "PTAs".

| Time | On screen and exact clicks | Narration (what I say) |
|---|---|---|
| **PROBLEM** 0:00–0:30 | Home `/`, top of page. Headline big. Hold still, then scroll slowly to the "What Owed read" strip. | "California is holding unclaimed money for nonprofits, and nobody tells them. A treasurer changes, a bank account closes, a refund check goes nowhere, and the money lands at the State. I asked: can one person check every nonprofit in California, show the proof, and keep it honest? So I built Owed." |
| **DEMO** 0:30–0:45 | Still on `/`. Point at the big number and the strip. **[NUMBER]** $3,234,207.61 · 374 groups · 3,364,790 properties · files dated Dec 2 and Nov 10, 2026. | "Right now, three point two million dollars is waiting for 374 nonprofits. One hospital is almost half of it. I checked the State's whole list, three point three million properties, against every nonprofit the IRS lists in California." |
| 0:45–1:00 | Scroll up to the search box. Click it. Type the first word of a small group from "A few of the small ones" (owed a few hundred to about $1,300). Enter, click the result. | "Most of these groups are small. I search for one. It is owed a few hundred dollars. That is a season of a club, or a month of a pantry." |
| 1:00–1:18 | `/org/<ein>`: slowly over the total box, the first property (amount, State property ID), then "Why we think this is you". Point at "Confirmed". | "Here is the proof: the amount, the State's own ID, and why I think it is this group. The names match once cleaned up, and the city is the same. Anything I am less sure about is not counted." |
| 1:18–1:30 | Click "See the 3 steps to claim" (`/claim`). Linger on the safety line. | "Then three steps to claim. It is free, and there is no deadline. Owed is not the State. Nobody should ever pay to claim." |
| 1:30–1:40 | Click "Map" (`/places`), hover, click a county with money. Back to home, scroll to "Most groups are owed a small amount". **[NUMBER]** 237 of 374 under $2,000 · half under $1,311 · six groups hold 60%. | "There is a map of every county. And this chart is the honest part: 237 of the 374 groups are owed under two thousand dollars." |
| **TECH** 1:40–1:55 | Click "How it decides" (`/how`): type two made-up names, step through clean, compare, decide. | "Here is how it decides. I type two names and watch it clean them, compare them and decide. It is plain code, not AI, and I wrote the rules down before I tested them." |
| 1:55–2:22 | `/method`: scroll to the pipeline steps / "same answer twice" line, then the test card (11 of 13), then the limits list. **[NUMBER]** 60,528,273 pairs · about 5 minutes · 11 of 13 · 18 groups held back. | "Comparing every State row with every nonprofit would be almost seven hundred billion checks. Blocking makes a short list for each name, so it compared sixty million, in about five minutes on my laptop, and gave the same answer twice. Two blind Claude reviewers labeled 300 pairs, and my test caught a bug: a university matched to an honor-society chapter. I fixed it with a new rule. I also held back 18 groups for privacy." |
| **IMPACT** 2:22–2:46 | Phone moment (375 px): home on a phone, headline and safety line in view. Optionally flip to `/es`. Then the end card: name, project, URL. | "That is three point two million real dollars for real groups, found from public files. It is free, with no login, and the main pages come in Spanish. The claim and group pages are about two hundred kilobytes, so they work on a cheap phone, and they pass automatic accessibility checks. I am Vedhanth, and I built it solo. Please check your group." |

## Word count and timing check
Narration is about 380 words; at about 2.5 words a second that is 2:32 of speaking. Per-row slots are tight (TECH and IMPACT rows run about 25 s of speech each), so rehearse once with a timer, and the screen stays up a few seconds past the last word. Over 2:50?
Cut "There is a map of every county." first, then "a season of a club, or a month of a pantry". Never cut the claim steps, the safety line or the bug story.
Recount after any edit: paste the narration column into `wc -w`.

## Number sources (a **[NUMBER]** said out loud must be in one of these)
- 3,234,207.61 · 374 · Dec 2 / Nov 10: public-data/live/index.json  · 3,364,790 · 60,528,273: public-data/live/stats.json
- 237 of 374 under $2,000 · half under $1,311 · six groups 60%: lib/ui/small-groups.ts on public-data/live (same as docs/DEVPOST.md)
- "almost seven hundred billion": 3,364,790 × 204,755 = 689 billion (docs/DATA-NOTES.md, docs/ORGS-NOTES.md)
- 11 of 13 · 300 pairs · 18 groups held back · about five minutes (313 s): docs/DATA-NOTES.md and docs/DEVPOST.md
- "about two hundred kilobytes": gzip HTML + JS + CSS of /claim, /how, /method and /org pages (201–209 KB; the home page is 294 KB, so do not say "every page"), measured on a live build Dec 10. Fonts and images are not counted.
- Accessibility: say only "passes automatic accessibility checks". Playwright + axe run in the gate (0 serious or critical). It is an automatic check, not a test with a real screen-reader user. Do not say more than that.

## Spots to mark on screen (text overlay, small, bottom of frame)
1. Home: "Source: State Controller file dated Dec 2, 2026; IRS list dated Nov 10, 2026. Confirmed matches only."
2. Group page: "Confirmed = names equal after cleaning, same city, no street or ZIP conflict."
3. Method test card: "Labeled by two blind Claude reviewers, not a person. 13 Confirmed pairs: a small sample, not a statewide rate."
4. Last card: "owed link · Built for BUILD 4 ALL · I built it solo." (Use the real public URL once it is confirmed.)

## Rules for this video
- No real person's name, email or phone on screen. If a group page shows one, pick another group.
- No competitor on screen. Do not compare to other apps.
- No number that is not on the page you are showing.
- Keep the cursor slow. Captions on (accessibility): save a .srt from this table.
- Backup: unlisted YouTube upload before submitting; paste the link in Devpost.
