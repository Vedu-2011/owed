# Mock judges, round 3 (Dec 18, 2026)

Six fresh AI personas (not people) read planner notes (private), the Devpost text, the paper and the validation files, then checked the BUILT site
(`OWED_DATA=live next build && next start -p 3034`, Dec 16 State file, gf at 3aadfe1 plus gf-d docs). They used curl, so no JavaScript ran.
Persona F is a professor in nonprofit finance deciding whether to do research with the student. F is NOT an event judge and is left out of the averages.
Scores are 1–10. Round 2 average was 6.45.

## Averages (A–E, the event judges)

| Judge | Creativity | Execution | Impact | Presentation |
|---|---|---|---|---|
| A fintech engineer | 6 | 8 | 7 | 6 |
| B nonprofit treasurer | 6 | 7 | 8 | 6 |
| C student organizer | 6 | 7 | 7 | 5 |
| D data journalist | 7 | 7 | 7 | 6 |
| E consumer-protection lawyer | 6 | 7 | 6 | 7 |
| **Average** | **6.2** | **7.2** | **7.0** | **6.0** |
| F professor (not an event judge) | 7 | 7 | 6 | 6 |

Overall A–E average **6.6** (round 2: 6.45). Execution up 6.8 → 7.2; Impact 6.8 → 7.0; Creativity 6.2 and Presentation 6.0 unchanged. Presentation is still the weakest.

## Ranked fix list (merged)

| # | Fix | Lane | Said by | Status |
|---|---|---|---|---|
| 1 | Voiceover line 6 mixed the 100-pair check with the 147-of-150 numbers; Oklahoma line said "not on the site yet" (/ok is live); the script said the check needs a button press; the accuracy clip was on /method. | gf4 | A, C, D | **Fixed Dec 18** (video.ts, record.mjs) |
| 2 | One test count (888 everywhere). Devpost said 730, /method says 888. | gf4 | A, D | **Fixed** (run-facts.json = 888, from pipeline.json) |
| 3 | PAPER contradicts itself: abstract says no recall estimate; section 8 item 2 still asks for a denominator that now exists; "287" vs the 366 shown on /research. | gf4 | F, D | **Fixed** (paper template) |
| 4 | Reconcile validation counts: one list of every accuracy check, including the Dec 11 street-name check (120 pairs, 119 same) that /research lists but VALIDATION.md omits; first check is "300", "200" and "13" in three places; the 40 controls are not an independent draw. | gf2 (VALIDATION.md) | D, F, A | open — FOR gf2 |
| 5 | Devpost is about 1,960 words. Shorten to 600–700, offer checker first, one plain line for "finder", left-behind to one sentence plus the /research link. | gf4 | C, B, D | open (do after Vedhanth's choice, see BOARD) |
| 6 | /research: 3 findings in 3 plain sentences at the top; fold odds-ratio and subsection tables away. | gf1 | C, B, D, F | open — FOR gf1 |
| 7 | /method and /research: explain 806 vs 782 vs 493 vs 487 and 287,207 vs 287,063, 56 vs 53 Likely, 21 vs 24 held back, once each, in one sentence. | gf1 (page), gf2 (numbers) | D, A | open — FOR gf1/gf2 |
| 8 | Holder kinds: Aetna, PayPal, Stripe, Stancorp still "Other" (37% of dollars). "1 group of 487 are owed" → "is". | gf2, gf1 | A, B, D | open |
| 9 | Home page: move the "$873M / 0.46% / not a recovery rate" block lower; offer checker above the fold. | gf1 | B, C, D | open |
| 10 | /check: fee over 10% with no amount says "Stop… not valid" before the input is complete; probate caveat above the verdict; /es/check quotes the law in English (flagged "en inglés"). | gf3 | E | open — FOR gf3 |
| 11 | Repo link: /research and CITATION.cff point to github.com/Vedu-2011/owed. Make the repo public before submit or remove the link; Devpost URLs are still placeholders. | Vedhanth | A, F, E | open — NEEDS-VEDHANTH |
| 12 | REPRODUCE.md: run key at HEAD (4916aa1c15e1) differs from the verified run (e3eea5f42495). Re-run California at HEAD or name the one verified commit on /research. | gf2 | F, A | open — FOR gf2 |
| 13 | Spanish "not read by a native speaker" note on /es/* itself. | gf1 | E, B | open |
| 14 | Video: one line mapping old vs new (protects against the duplicate-submission rule). | gf4 | C, E | **Fixed** (close card already says it; the voice says "began at an earlier hackathon… new here") |

## What the judges liked
- The offer checker works from a link, no JavaScript: `/check?amount=1314.20&fee=25` says Stop and "$197.13 more than the law allows".
- Verdicts quote the law (CCP §1582), say "appears to", and carry the probate caveat.
- `/org/770039617`: State record beside IRS record, "Same" on every row.
- Honest numbers: the single 38% payment, the total without it, Likely never counted.
- The download pack is real: hashes match SHA256SUMS.txt, codebook, CITATION.cff, REPRODUCE.md with a run-twice check.
- Disclosure is clear (before, new, AI, the look-alike repo).

## Persona F: professor, verdict MAYBE
The method is careful and the limits are stated. Risks: descriptive statistics, a questionable denominator, an internally inconsistent paper (now fixed in gf-d).
What would make them say YES:
1. Human labels: two people with nonprofit-finance experience label a stratified sample; report agreement (kappa). Every precision and recall figure rests on two Claude reviewers.
2. Freeze the recall estimator before rerunning (the first run's point estimate fell outside its own range, so the method was changed after); reduce the 0-of-30 cell that sets the 3.5% low end; fix the wide search's blind spots (renames, acronyms, "UNKNOWN" cities).
3. A cleaner denominator: 61% of the 205,183 organizations have income code 0 and may be inactive. Restrict to organizations with a recent return, or add a sensitivity table.
4. Handle the size mechanics: the $500+ file threshold. Model property counts with exposure, or compare threshold-matched.
5. Health care (OR 3.0) is one organization's dollars. Report with the top organizations removed; cluster by holder.
6. Fix the paper's contradictions (done in gf-d).
7. Reproduce at HEAD, or say plainly that one commit is the verified one. Archive the dated State input files and list package versions.
8. A public repo with the code and a LICENSE for the data (not only CITATION.cff).
9. Measure what finders really take (needs claim data by claimant type; the paper's study 3).
10. Lead with the 17% floor, not the $3.98M headline; put a range on every "probably too low".

## Number mismatches found across pages (checked Dec 18)
| Where | Says | Versus | Status |
|---|---|---|---|
| Devpost | 730 tests | /method 888 | fixed |
| Voiceover clip 6 | 100 random matches, 147 same | 100 of 100 (100-pair check) | fixed |
| Voiceover Oklahoma | "not on the site yet" | /ok is live | fixed |
| Paper abstract | no recall estimate | section 4: 16.8% (3.5%–23.5%) | fixed |
| First check | 300 / 200 / 13 pairs in three places | VALIDATION: 300 drawn (100 dev + 200 frozen), 13 Confirmed in the 200 | open, FOR gf2 |
| Decided Confirmed | 0 wrong in 287 | /research lists 366 incl. Dec 11 street check | open, FOR gf2 |
| Groups | 487 (home, /research) | 493 (/method, VALIDATION, REPRODUCE) | open, FOR gf1/gf2 |
| Likely | 56 (/method) | 53 published | open |
| Held back | 21 groups | "minus 24" records | open |
| Rows | 287,207 then 287,063 on /method | explained only in REPRODUCE | open |
Consistent everywhere: $3,977,248.02, 782 payments, median $1,450, file dates, 205,183 IRS groups, $397,724.80 ceiling, the $1,314.20 church example, 33 new groups and $168,848.71.

## BOARD asks written
FOR gf1: #6, #7, #9, #13. FOR gf2: #4, #7, #8, #12. FOR gf3: #10. NEEDS-VEDHANTH: #11 (public repo, live URL, video URL).
