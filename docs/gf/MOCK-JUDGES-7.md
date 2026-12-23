# MOCK JUDGES 7 — Global FinTech (Owed) — the redesigned home page

Made Wed Dec 23, 2026 by lane gf5 (job 220) on the Mac mini. No app code changed. FREEZE Thu Dec 24, 8 PM PT.

**Same method as round 6**: same 6 personas (Sonnet subagents), real rubric, pictures not page text. They did not see earlier scores or my notes.
Pictures come from a local production build of gf at 1d84a60 (`OWED_DATA=live next build`, `next start` on port 3035, stopped by port after),
because production is not updated until the planner's deploy. **New this round:** home scroll story (20 desktop + 12 phone frames) and the
action flow (type "somis" → card → claim kit). Also judged: 13 cards, thumbnail, DEVPOST.md, 12 frames of video v4 plus its narration text.
Video v5 does not exist yet (gf10 job 220 has not run). Nobody watched or heard the video play.

Pictures and full answers stay on the mini: `~/Hackathons/_data/owed/gf/gf5/mock7/` (`local/`, `tiles/`, `sheets/`, `video/`, `answers/`, `BRIEF.md`).

Judges: A fintech engineer · B high-school student organizer (closest to the real judges) · C volunteer PTA / food-pantry treasurer ·
D senior product designer · E consumer-protection lawyer turned data journalist · F professor of nonprofit finance (not averaged).

## Scores (1–10, real rubric names)

| Judge | Creativity & Innovation | Execution & Functionality | Practical Impact & Relevance | Presentation & Clarity | Avg |
|---|---|---|---|---|---|
| A fintech engineer | 8.0 | 7.5 | 7.5 | 7.0 | 7.50 |
| B student organizer | 7.5 | 7.5 | 8.0 | 6.5 | 7.38 |
| C treasurer | 7.5 | 7.5 | 7.5 | 7.0 | 7.38 |
| D product designer | 7.5 | 7.5 | 7.5 | 6.5 | 7.25 |
| E lawyer / journalist | 7.5 | 8.0 | 7.5 | 6.5 | 7.38 |
| **Average A–E** | **7.6** | **7.6** | **7.6** | **6.7** | **7.38** |
| F professor (not averaged) | 8.0 | 8.0 | 7.5 | 7.5 | 7.75 |

| Round | Creativity | Execution | Impact | Presentation | A–E | F |
|---|---|---|---|---|---|---|
| 5 | 7.5 | 8.0 | 7.7 | 6.9 | 7.53 | 8.00 |
| 6 | 7.4 | 7.9 | 7.5 | 7.2 | 7.50 | 8.03 |
| **7** | **7.6** | **7.6** | **7.6** | **6.7** | **7.38** | **7.75** |

**7.50 → 7.38, down 0.12.** Creativity +0.2, Impact +0.1, Execution −0.3, Presentation −0.5.

The honest read:
- **0.12 is small, and may be noise.** These are 5 AI personas, each run once. I did not measure how much a repeat run moves. The reasons they
  give are worth more than the number.
- **The site moved ahead and the rest did not follow.** All 6 judges said the video opening shows a different or older home page, or that its
  overlays cover the page. That is the biggest group of Presentation complaints.
- **The action flow is the best new thing.** All 6 praised or cited type a name → amount → State ID → claim kit. The video never shows it.
- **All 6 said top 3 of about 40 is likely; most tied it to filling the placeholder.** A, B, D, E and F also said the same thing is missing: nobody is
  shown using Owed or getting money back.

## FIX #0 (planner): deploy gf
Production still has the old home page (checked by curl at about 4:30 AM: the new hero is not there). Everything below assumes gf goes live.

## Ranked fix list (only fixes that can land before Thu Dec 24, 8 PM PT)

Sizes are guesses. I checked each one against the files; "Judges" lists who raised it.

| # | Fix | Where | Lane | Judges | Size |
|---|---|---|---|---|---|
| 1 | **Fill or delete the "why" placeholder, and add the video link.** `[VEDHANTH: your 1–2 sentence why…]` is inside the part that gets pasted (DEVPOST.md line 21). If there is no line by the freeze, delete it: no line beats a blank. Video link is line 89. | DEVPOST-TOP.template.md:9, then `node docs/gf/fill.ts`, then `node scripts/gf/final-pack.mjs --check-links` (the paste pack is a separate file) | **Vedhanth**, then gf4 | A B C D E F | 15 min |
| 2 | **Video v5: show the new site and the action flow.** Same voice track. (a) 0–4 s: open on the Somis card, not the statewide total, while he says "a small church". (b) Over "I built Owed so they can find it, for free", show type "somis" → card → claim kit. (c) Put captions in a solid band under a smaller page, and drop the "$3,977,248.02 Confirmed" banner. Record from the deployed gf site. | gf10 job 220 | gf10 | A B C D E F | 2–3 h |
| 3 | **Label the 25% offer as an example, everywhere.** His voice says "a finder just offered" about a real, named church. The thumbnail says "made-up offer"; the video, card 04 and the Try-it link's filled page do not. Add an on-screen chip "Example offer, made up" for the whole offer scene, the same words on card 04, and `&ex=1` on the Try-it link: that already turns on the "made-up offer" badge, so no app change is needed. Best: he re-records one line, "Say a finder offers to get it back, for twenty-five percent." | video v5, card 04, DEVPOST-TOP.template.md:16 | gf10 + gf4; Vedhanth if he re-records | A E | 45 min |
| 4 | **Make the claim kit and the claim page agree about papers.** The kit says "I can't tell you what is on it"; the claim page and home list photo ID, a board resolution and proof of EIN. Show the same `NEEDS` list in the kit with its `NEEDS_NOTE` ("The State's email tells you the exact papers"). **Careful:** docs/CLAIM.md says this list comes from a 2018 State guide that is no longer at its link, so title it "Papers you may be asked for" and say it is from an older guide. English and Spanish. Keep the claimit.ca.gov line: tests/check/kit.test.ts needs it. | lib/check/kit.ts, components/claim/content.ts | gf3 | A B C E F | 45 min |
| 5 | **Stop saying "never claimed", and say how much has a claim started.** 135 Confirmed payments, $753,010.61, already have a claim started; $3,224,237.41 does not (I added these up from public-data/live/orgs). Change "for 487 nonprofits that never claimed it" to "for 487 nonprofits" (it is in the captions for card 01 and write-up picture 01). Add one line to the write-up: "$753,010.61 of it already has a claim started." The headline number itself is right: the State still holds it. | The sources, not the generated .md files: scripts/gallery-cards/render.ts:156, scripts/writeup-pictures/shoot.ts:71, write-up templates; then re-run them and final-pack.mjs | gf4 + gf10 | A E F | 30 min |
| 6 | **Re-shoot the write-up pictures.** `docs/gf/writeup/01-home.png` shows the old 8-link nav, and `02-check-verdict.png` shows the old three-box verdict. Both are from Dec 19 and sit in the pasted text. Re-shoot all 5 from the deployed site; 01 should be the new hero or the Somis card. | docs/gf/writeup/ | gf10 | me | 45 min |
| 7 | **State one match rule.** The code (engine/decide.ts:193, engine/score.ts:80) needs the name, the town, **and** the ZIP code or street. Home leaves out the ZIP/street part, /insights leaves out the town, and /method says "Street addresses are not compared" (false) and that the ZIP must match. Use everywhere: "Confirmed means the name matched, the town matched, and the ZIP code or street matched too." | components/home/story-strings.ts:25 and :37, lib/ui/insights-strings.ts:53 (+ Spanish), components/method/content.ts:143 and :151, components/method/es.ts | gf1 | A B C D E F; /method: reviewer | 30 min |
| 8 | **Fix "I checked" and "proven".** "Confirmed matches I checked by name and town" reads as if he hand-checked each one. Say "matches my code confirmed by name and address". Spanish says "revisamos" (we). Change "Owed has proven that … belongs to nonprofits" to "Owed has matched … to nonprofits". | lib/ui/strings.ts:57 and :104, components/method/content.ts:152 (still "we checked") and es.ts:80, lib/ui/scale-line.ts:55 | gf1 | A B C D F | 20 min |
| 9 | **Home hero polish.** (a) Move the gold line below the commas. (b) Coins cover the "A typical find" label: move them off it. (c) After typing, the church's name is cut with "…" and its lines look jagged. (d) On a 900 px high laptop the answer card starts at the bottom edge: scroll it into view after a pick or search (respect reduced motion). | home hero, action card | gf1 / ui2 | B C D | 1–1.5 h |
| 10 | **Write-up wording.** (a) "for small nonprofits" → "for nonprofits, many owed small amounts" (the list includes Kaiser and USC). (b) "less than $1,450" → "$1,450 or less": 243 of 487 are under it, so "half" needs "or less". (c) Put the church paragraph above the prize and award lines. (d) Lead recall with the bigger check: "about 1 in 5 (13% to 25%)", with the first check after it. (e) "Prize picks" names two prizes, "Aiming for" names one: match them. (f) Say what question the Orth quote answers, or cut it. (g) "gets the money back without a finder" → "helps the group claim it without a finder". No one has reported getting money back. | write-up templates | gf4 | A B D E F + me | 45 min |
| 11 | **Cards 10, 11, 12.** Card 11: the headline says the $500 cutoff is why small groups barely show, but the research page says it is only part of it. Use "Big groups show up far more often than small ones", and "about 22 times the odds" for "adjusted odds ratio". Card 11 also says "reporting no income": use "no income on their latest return". Card 10: drop 39.2% and the range. Card 12: add the second check (20.2%), move "287 = 147 + 100 + 40" off the card. | gallery-cards 10–12 | gf10 | A B C D E F | 45 min |
| 12 | **Say Oklahoma is also top-heavy.** One hospital is $271,794.46 of $387,614.27 (70%). Add it to the write-up row and card 13. | write-up, card 13 | gf4 + gf10 | A F | 10 min |
| 13 | **If time: shorten the home page.** It is 15,325 px tall on desktop (9,405 in round 5). Cut "Look inside" (its clips repeat other sections) before touching anything else. Skip this if the QA gate has already passed. | home story | gf1 | C D | 45 min |

**If only four things land: #1, #2, #3, #4.**

**Bigger than any fix, and only a person can do it:** ask one real treasurer to try Owed and say what happened (with permission to quote). A, B, D, E and F
all named this gap. Do not write that anyone used it unless they did.

Not fixes: the honest limits, the rounded numbers in his narration, and "seventeen percent" in his voice (true for the first check). An on-screen note
"of the real matches I can find; a bigger check found about 1 in 5" covers what E and F missed there.

## What I saw myself (before reading any scores)

- **Home hero:** much stronger. One giant number, one search, 5-item nav, and the Spanish version fits. Flaws are in #9.
- **Action flow:** worked at 1440 and 375. The card gives the amount, State ID with a copy button, the kit and the ClaimIt link.
- **Pages:** 7 pages at 2 widths, no sideways scroll, no page or console errors seen.
- **Two looks:** the home page now uses a heavy condensed sans. Inner pages, cards, thumbnail and video use a serif. Not worth changing before the freeze.
- **Empty space:** the right half of some home sections, such as the dark facts band, is still empty.
- **Small wording:** /insights says "the name didn't tell us" (lib/ui/insights-strings.ts:57); it should be "me".
- **Math:** the checker's sums are right: $328.55 fee, $985.65 kept, $131.42 cap, $197.13 over.

## Round-6 fix list: status on gf 1d84a60

| R6 # | Item | Status |
|---|---|---|
| 0 | Deploy gf | OPEN, planned after Wed 1 PM PT |
| 1 | Why line, video link | OPEN → #1 |
| 2 | Video overlays | OPEN, now also the old home page → #2 |
| 3 | "One payment" wording | DONE (site and card 10) |
| 4 | Skew next to the big number | DONE (card 01 and write-up) |
| 5 | Thumbnail and card 09 verdict, prize chip | DONE. D still finds the thumbnail's screenshot hard to read when small |
| 6 | Why this is fintech; one prize | PARTLY: the line is in; "Prize picks" still names two → #10e |
| 7 | Shorter Results table | PARTLY: accuracy row is short; the floor row is now the long one → #10d |
| 8 | Second recall check | PARTLY: on /research and in the write-up; not on card 12 or home → #11 |
| 9 | /check verdict first on a phone | DONE |
| 10 | Small items | PARTLY: test count is out of the write-up and the Spanish placeholder fits; the dark band is still half empty and /method:152 still says "we checked" → #8 |

## What the judges liked (said by 3 or more)

- **The "Stop" verdict:** what you keep, what the law allows, and the source beside it (A to E).
- **Search → card → claim kit**, on a phone too (all 6).
- **Honest limits:** floor, AI reviewers, one group holding 39% (all 6).

## Where judges disagreed

| Topic | One side | Other side | My call |
|---|---|---|---|
| The offer in the video | A, E: an invented event about a real church is a trust problem | B, C, D, F did not raise it | Fix it (#3). It names a real church, so fairness matters more than the vote. |
| Recall number | F, A: lead with one, F prefers the bigger check | C: minor, already explained | Lead with the bigger check in text; keep his voice as is. |
| Thumbnail | D: replace the screenshot with one big line | No one else asked | Leave it. |
| Is it fintech? | A: yes, consumer protection and compliance | No one said no | Settled. The round-6 line may have helped. |

## Notes for the planner

- **Order matters:** deploy first, then #6 and #2, because both need shots of the live site. #7, #8 and #9 change the home page, so land them before
  those shots if you can.
- **gf2 is running the QA gate on the same tip.** Fixes #4, #7, #8, #9 and #13 change app files, so they need a new GO on the new commit.
- **By lane:** gf10 #2 #6 #11 (and parts of #3 #5 #12) · gf4 #10 (and parts of #1 #3 #5 #12) · gf3 #4 · gf1 #7 #8 #9 #13 · Vedhanth #1.
- Not run in this job: vitest, tsc, lint, axe, Lighthouse, and any full check of production.
