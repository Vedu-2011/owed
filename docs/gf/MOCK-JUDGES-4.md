# Mock judges, round 4 (Dec 19, 2026)

Six fresh AI personas (not people) read the LIVE production site (https://owed-ashen.vercel.app, checked 11:21 AM PT after the gf merge; /checkup is live), the Devpost text, the paper and the round 3 file.
They read page text only (curl, no JavaScript). Persona F is a nonprofit-finance professor, NOT an event judge, and is left out of the averages. Scores 1-10. Round 3 average was 6.6.

## Averages (A-E, the event judges)

| Judge | Creativity | Execution | Impact | Presentation |
|---|---|---|---|---|
| A fintech engineer | 6 | 8 | 7 | 6 |
| B nonprofit treasurer | 6 | 7 | 7 | 6.5 |
| C student organizer | 6 | 7 | 7 | 6 |
| D data journalist | 6.8 | 7.6 | 7.2 | 6.6 |
| E consumer-protection lawyer | 6.5 | 7.5 | 7 | 6.5 |
| **Average** | **6.3** | **7.4** | **7.0** | **6.3** |
| F professor (not an event judge) | 7 | 8 | 6 | 7 |

Overall A-E average **6.76** (round 3: 6.6; round 2: 6.45). Creativity 6.2 to 6.3, Execution 7.2 to 7.4, Impact 7.0 to 7.0, Presentation 6.0 to 6.3. Presentation is still the weakest; Execution is the strongest. (Scores are AI role-play, about plus or minus 0.5.)

## Ranked fix list (merged; round 3 items that are still open keep their number)

| # | Fix | Lane | Said by | Status |
|---|---|---|---|---|
| 1 | /data returns "We couldn't find that page", but the footer and home link to it as "data, method and downloads". Make it a real downloads page or point the link at /research. | gf1 | A, C, D, B | NEW, open. FOR gf1 |
| 2 | Home page: too many numbers before the first action (about 15). Offer checker and search above the fold; move the $873M / 0.46% block and "without it" math lower. (Round 3 #9.) | gf1 | A, B, C, E | open. FOR gf1 |
| 3 | One group count and one record count everywhere: 487 vs 493 groups, 806 vs 782 records, 56 vs 53 Likely, 21 vs 24 held back, 287,207 vs 287,063 rows. /method explains them in one line but the home page and Devpost do not. (Round 3 #7.) | gf2 (numbers), gf1 (one line on home) | A, B, C, D, E | open. FOR gf2/gf1 |
| 4 | Validation counts: 300 / 200 / 13 first check, 287 vs 366 decided Confirmed, 147 of 150 vs 100 of 100; say which sample backs which claim. (Round 3 #4.) | gf2 | A, D | open. FOR gf2 |
| 5 | Devpost still dense (883 words now, links are placeholders). Lead with the checker, say the 17% recall floor plainly, soften "Proven by Owed" on the home page. | gf4 (text), gf1 (home wording) | A, B, C, D, E | text DONE (short version 883 words incl. headings); placeholders need Vedhanth |
| 6 | /check wording: "appears not to be valid" is a legal conclusion; the green verdict "Nothing you told me breaks the rules" should be "I found no problem"; probate/estate caveat in the verdict, not mid-page; first screen should show a worked result. (Round 3 #10.) | gf3 | B, C, D, E, A | open. FOR gf3 |
| 7 | Spanish: "not read by a native speaker" note on every /es page, not only /method. (Round 3 #13.) | gf1 | E | open. FOR gf1 |
| 8 | /research and /method are walls of tables; three plain findings at top; lead /research with the 17% recall floor. (Round 3 #6.) | gf1 | B, C, F | open. FOR gf1 |
| 9 | "Up to $397,725 in fees" on the home page needs "ceiling, not savings" next to it; 0.46% can be misread as a loss rate. | gf1 | E | NEW. FOR gf1 |
| 10 | /ok footer cites the California Dec 16 file; Oklahoma's file is dated Oct 29. "Small ones, less than $2,000" bucket includes a $2,000 group. | gf1 / gf2 | C, D | NEW. FOR gf1 |
| 11 | Publish the checker's rule table (10% cap, flags, rounding of the fee) and say plainly that no lawyer reviewed it. | gf3 (table), gf4 (Devpost line) | A, E | NEW; Devpost line added in gf-d |
| 12 | Holder kinds still "Other" for big holders (Round 3 #8). Reproduce at HEAD or name one verified commit (round 3 #12). | gf2 | F, A | open. FOR gf2 |
| 13 | Repo is still private; /method says so. Make it public before submit, add live URL and video URL to Devpost. (Round 3 #11.) | Vedhanth | A, C, D, F | NEEDS-VEDHANTH |
| 14 | Human labels: two people with nonprofit-finance experience label about 100 pairs, report kappa. Without it every precision figure rests on two Claude reviewers. | Vedhanth | F | NEEDS-VEDHANTH |

## What the judges liked
- The offer checker is the wow: pick a sample, see Stop, what you keep ($985.65 of $1,314.20), and a note to copy. Works from a link without JavaScript.
- Honesty: "not a recovery rate", $2,425,337 without the one big group, recall about 17% (3.5%-23.5%), the look-alike repo, AI disclosure.
- Reproducibility: fingerprint, 888 tests, a from-scratch rerun with 0 differences, 28 minutes, under 1 GB.
- Home page arithmetic reconciles (D re-added the buckets, kinds, claimed plus unclaimed; all match).
- Proof on each match (State record beside IRS record), Spanish pages, Oklahoma page, treasurer check-up, "0 private people shown".

## Persona F: professor, verdict MAYBE, closer to YES (was MAYBE)
Paper no longer contradicts itself; /research leads with one finding and gives 95% ranges. The F persona read the LIVE site and PAPER.md only for some items, so check these against gf-d (newer than production):
| Round 3 ask | F says | Truth in gf-d docs (Dec 18-19) |
|---|---|---|
| 1 Human labels, kappa | not met | still not met (needs people) |
| 3 Denominator sensitivity | not met | done in gf-d: paper robustness section (commit 3dfea1e) |
| 5 Health care without the top holder | partly | done in gf-d: holders finding (3dfea1e) |
| 8 Public repo + data license | not met | LICENSE done in gf-d (MIT code, CC BY 4.0 data, commit d010842); repo still private |
| 4 $500 threshold, 9 finder take | not met | still future work in the paper |
With asks 1 and 3 done (human labels, public repo) F says YES; without them an advisory call, not a joint paper.

## Contradictions the judges found (checked)
| Item | Says | Versus | Status |
|---|---|---|---|
| Groups | 487 (home, research, Devpost, es) | 493 (/method) | explained once on /method; open on home (#3) |
| Records | 782 published | 806 counted | same |
| Likely | 56 (/method) | 53 published | open (#3) |
| Rows | 287,207 | 287,063 (/method) | open (#3) |
| El Camino share | 39% of dollars (home) | 38.4% "one payment" (Devpost) | different things (dollars of 487 groups vs one payment); worded differently, fine |
| Oklahoma | 99 of 100 (/ok) | 100 of 100 (CA check) | different datasets |

## BOARD asks
FOR gf1: #1, #2, #7, #8, #9, #10. FOR gf2: #3, #4, #12. FOR gf3: #6, #11. NEEDS-VEDHANTH: #13, #14.
