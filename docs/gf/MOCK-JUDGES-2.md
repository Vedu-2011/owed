# Mock judges, round 2 (Dec 17, 2026)

Five fresh AI personas read planner notes (private) and the Devpost text, then checked the BUILT pages
(`next build && next start -p 3034`, OWED_DATA=live, Dec 16 data). They used curl, so they did not run JavaScript.
These are AI judges, not people. Scores are 1–10.

## Averages

| Judge | Creativity | Execution | Impact | Presentation |
|---|---|---|---|---|
| A fintech engineer | 6 | 6 | 7 | 6 |
| B nonprofit treasurer | 6 | 7 | 7 | 5 |
| C student organizer | 6 | 7 | 7 | 5 |
| D data journalist | 6 | 7 | 6 | 6 |
| E consumer-protection lawyer | 7 | 7 | 7 | 8 |
| **Average** | **6.2** | **6.8** | **6.8** | **6.0** |

Overall average 6.45 of 10. Weakest: Presentation (6.0) and Creativity (6.2).

## Ranked fix list (all five judges, merged)

| # | Fix | Lane | Said by |
|---|---|---|---|
| 1 | `/check?amount=…&fee=…` opens an empty form. The verdict only shows after pressing the button. Make the link run the check and show the verdict in the page (and without JavaScript). Demo links in the Devpost and video depend on it. | gf3 | A, B, C, E |
| 2 | `/method` "two files" box still shows Dec 2 numbers (3,898,892 rows, 204,755 groups, 284,440 rows) and "638 tests". Read it from pipeline.json so it matches the Dec 16 and Dec 7 files. | gf1 | A, D |
| 3 | Devpost still has 3 placeholders: live URL, repo URL, video URL. | gf4 (Vedhanth supplies the links) | A, B, C, D, E |
| 4 | Home page hides the new checker. Add a "New: is this offer fair?" button next to the big number. | gf1 | A, B, C |
| 5 | Holder kinds: Elevance, Aetna, Kaiser, Health Net, Stancorp sit in "Other"; PayPal and Stripe too. "Other" is 85% of dollars. The "Payroll and vendors $0" row is empty. Reclassify and hide empty rows. | gf2 (rows: gf1) | A, B, C, D |
| 6 | Check wording: "breaks the rules" and "not valid" read as legal findings. Use "appears to break". Move the probate caveat next to the verdict. `saysState` cites a quote about SCO investigators, not finders. Say "Never pay upfront" where it is wrong to say "never pay anyone". Spanish page repeats the English safety line. | gf3 | E |
| 7 | Home page "0.46% proven" line reads like a recovery rate. The $873M is mostly company-style names. Move it down or caveat it. | gf1 | B, D |
| 8 | Test count disagrees: 706 (Devpost) vs 638 (pipeline.json, /method). One source needed. | gf1/gf2 | A, D |
| 9 | The 100-of-100 blind check has no entry in `bench/results.json`. Add it or cite where it is saved. | gf2 | A, D |
| 10 | Devpost is long and dense. Shorten, say the checker first, plain words ("finder" needs one plain line). | gf4 | B, C, D |
| 11 | `/insights` says "Counted by code on December 18" but today is Dec 17. Median shown as $1,451 on the home page, $1,450 in the text. | gf1 | A, D |

## What the judges liked
- The honest numbers: 39% in one group, the total without it, the held-back groups.
- `/org/770039617`: State record next to IRS record, "Same" on every row.
- `/claim`, the Spanish pages, the safety lines on every page.
- The Devpost leads with what is new and discloses AI use and the look-alike repo.

## Per-persona top 3 (short)
- **A (gf3, gf1/gf2, gf4):** server-render the verdict; regenerate /method; fill URLs, test count, add "New" block on home.
- **B (gf3, gf1, gf4):** pre-fill and run /check, "Try an example"; cut jargon on home and /insights; simplify Devpost.
- **C (gf3, gf1, gf4):** same deep-link fix; home call to action; cut Devpost to about 600 words and drop "bad finder".
- **D (gf1, gf2, gf4):** /method from pipeline.json; reclassify holders; one test count, cite the 100-pair check.
- **E (gf3, gf3, gf4):** fix saysState source and soften verdict words; read URL params; say the checker is rule-based, not legal advice.

## What gf4 did about it now (docs only)
- Devpost text and paste: the three links stay as placeholders on purpose until Vedhanth gives them.
- Test count in the Devpost comes from `docs/gf/run-facts.json`; it is updated after the last full run (see handoff).
- Other fixes are in other lanes. Asks are on BOARD ("FOR gf1 / gf2 / gf3").
