# SCRIPT — Owed demo video (target 2:55, hard limit 3:00) — FINAL DRAFT on the fixed data

Written Dec 10, 2026 (refreshed on the fixed data, about 10 PM PT). Voice: Vedhanth's own, "I" voice, about 150 words a minute.
Ask before using an AI voice. Rubric spots: Impact 30 · Working demo 15 (judged from this video) · Accessibility 10 · Presentation 10 · CS 15.
Record on the LIVE preview (live data on) at 1440 px wide, except the one phone moment marked below.
Every number said out loud must match the screen that second. Numbers below were read from public-data/live on Dec 10
(sources: docs/DEVPOST.md; the check is `npx vitest run tests/docs`). The home page counts them live, so if the data is ever
re-made, read the screen and fix the **[NUMBER]** spots. Say no private person's name. Do not read a group's name aloud if you are
unsure; "this clinic" is fine.

New story (planner, Dec 10): "California is holding money for nonprofits, mostly small ones." Not "PTAs": only 5 of the 374 groups are PTAs.
Order: home scale → search a SMALL group → proof panel → claim steps → map → small-groups chart → /how → safety line.

| Time | On screen and exact clicks | Narration (what I say) |
|---|---|---|
| 0:00–0:20 | Home page `/`, top of the page. Headline big, then slowly scroll to the "What Owed read" strip (properties, nonprofits, pairs) and the two file dates. **[NUMBER]** $3,234,207.61 · 374 groups · 3,364,790 properties · 204,755 nonprofits · 60,528,273 pairs · files dated December 2 and November 10, 2026. | "California is holding three point two million dollars for 374 nonprofits. I read the State's whole unclaimed-property list, three point three million properties, and checked it against every nonprofit the IRS lists in California. That is sixty million name comparisons. Most of these groups are small." |
| 0:20–0:45 | Scroll up to the search box. Click it. Type the first word of a small group from the "A few of the small ones" cards (a group owed a few hundred to about $1,300). Press Enter, click the result. | "Let me find one. I type a group's name, and here it is. Not millions. This one is owed a few hundred dollars. That is a real amount for a small group: a season of a club, a month of a pantry." |
| 0:45–1:15 | Group page `/org/<ein>`. Slowly scroll over the total box, the first property (amount, State property ID) and the "Why we think this is you" box. Point at the word "Confirmed". | "Here is the proof. The amount, the State's own ID for it, and why I think it is this group. The names match once cleaned up, and the city is the same. I show the proof so you can check me, and anything I am less sure about is not counted." |
| 1:15–1:40 | Click "See the 3 steps to claim". `/claim`: the three steps. Linger on the safety line. | "Then three steps. Search on the State's website, file the claim, send the papers. It is free, and there is no deadline. Owed is not the State, and nobody should ever pay to claim." |
| 1:40–1:52 | Click "Map" in the header (`/places`). Hover a county, then click a county with money. | "I also made a map. Every county and town shows what its nonprofits are owed." |
| 1:52–2:12 | Back to the home page. Scroll to "Most groups are owed a small amount": the chart, then the line under it. **[NUMBER]** 237 of 374 under $2,000 · half under $1,311 · six groups hold 60%. | "This chart is the honest part. 237 of the 374 groups are owed under two thousand dollars. Half are owed less than thirteen hundred. Six big groups hold sixty percent of the money, and one hospital is almost half of the total. The typical group is small." |
| 2:12–2:45 | Click "How it decides" (`/how`): type two made-up names, step through clean, compare, decide. Then `/method`: scroll to the test card (11 of 13), then the limits list. | "How does it decide? You type two names and watch it work. I tested it on 300 pairs, labeled by two blind Claude reviewers, not a person. On the 200 I scored once, 11 of 13 Confirmed were right. The two misses were my bug: a university matched to an honor-society chapter. I fixed it, and the Method page says so. It is a small sample, not a statewide rate. I also held back 18 groups for privacy." |
| 2:45–2:55 | **Phone moment (375 px):** home on a phone, headline and safety line in view. Then the end card: name, project, URL. | "Owed is free, has no login, and works on a phone. I am Vedhanth. Thanks for watching." |

## Word count and timing check
Narration is about 330 words, about 2:15 of speaking at 150 words a minute. The rest of the 2:55 is screen time and pauses so the
viewer can read the proof. Count again after any edit: `pbpaste | wc -w` on the narration column. If it runs over, cut the sentence "I also made
a map" first, then "a season of a club, a month of a pantry". Never cut the claim steps, the safety line or the bug story.

## Spots to mark on screen (text overlay, small, bottom of frame)
1. Home: "Source: State Controller file dated Dec 2, 2026; IRS list dated Nov 10, 2026. Confirmed matches only."
2. Group page: "Confirmed = names equal after cleaning, same city, no street or ZIP conflict."
3. Method test card: "Labeled by two blind Claude reviewers, not a person. 13 Confirmed pairs: a small sample, not a statewide rate."
4. Last card: "owed link · Built for BUILD 4 ALL · I built it solo." (Use the real public URL after the planner confirms it.)

## Rules for this video
- No real person's name, email or phone on screen. If a group page shows one, pick another group.
- No competitor on screen. Do not compare to other apps.
- No number that is not on the page you are showing.
- Keep the cursor slow. Captions on (accessibility): save a .srt from this table.
- Backup: unlisted YouTube upload before submitting; paste the link in Devpost.
