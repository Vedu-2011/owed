# MOCK JUDGES 5 — Global FinTech (Owed) — visual round

Made Tue Dec 22, 2026 by lane gf5 (job 150). No app code changed.

**What is new this round:** the judges saw PICTURES, not just page text. I took screenshots of the live site
(https://owed-ashen.vercel.app, production, Dec 22) at 1440 and 375 for 7 pages: `/`, `/check` with the worked example
(`?amount=1314.20&org=770039617&fee=25&upfront=1`), `/check/packet?org=770039617`, `/insights`, `/research`, `/extension`, `/es`.
Each judge got the first screens, the full pages cut into tiles, phone contact sheets, all 13 gallery cards, `thumbnail.png`
and `docs/gf/DEVPOST.md`. Screenshots are outside the repo: `~/Hackathons/_data/owed/gf/gf5/mock5/` (folds, `tiles/`, `sheets/`, `BRIEF.md`).

Judges: 5 fresh Sonnet personas (A–E) + 1 professor (F, left out of the average, same as round 4).
A = fintech engineer · B = high-school student organizer (closest to the real judges, see planner notes (private)) · C = volunteer PTA / food-pantry
treasurer · D = senior product designer · E = consumer-protection lawyer turned data journalist · F = professor of nonprofit finance.

## Scores (1–10, real rubric names)

| Judge | Creativity & Innovation | Execution & Functionality | Practical Impact & Relevance | Presentation & Clarity | Avg |
|---|---|---|---|---|---|
| A fintech engineer | 7.0 | 7.5 | 6.5 | 7.0 | 7.00 |
| B student organizer | 7.5 | 8.5 | 7.5 | 7.5 | 7.75 |
| C treasurer | 7.5 | 8.0 | 8.0 | 6.5 | 7.50 |
| D product designer | 7.5 | 8.0 | 8.0 | 6.5 | 7.50 |
| E lawyer / journalist | 8.0 | 8.0 | 8.5 | 7.0 | 7.88 |
| **Average A–E** | **7.5** | **8.0** | **7.7** | **6.9** | **7.53** |
| F professor (not averaged) | 8.0 | 7.5 | 8.0 | 8.5 | 8.00 |

**Compared to round 4 (6.76: 6.3 / 7.4 / 7.0 / 6.3): +0.77 overall.** Creativity +1.2, Execution +0.6, Impact +0.7, Presentation +0.6.

Read this carefully: the judges changed (new personas) and the method changed (pictures, not text). So part of the jump is the method,
not the app. The honest takeaway:
- **Presentation is still the lowest line (6.9)**, now measured from real screens instead of guessed. Two judges (C, D) gave it 6.5.
- Every judge said "top 3 is plausible", none said "sure". A and B think a more obviously "fintech" entry could beat it.
- My own visual read (section "What I saw") is harsher on presentation than the personas. I would put Presentation at about 6.5.

## Ranked fix list (do these before the G3 gate, Thu Dec 24; FREEZE Thu Dec 24 8 PM PT)

| # | Fix | Where | Lane | Judges | Size |
|---|---|---|---|---|---|
| 1 | **Fill the write-up placeholders.** Line 17 `[VEDHANTH: your 1–2 sentence why…]` and lines 87–89 `<LIVE URL…>`, `<REPO URL or none>`, `<VIDEO URL>`. The repo `github.com/Vedu-2011/owed` is PUBLIC now (checked Dec 22), so the repo line can be filled. Same placeholder is in DEVPOST-PASTE.md and DEVPOST-LONG.md. | docs/gf/DEVPOST*.md | **Vedhanth** (why line) + gf4 (links) | A B C D E F (all 6) | 10 min |
| 2 | **Explain "287 decided pairs, 0 wrong".** Every judge who read card 10 next to the write-up ("100 of 100" + "147 of 150") thought the numbers disagree. Source: docs/VALIDATION.md line 39: 287 = 147 + 100 + 40 decided pairs; the 3 of 150 not counted were "Can't tell", not wrong. Add that one line to card 10 and to the write-up's Results row. (Round-4 #4, still open.) | gallery-cards/10, DEVPOST.md line 32 | gf10 (card) + gf4 (text) | A B C E F | 20 min |
| 3 | **/check verdict: one box, not two.** Two "Stop" boxes in a row, the "may not charge this much" idea said twice, and "Print your claim kit for this group" twice in a row. Merge into one verdict box with bullets; put the probate note on one collapsed "One exception" line. Label a pre-filled verdict "Example" so a treasurer knows it is not their result. Green verdict: say "Nothing I checked breaks the rules" (E: §1582 has other conditions the checker does not test). | /check (check-d-fold, check-m-sheet1) | gf3 | A B C D E | 1–2 h |
| 4 | **Home: cut repeats and the nav.** Nav has 8 links + Español (playbook max 4); on a phone it takes 3 rows (~196px), on /es 4 rows. Keep 4 (Find a group · Is this offer fair? · Where money gets lost · Claim help) + "More" / footer. Remove the second "Search for your group" button (duplicates the box), the 3 link cards that repeat the nav, the second "Claiming is free…" bar, and the "Treasurer? Start here" card that sits right above the "Treasurer: start here" section. Fill or remove the empty right half of the desktop hero. | / and every header (home-d-fold, home-m-fold, card 07) | gf1 | B C D + me | 2–3 h |
| 5 | **Thumbnail fails THUMBNAIL-STANDARD.** It is 1280x720 (rule: 1500x1000) with no tilted live screenshot and no glow. Rebuild with the generator in `_coord/design/thumbnails/generator/`: $3,977,248 + a tilted /check verdict screenshot, top-left corner empty. | docs/gf/thumbnail.png | gf10 | D + me | 1 h |
| 6 | **Card bugs.** 09: "0.11% of groups reporting no income do" is a broken sentence → "…have Confirmed money"; also reword the headline so it leads with the ~$500 floor (F). 13: the ProPublica screenshot is clipped on the right ("browse n…", "to cc…"). 03: verdict text "What you told me breaks California's rules" is stale; live says "This fee is over California's 10% limit". 04: orange vertical edge lines on the screenshot frame. 06/07: phone screens too small to read; one bigger phone each. | gallery-cards/03,04,06,07,09,13 | gf10 | B C D E F + me | 1–2 h |
| 7 | **Rows vs properties, and two "new since" baselines.** Card 02 says 3,938,391 rows; home says 3,397,770 properties. Both are right (rows vs distinct properties) but say so on both. Write-up line 65 says "33 groups and $168,848.71 new since Dec 2"; card 12 shows 469 → 487 groups ($3,674,775.50 → $3,977,248.02, since BUILD 4 ALL). Name the baseline on each. | card 02, home, card 12, DEVPOST.md | gf10 + gf4 | A E | 30 min |
| 8 | **Put the hedge next to the big number.** Hero, tagline and thumbnail say "$3,977,248 the State is holding for 487 nonprofits" as plain fact; "Confirmed only, a floor" is in small text lower down. Add "confirmed" to the hero line and one "For learning and checking only" line on the first screen of /check and /research (E: not visible on those folds). | /, thumbnail, /check, /research | gf1 | A C E | 30 min |
| 9 | **Insights: PayPal, Stripe and Aetna are filed as "Other".** PAYPAL (53 groups, $280,117), PAYPAL INC (37, $55,434), STRIPE INC (7, $55,069) and AETNA INC (3, $68,982) sit under "Other" while "Payment companies" and "Health plans" kinds exist. A fintech judge sees this first. Also lead the insights hero with the count view ("Accounts payable, 149 of 782 payments") and call the $1,528,861 commission "one payment", not "lost". (Round-4 #12, still open.) | /insights, analysis holder-kind rules | gf2 | A E + me | 1 h |
| 10 | **One ratio, and say what drives it.** /research says "about 26× as likely"; card 09 says adjusted odds ratio 22. Pick one or label both (raw vs adjusted). Move "the file only lists payments of about $500 and up" right under finding 1. Add one sentence saying how "real matches I can find" (recall ~17%) was sampled. | /research, card 09 | gf2 (numbers) + gf4 (text) | B F | 45 min |
| 11 | **"we" → "I".** Still on live pages: home "confirmed matches we checked", "we didn't count it", "We show you the 3 steps"; /insights "We sorted…", "We don't guess"; /extension "we could not save"; /ok (card 11) "so we say 'reported'". (Reply letters on /check can keep "we": the treasurer is speaking.) | /, /insights, /extension, /ok, card 11 | gf1 | me | 30 min |
| 12 | **Spanish header at 1440 wraps to 2 rows and the search placeholder is cut ("…o una c").** Commit ed24e99 chose wrap over overflow; judges read it as messy. Fixing #4 (4-link nav) solves it. | /es (es-d-fold) | gf1 | A B C D | with #4 |
| 13 | **Extension is a zip.** Say "Not in the Chrome Web Store yet; load it unpacked in 2 minutes" right by the download button so it does not look risky next to scam warnings. | /extension, card 13 | gf1 | A C E | 10 min |
| 14 | **Gallery order.** Move card 12 (what is new for this competition, a rules question) to position 2 or 3, and card 13 (extension) up to about 5. | GALLERY-CARDS.md upload order | gf10 | B | 5 min |
| 15 | Small: YOLO FOOD BANK at $2,000 listed under "small ones … less than $2,000" while the bucket counts it in $2,000–$10,000 (round-4 #10, still open). Duplicate page title "Research · Owed · Owed". | /, /research | gf1 | me | 15 min |

Not a fix, keep as is: the honest limits (floor, ~17% recall, "two blind AI reviewers, not a person", probate caveat). Every judge
named the honesty as a top strength.

## What I saw myself (before the personas)

- **Home (9,405px desktop, 16,282px phone).** Strong hero number and two clear buttons. Then too much: the dark green band still holds
  about 7 numbers (round-4 #2 only partly done), and the page uses 3-up card grids twice and a 2x3 grid (DESIGN RULE bans card grids).
- **/check (8,482px).** The verdict is right and the math checks: 25% of $1,314.20 = $328.55, cap $131.42, over by $197.13, you keep
  $985.65 vs $1,314.20 free. The rules table with sources is there (round-4 #11 done on the page). The repeats are the problem (#3).
- **/check/packet.** Clean and print-like: SOMIS CHRISTIAN COMMUNITY CHURCH, EIN 770039617, State ID 958044643, $1,314.20 from
  CALIFORNIA NATIONAL BANK, checklist, 3 steps, DRAFT board note, both disclaimers.
- **/insights.** The holder "Other" bucket (#9). Home says 39% (one group, $1,551,911) and insights says 38% (one payment); both are right
  and already explained in round 4, but judge E still tripped on "group" vs "holder".
- **/research (10,830px).** Leads with "The short version" (round-4 #8 done). Count reconciliation bullets are there. Still very long.
- **/extension.** Real ProPublica screenshot (EFF, $825.70, THOMSON REUTERS). Good. Uses "we" once.
- **/es.** The not-a-native-speaker note shows (round-4 #7 done on home). Header takes 4 rows on a phone.
- **Cards.** Consistent palette and footer. 01 and 08–10 are text and number tiles only, no picture (B wanted a mini chart). Card 02 mixes
  rows and properties (#7). Card 03 is stale (#6).

## Round-4 fix list: status on Dec 22

| R4 # | Item | Status |
|---|---|---|
| 1 | /data 404 | DONE (production /data now redirects, 307) |
| 2 | Too many numbers on home | PARTLY (green band still ~7 numbers) |
| 3 | 487 / 493 and 806 / 782 mismatches | DONE on /research (reconciled in bullets) |
| 4 | Validation counts | OPEN → fix #2 above |
| 5 | Devpost dense | PARTLY (Try-it box + results table added; still paper-like for B and C) |
| 6 | /check wording | PARTLY (probate in verdict; repeats remain → #3) |
| 7 | Spanish note | DONE on /es home |
| 8 | Research wall of tables | DONE ("short version" box first) |
| 9 | $397,725 ceiling | DONE (worded "a ceiling, not savings"; D and E called it honest) |
| 10 | /ok footer date + $2,000 bucket | $2,000 bucket OPEN → #15; /ok footer NOT CHECKED this round |
| 11 | Rule table | DONE on /check |
| 12 | Holder kinds "Other" | OPEN → #9 |
| 13 | Repo private | DONE (repo is PUBLIC); write-up still says `<REPO URL or none>` → #1 |
| 14 | Human labels / kappa | OPEN (F: a human gold-standard sample is the paper's critical path; not doable by freeze) |

## What the judges liked (said by 3 or more)

- **The offer checker verdict** with the law quoted, "what you keep" in dollars, one-click sample offers and the reply writer (all 6).
- **Honesty**: "a floor", ~17% recall with its range, "not the State", AI reviewers named as AI, the before/after card 12 (all 6).
- **The thumbnail and card 01** read in 5 seconds (A B C D), even though the thumbnail misses the standard (#5).
- **The claim packet** with real State IDs (A C E) and the **extension on a real ProPublica page** (B C D E).
- F (professor): the reproducibility pack (hashes, codebook, fixed seed) and the "weak test, cannot rule out a moderate effect" wording.

## Where judges disagreed

| Topic | One side | Other side | My call |
|---|---|---|---|
| Is it "fintech"? | A, B: consumer protection + civic data, thin fintech | E, C, D: finance relevance is clearer than most | Lead the write-up with the fee-cap / scam check (planner notes (private), point 3). gf4 can add one line: "a fee and fraud check for unclaimed-money finders". |
| Research cards 08–10 | B: jargon ("odds ratio", "recall"), feels like an add-on | F: the most original part | Keep them, but plain words on the cards (B's wording: "about 22 times as likely"). |
| Winner badge on every page | C: reads as bragging in a stressful moment | others did not mention it | Keep on home and /research, drop from /check and /packet if gf1 has time. Low priority. |
| Headline size | A: $3.98M is small and 39% is one group | D, E: it is honest and consistent | Keep the number; add "confirmed" (#8). The "without the biggest group: $2,425,337" line is already on home. |

## Notes for the planner (BOARD asks)

- Only **13** gallery cards exist (the job said 15). I judged the 13.
- The "Winner: Best Education & Social Impact, BUILD 4 ALL" badge matches BUILD 4 ALL/docs and every gf write-up. I did not re-open the
  live BUILD 4 ALL winners page this round.
- Suggested jobs: gf4 (#1 links, #2 text, #7 text, #10 text) · gf10 (#2 card, #5, #6, #7 cards, #14) · gf1 (#4, #8, #11, #12, #13, #15)
  · gf3 (#3) · gf2 (#9, #10 numbers). Vedhanth: the one "why" line in #1.
- A round 6 after these land should re-use the same 6 persona briefs (mock5/BRIEF.md) and the same screenshot setup, so the score change is the app, not the method.
