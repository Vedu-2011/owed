# MOCK JUDGES 6 — Global FinTech (Owed) — near-final entry

Made Wed Dec 23, 2026 by lane gf5 (job 190). No app code changed. FREEZE Thu Dec 24, 8 PM PT.

**Same method as round 5** (same 6 personas, same brief shape, pictures not page text), plus two new inputs: the demo video
v4 (2:17, his own voice, burned-in captions: 12 frames at 2, 8, 15, 25, 37, 50, 63, 76, 89, 102, 115, 130 s + his narration text)
and the new gallery (13 cards, renumbered) and thumbnail (1500x1000).

**One method change, on purpose: the site screenshots are of gf HEAD, not production.** Production (https://owed-ashen.vercel.app)
has not been redeployed since round 5: its page heights match round 5 to the pixel (home 9,405 px, /check 8,482 px, "Research · Owed ·
Owed" title), and gf is 76 commits / 29 app files ahead. Judging production again would only measure the write-up and cards. So I built
gf at 1bb7808 locally (`OWED_DATA=live next build` + `next start` on port 3035, stopped by port after) and shot the same 7 pages at 1440
and 375. Production shots were also taken for comparison. All images are outside the repo: `~/Hackathons/_data/owed/gf/gf5/mock6/`
(`local/` = judged set, top level = production, `video/`, `BRIEF.md`).

Judges (Sonnet subagents): A fintech engineer · B high-school student organizer (closest to the real judges) · C volunteer PTA / food-pantry
treasurer · D senior product designer · E consumer-protection lawyer turned data journalist · F professor of nonprofit finance (not averaged).

## Scores (1–10, real rubric names)

| Judge | Creativity & Innovation | Execution & Functionality | Practical Impact & Relevance | Presentation & Clarity | Avg |
|---|---|---|---|---|---|
| A fintech engineer | 7.0 | 7.5 | 6.5 | 7.5 | 7.13 |
| B student organizer | 7.5 | 8.0 | 7.5 | 7.0 | 7.50 |
| C treasurer | 7.5 | 8.0 | 8.0 | 7.0 | 7.63 |
| D product designer | 7.5 | 8.0 | 8.0 | 7.0 | 7.63 |
| E lawyer / journalist | 7.5 | 8.0 | 7.5 | 7.5 | 7.63 |
| **Average A–E** | **7.4** | **7.9** | **7.5** | **7.2** | **7.50** |
| F professor (not averaged) | 8.0 | 8.3 | 8.2 | 7.6 | 8.03 |

**Compared to round 5 (7.53: 7.5 / 8.0 / 7.7 / 6.9): −0.03, flat.** Presentation +0.3 (the lowest line moved up: thumbnail, nav,
one verdict box, card 12). Creativity −0.1, Execution −0.1, Impact −0.2. F 8.00 → 8.03.

The honest read:
- **The site fixes worked, and the video took the points back.** No judge repeated the round-5 site complaints (two Stop boxes, 8-link
  nav, Spanish header, stale card 03, 1280x720 thumbnail). But all 6 judges named the **video overlays** (big "$3,977,248.02 Confirmed"
  banner on top of the home page at 0–2 s, captions sitting on the UI they talk about), and the video is now part of Presentation.
- **Impact dipped** because three judges (A C F) did the math on the headline: one group is 39% of the $3.98M, and the "where money gets
  lost" page leads with one $1,528,861 payment (A E F). Both are disclosed, but not next to the big claim.
- **Every judge again said "top 3 plausible"; B, C, D, F said "probably yes", A and E said "top 5–10".** The two blockers they all named
  are things only Vedhanth can close: the "why" line and the video link.

## FIX #0 (not a judge fix, a submit blocker)
**Production is 76 commits behind gf.** The video, gallery and write-up all show the gf site (5-link nav, one verdict box, "Money near you"
in the hero). A judge who clicks owed-ashen.vercel.app today sees the round-5 site (8-link nav, two Stop boxes). The merge + production
deploy (planner, on Vedhanth's "merge") must happen before the Devpost is pasted. gf10's DEVPOST-FINAL-PACK already lists this as a
"before you paste" step; this round confirms it matters.

## Ranked fix list (only fixes that can land before Thu Dec 24, 8 PM PT)

| # | Fix | Where | Lane | Judges | Size |
|---|---|---|---|---|---|
| 1 | **Fill the two placeholders.** `[VEDHANTH: your 1–2 sentence why — a real person + a number]` (DEVPOST.md line 19) and `[VIDEO URL]` (Try-it links). Every judge's #1 or #3 fix; "a blank reads as unfinished". Live + repo links are already filled. | docs/gf/DEVPOST*.md | **Vedhanth** (why line + YouTube upload), then gf4 re-runs fill.ts | A B C D E F | 15 min |
| 2 | **Video: clear the overlays.** (a) 0–4 s: the "$3,977,248.02 Confirmed" banner sits on the home page and collides with the caption "This is a small church in Simi Valley" (f-002s). Make it a one-line top bar or drop it until the checker scene; better, open on the church's packet or /check while he says "small church" (C, D, E: the voice and picture do not match). (b) Captions cover the UI they describe at 25 s ("What you keep"), 37/63 s ("Before you sign anything"), 50 s, 89 s and 102 s (download buttons). Put captions on a solid strip below the page (scale the recording to ~88% height) so nothing is hidden. His voice track does not change: re-render only. | `_video/gf/make-video-v4.mjs` → v5 | gf10 | A B C D E F | 2 h |
| 3 | **Say "one payment" wherever the 38% / $1,528,861 shows up.** /insights tip 1 says "Why: $1,528,861 is in Commissions" as if it were a pattern (insights-d-04); card 10 leads with it. Rank the tips by number of payments (Accounts Payable: 149 payments, $540,099 is the common case) or add "(one payment to one group)". The video line "One single commission payment is 38%" already says it. Round-5 #9 second half. | lib/ui/insights.ts (tips), card 10 | gf2 (tip order) + gf10 (card) | A E F | 45 min |
| 4 | **Put the skew next to the big number on card 01 and in the write-up's first lines.** Card 01 says "Half are owed $1,450 or less" but not "one group holds $1,551,911 (39%); without it, $2,425,337 for 486 groups" (that line is on the home fold already). Add it to card 01's subline and to the Results table. | gallery-cards/01, DEVPOST.template.md | gf10 + gf4 | A C F | 30 min |
| 5 | **Re-shoot the verdict screenshot in the thumbnail and card 09.** Both show the OLD verdict (probate paragraph open, no "They want 25% … $197.13 more than the law allows" bullet). Live gf /check now has the bullets + a collapsed "One exception" line, which reads much better. Card 09's phone is also clipped at the top ("The law lets a finder…"), and cards 06, 07, 08 stop mid-sentence: crop at a card edge or fade the bottom. While re-making the thumbnail, change the chip "Winner, BUILD 4 ALL" to "Best Education & Social Impact, BUILD 4 ALL" (A E F: plain "Winner" can read as Grand Prize). Shoot from production after fix #0, or from a local `OWED_DATA=live` build of gf. | thumbnail.png/.jpg, gallery-cards/06–09 | gf10 | C D E F + me | 1–1.5 h |
| 6 | **One line on why this is fintech, at the top of the write-up.** A, B, E still call the fintech link "thin" or "implicit". Suggested (true to the app): "It checks a financial contract, a finder's fee, against California's 10% cap, flags the up-front-fee pattern the FTC calls a scam, and shows which kinds of payments leave nonprofit money with the State." Put it right under "Aiming for: Best Practical Impact." Also pick ONE prize in "Prize picks" to match the "Aiming for" line (playbook P13; D). | DEVPOST.template.md (+ TOP template) | gf4 | A B D E | 20 min |
| 7 | **Results table: shorter, plainer, and say who the reviewers are.** B, C, F: the accuracy row stacks 3 stats and 2 ranges. Keep "100 of 100 right, 0 wrong (two AI reviewers, not a person)" + "the list finds only part of the real matches, so $3.98M is a floor"; move the 287 arithmetic to card 12 (it is there) and DEVPOST-LONG. F: add that the reviewers were Claude models (same family that wrote the code) and give the pooled bound: 0 wrong in 287 decided pairs has a 95% upper limit of about 1.3% (Wilson). Also fix the "33 groups new since Dec 2" line, which C read as clashing with 469 → 487 (+18): per docs/DATA-NOTES.md line 250, 33 groups have State rows that are new since the Dec 2 file, while other groups left the Confirmed list because the IRS list or owner rows changed. Say "33 groups have new State rows; the net change is 469 → 487". | DEVPOST.template.md | gf4 | B C F | 30 min |
| 8 | **Recall v2 decision (planner).** gf6 job 180 landed a bigger blind recall check (2,046 pairs): **20.2%, 95% range 13.0% to 25.4%** (old: ~17%, 3.5% to 23.5%). Site, card 12, write-up and his narration still say ~17%. His voice says "about seventeen percent", so changing the headline would make the video disagree. Smallest safe change: keep ~17% where it is, and add one line on card 12, /research and the Results row: "A bigger second check (2,046 pairs) found about 1 in 5 (13% to 25%)." That also answers F (the 3.5% low end looked shaky). | card 12, /research strings, DEVPOST.template.md | planner decides → gf10 + gf2 + gf4 | F + me | 30 min |
| 9 | **/check on a phone: the verdict starts ~1,300 px down** (check-m-fold: the nav takes 2 rows, then an intro, two bold rule lines and the learning-only line come before the verdict). When the page opens with a filled example, add a "Jump to the verdict" link under the title, or move the two bold rule lines below the verdict. Keep both safety lines on the page (gf-rules #8). | app/check (intro block) | gf3 | C D | 30–45 min |
| 10 | Small, if time: drop "1,179 tests pass" from the write-up's built list (A B C: judges do not value it; card 03 keeps it). The empty right half of the dark band under the home hero (A B C). Spanish search placeholder still cut ("…o una c") at 1440. One "we" left on /method ("confirmed matches we checked", components/method/content.ts:152). | DEVPOST, /, /es, /method | gf4 + gf1 | A B C + me | 30 min |

Not fixes (keep as is): the honest limits (floor, recall, "two AI reviewers, not a person", probate line, "reported" for Oklahoma),
the narration's rounded numbers ("less than $1,500", "almost $4 million": both true, E and C noticed but the voice cannot change),
and the "Winner" badge on home/research (C said it could read as bragging; disclosed and allowed).

## What I saw myself (before the personas)

- **Home (gf):** nav is now 5 items (Find a group · Is this offer fair? · Where money gets lost · Claim help · More) + Español; the second
  "Search for your group" button is gone; the hero's right half now holds search + "Money near you". Hero says "confirmed, held by the
  State for 487 California nonprofits". The dark band below is still text-only on the left with an empty right half.
- **/check:** one Stop box with bullets and a source quote under each; probate is a collapsed "One exception" line. Math checks:
  25% of $1,314.20 = $328.55 → keep $985.65; cap $131.42 → keep $1,182.78; over the cap by $197.13. Reply writer and per-group box below.
- **/es:** header fits one row; the not-a-native-speaker note shows first.
- **/insights:** PayPal, PayPal Inc and Stripe are now "payments" and Aetna "health_plan" in public-data/live/insights.json (round-5 #9
  first half done). Tip 1 still leans on the single $1,528,861 payment (fix #3).
- **Thumbnail:** 1500x1000, tilted verdict, glow, top-left empty: passes THUMBNAIL-STANDARD now. Its screenshot is the old verdict (fix #5).
- **Video (contact sheet):** story order is good (church → offer → verdict → 487 groups → losses → letter scanner → phone → accuracy →
  Oklahoma → Spanish → what is new → end card with URL). The overlay problem is real in at least 6 of 12 frames (fix #2). The screens in the
  video are the gf site, not production (fix #0).
- **Baseline study** (analysis/baseline/REPORT.md, gf6 job 170) is on gf but not in the write-up yet (DEVPOST.md "TODO(baseline)"). Its
  line "Owed finds 112 more groups than a plain name search (29.9% more)" is a strong Execution point if the planner wants it; note its
  short answer says "$418,599.31" for the 112 missed groups while its table says "$637,265.29" for all missed properties. Both are right
  (REPORT.md line 31 explains), but quote the group figure with its label.

## Round-5 fix list: status on Dec 23 (gf 1bb7808)

| R5 # | Item | Status |
|---|---|---|
| 1 | Write-up placeholders | PARTLY: live + repo links filled; "why" line + video URL OPEN → #1 |
| 2 | Explain 287 decided pairs | DONE (card 12 + Results row) |
| 3 | /check one verdict box | DONE (one box, bullets, collapsed probate). "Example" label not checked |
| 4 | Home repeats + nav | DONE (5-item nav, duplicate button gone, hero right half filled). Lower band right half still empty → #10 |
| 5 | Thumbnail standard | DONE (1500x1000, tilted, glow); stale screenshot + chip → #5 |
| 6 | Card bugs | PARTLY: cards renumbered and old bugs gone; card 09 clipped, 06–08 cut mid-sentence → #5 |
| 7 | Rows vs properties, two baselines | PARTLY: card 03 names both State files; "33 groups new" still confuses → #7 |
| 8 | Hedge next to big number | DONE (hero "confirmed", thumbnail "Confirmed matches only", /check first screen has the learning-only line) |
| 9 | Insights "Other" + "one payment" | PARTLY: holder kinds DONE; tip 1 still treats one payment as a pattern → #3 |
| 10 | One ratio | DONE enough: /research labels 26× as raw rates, card 11 says odds ratio 22 (B still calls it jargon) |
| 11 | "we" → "I" | DONE on home, /insights, /extension; one left on /method → #10 |
| 12 | Spanish header | DONE (one row at 1440) |
| 13 | Extension zip note | DONE ("not in the Chrome Web Store", load unpacked) |
| 14 | Gallery order | DONE (what is new = 03, extension = 05) |
| 15 | YOLO bucket, duplicate title | Title DONE ("Research · Owed"); YOLO bucket NOT CHECKED |

## What the judges liked (said by 3 or more)

- **The offer checker verdict**: blunt "Stop", the dollars you keep, the law quoted with a source link, sample offers, the reply writer (all 6).
- **Honesty**: floor, recall range, "two AI reviewers, not a person", "reported" for Oklahoma, card 03's before/after (all 6).
- **Thumbnail + card 01** read in seconds (A B D F); **the claim packet** for a real church (C E); **his own voice** and the church story (A B C).

## Where judges disagreed

| Topic | One side | Other side | My call |
|---|---|---|---|
| Is it fintech? | A, E: thin (no payments, no lending) | C, F: fee caps + fraud check is clearly finance | One sentence in the write-up (#6). Don't change the product. |
| Video first 10 s | B, F: real person + number right away, works | C, D, E: picture (home page + banner) doesn't match "small church" | Open on the church (#2a). Cheap, voice unchanged. |
| Recall wording | F: "recall" is circular, call it a lower-bound proxy | A: the 7× range makes "~17%" look falsely exact | Add the v2 check line (#8); keep "floor". |
| Cards 10–12 | B, C: stat walls, jargon | F: the most original part | Keep; plain headline first on each (#3, #7). |

## Notes for the planner

- Suggested jobs: **Vedhanth** #1 (why line, YouTube upload) · **gf10** #2 (video v5 re-render), #5 (thumbnail + cards 06–09), card parts of #3 #4 #8 ·
  **gf4** #4 #6 #7 #10 text + fill.ts · **gf2** #3 tip order, #8 /research line · **gf3** #9 · **gf1** #10 small UI.
- #0 (deploy gf to production on "merge") gates fix #5's screenshots if they are shot from production.
- A round 7 is not worth it before the freeze; the remaining points are in the video and two placeholders, which this list already names.
