# SCRIPT — Owed demo video v6 (about 2:50 with pauses, hard limit 3:00; 358 words ≈ 2:23 spoken, under the 2:30 cap)

Written Dec 10, 2026; v5 Dec 11 from docs/JUDGE-SWEEP-4.md (open small, fewer numbers aloud, limits said out loud); v6 Dec 11 adds the "Tell this group" kit + printable notice (next 57283f4) and "Money near you", and trims words elsewhere to pay for them.

**Written for BUILD 4 ALL. Numbers refreshed Dec 17, 2026 from the Dec 16 State file (Confirmed $3,977,248.02 · 487 groups).** The Global FinTech script is docs/gf/SCRIPT.md. NOTE: `npm run script:check` still has the Dec 2 values typed in (scripts/video/script-check.mjs, not my lane) and will print FAIL until gf2 updates it; the numbers here were checked by hand against the data files. **If the data is republished again, re-run the number check (`npm run script:check`) before recording.** It prints every number this script says aloud next to the value in public-data/live and says PASS or FAIL.
 For the real judging rubric (planner notes (private)). Voice: Vedhanth's own, "I" voice. Ask before using an AI voice.
The organizer's order is the video order: PROBLEM → DEMO → TECH → IMPACT AND INCLUSION. Most criteria are judged FROM this video.
Record on the live preview (live data on) at 1440 px wide, except the one phone moment. Every number said out loud must match the screen
at that second. Numbers were read on Dec 10 from public-data/live (`<!-- src -->` tells where; the Devpost check is `npx vitest run tests/docs`).
If the data is re-made, read the home page and fix the numbers. Say no private person's name; "this clinic" is fine.
The TECH part shows docs/video/pipeline.png full screen, then the live `/method` page. Numbers in TECH are read from public-data/live/pipeline.json, the same file /method reads.

Story: "California is holding money for nonprofits, mostly small ones." Only 12 of the 487 groups are PTAs, so never say "PTAs".
Opening group (picked by code: `smallGroupPicks()` in lib/ui/small-groups.ts on public-data/live; a church, one Confirmed record, exact name + same street + same ZIP, close to the middle amount; it is no longer one of the six cards on the home page, so the video opens on its URL): **Somis Christian Community Church**, Simi Valley, EIN 770039617, **$1,314.20**
(public-data/live/orgs/770039617.json). It is a church (an organization), not a person. The "Tell this group" kit and printable notice are on `next` (57283f4), so the demo shows them. "Money near you" uses the church's own ZIP, 93065 (public-data/live/orgs/770039617.json), which lists that one church and the other groups in Ventura County.

| Time | On screen and exact clicks | Narration (what I say) |
|---|---|---|
| **PROBLEM** 0:00–0:24 | Open straight on `/org/770039617`: group name big, the $1,314.20 box. Hold still 3 s. Then cut to Home `/`, top. | "California is holding about thirteen hundred dollars for Somis Christian Community Church, a small church in Simi Valley. They probably don't know. A treasurer changes, a bank account closes, and the money lands at the State. So I built Owed, to check every nonprofit in California and show the proof." |
| **DEMO** 0:24–0:42 | Home `/`: point at the big number, then the sentence about the whole list. **[NUMBER]** $3,977,248.02 · 487 groups · $873M in organization-looking names (on screen only). | "Almost four million dollars is waiting for 487 nonprofits that Owed has proven. The State's list holds about eight hundred seventy-three million more under organization-looking names, but mostly companies, so I don't count it. I only count what I can prove." |
| 0:42–0:54 | Scroll up to the search box, type "somis", Enter, click the result (same group). Slowly over the total box and the first property (amount, State property ID). | "Most groups are like this one. I search, and here is the proof: the amount and the State's own ID." |
| 0:54–1:05 | Scroll to "Why we think this is you". Point at "Confirmed". | "The name is exact, and so are the street and the ZIP. Anything I am less sure about is not counted." |
| 1:05–1:17 | Click "See the 3 steps to claim" (`/claim`). Linger on the safety line. | "Then three steps to claim. It is free, and there is no deadline. Owed is not the State. Nobody should ever pay to claim." |
| **KIT** 1:17–1:33 | Back on the group page, scroll to "Tell this group" (the message box). Click "Open the printable notice" (`/org/770039617/notice`). Hold on the notice 4 s (name, $1,314.20, proof table, "Print this notice" button). | "Most groups never hear about this money. So each page has a notice to print and a message to copy. Owed never contacts anyone; you decide who to tell." |
| **NEAR YOU** 1:33–1:48 | Home `/`, hero box "Money near you": type **93065** (the church's own ZIP), press Show. Hold 3 s on the result and the small county map ("Ventura County is marked on the map"). Then click "Map" (`/places`), hover a county for 2 s. | "Or I type a ZIP code and see the groups close by, with the county on a map." |
| 1:48–1:57 | Back to home, scroll to "Most groups are owed a small amount". **[NUMBER on screen]** 297 of 487 under $2,000 · half under $1,450 · eight groups hold 55% · one hospital 39.0%. | "And this chart is the honest part: half the groups are owed about fourteen hundred fifty dollars or less, and one hospital is almost forty percent of the total." |
| **TECH** 1:57–2:07 | Click "How it decides" (`/how`): type two made-up names, step through clean, compare, decide. | "Here is how it decides. I type two names and watch the code clean them, compare them and decide. It is plain code, not AI." |
| 2:07–2:21 | Full-screen docs/video/pipeline.png (about 5 s), then `/method` pipeline steps and test card. **[NUMBER aloud]** 3.4 million properties (3,397,770) · more than 61 million pairs (61,369,488). **[on screen only]** 59 billion, 1,687 s, 11 of 13, 21 held back. | "I read three point four million State properties and compared more than sixty-one million pairs. A test caught a bug: a university matched to an honor-society chapter. I fixed it with a new rule." |
| 2:21–2:36 | `/method` limits list. **[NUMBER aloud]** 147 of 150 (bench/results.json v2). | "I checked 150 new strong matches with two AI reviewers, not a person: 147 right, none wrong, three unsure. I do not know how many true matches I missed, and only Confirmed ones are counted." |
| **IMPACT** 2:36–2:50 | Phone moment (375 px): home headline and safety line. Then `/es` for 3 seconds (hold still). End card: name, project, URL. | "It is free, with no login, light enough for a cheap phone, and the main pages come in Spanish. I am Vedhanth, and I built it solo. Please check your group." |

## Word count and timing check
Recount narration with `wc -w` after every edit: at about 2.5 words a second it must stay at or under 2:50 with pauses (hard limit 3:00). v6 is 358 words (run npm run script:check to recount), about 2:23 spoken (cap 2:30). Rehearse once with a timer, and the screen stays up a few seconds past the last word. Over 2:50?
Cut the map hover in the NEAR YOU row first, then the "honest part" chart row. Never cut the claim steps, the safety line, the limits sentence or the bug story.
Recount after any edit: paste the narration column into `wc -w`.

## Number sources (a **[NUMBER]** said out loud must be in one of these)
- 3,977,248.02 · 487 · Dec 16 / Dec 7: public-data/live/index.json  · 3,397,770 · 61,369,488: public-data/live/stats.json
- $1,314.20 (opening group) · Somis Christian Community Church · EIN 770039617: public-data/live/orgs/770039617.json
- about $873 million organization-looking · $4.0M proven (0.46%): public-data/live/stats.json `scale` (orgLooking.dollars 873114715.36; proven.dollars 3977248.02). Say "mostly companies" (endsLikeCompany is $806M of it) and "eight hundred seventy-three million"; never "owed to charities".
- 297 of 487 under $2,000 · half under $1,450 · eight groups 54.8% · one hospital 39.0% (computed from public-data/live/index.json Dec 17): lib/ui/small-groups.ts on public-data/live (same as docs/DEVPOST.md)
- "about fifty-nine billion": pairsIfAll 58,900,447,529 in public-data/live/pipeline.json (287,063 matched group-like rows × 205,183), the same number /method shows
- about 28 minutes (1,687 s; the Dec 2 run was 322 s): public-data/live/pipeline.json run.seconds, same as /method. 21 groups held back: pipeline.json heldBack.groups. 11 of 13 · 300 pairs: docs/DATA-NOTES.md and docs/DEVPOST.md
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
