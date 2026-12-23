# Accuracy-300: a blind check of 300 Confirmed matches (Dec 23, 2026)

**Who labelled: AI only, not a person.** Every label here comes from Claude models: the gf6 runner lane (Claude Opus) and fresh
Claude Sonnet subagents. No person looked at any pair. All the reviewers are the same kind of AI, so they can share blind spots.

Data: State file of **Dec 16, 2026**, IRS list of Dec 7, matcher run `e3eea5f42495` (the same run as checks 4–6 in
`docs/VALIDATION.md`). Every precision number below prints from `score.ts` (it needs only the committed `labels.json`).
The draw counts (522 / 374 / 148 pairs, 71 earlier files) come from the private draw output (`key.json`), and the whole-file
sort-name counts come from a query on the private `matches.parquet` (SQL in step 5 below); those are marked where used.

```
npx tsx analysis/accuracy-300/score.ts      # reads labels.json, prints everything, writes results.json
```

## Result

**The AI reviewers judged 298 of 300 Confirmed matches the same organization, 1 a different one, and 1 could not be told.**
The one wrong match was found by every reviewer, including a re-run with neutral instructions (see "Sensitivity").

| Rule | Same | Different | Can't tell | Precision, can't tell left out | Precision, can't tell counted as wrong |
|---|---|---|---|---|---|
| Main (reviewers 1 and 2 agree, else reviewer 3) | 298 | 1 | 1 | **99.7%** of 299 (95% range **98.1–99.9%**) | 99.3% (97.6–99.8%) |
| Strict (any disagreement counts as can't tell) | 296 | 1 | 3 | 99.7% of 297 (98.1–99.9%) | 98.7% (96.6–99.5%) |

Ranges are Wilson 95% intervals (`bench/tally.ts`, the same code as every earlier check).
Reviewers 1 and 2 agreed on **298 of 300** pairs.

### Never checked before vs re-checked (main rule)

| Group | Pairs | Same | Different | Can't tell | Can't tell left out | Counted as wrong |
|---|---|---|---|---|---|---|
| Never shown to any earlier check | 148 | 147 | 1 | 0 | 99.3% (96.3–99.9%) | 99.3% (96.3–99.9%) |
| Re-checked (shown before with city + ZIP only) | 152 | 151 | 0 | 1 | 100.0% (97.5–100.0%) | 99.3% (96.4–99.9%) |

### By dollar band (main rule; dollars = all Confirmed rows of that owner name + EIN)

| Band | Pairs | Same | Different | Can't tell | Can't tell left out | Counted as wrong |
|---|---|---|---|---|---|---|
| under $1,000 | 100 | 100 | 0 | 0 | 100.0% (96.3–100.0%) | 100.0% (96.3–100.0%) |
| $1,000 to $4,999 | 141 | 139 | 1 | 1 | 99.3% (96.1–99.9%) | 98.6% (95.0–99.6%) |
| $5,000 to $24,999 | 45 | 45 | 0 | 0 | 100.0% (92.1–100.0%) | 100.0% (92.1–100.0%) |
| $25,000 and up | 14 | 14 | 0 | 0 | 100.0% (78.5–100.0%) | 100.0% (78.5–100.0%) |

Weighted (main rule, can't tell counted as wrong): **99.4% of 539 property rows** and **99.9% of $3,144,370.92** sit on pairs
judged "same". These are point values only, with no range. Caveat: a pair's rows and dollars cover every Confirmed row with
that owner name and EIN, but reviewers saw the owner address of only one of those rows. Other rows of the same pair can carry
other owner addresses nobody looked at, so the weighted figures assume they are right too.

### By how the name matched (main rule)

| Name matched | Pairs | Same | Different | Can't tell | Can't tell left out | Counted as wrong |
|---|---|---|---|---|---|---|
| IRS sort name | 10 | 8 | 1 | 1 | 88.9% (56.5–98.0%) | 80.0% (49.0–94.3%) |
| IRS legal name | 290 | 290 | 0 | 0 | 100.0% (98.7–100.0%) | 100.0% (98.7–100.0%) |

### Sensitivity: reviewer 2 re-run with neutral instructions

The instructions given to the four reviewer-2 subagents listed examples of hard cases, and two of those examples ("The
Refuge", "a school vs its booster club") came from pairs in this sample (A156 and A282). That nudged reviewer 2 on exactly the
two pairs that ended up doubtful. To test this, reviewer 2 was re-run on A151–A300 (the half holding both pairs) by two fresh
Sonnet subagents whose instructions name no example at all, and a fresh blind tie-break subagent labelled the new
disagreements (A156, A259).

| Version | Same | Different | Can't tell | Can't tell left out | Counted as wrong |
|---|---|---|---|---|---|
| Main rule, neutral reviewer 2 on A151–A300 | 299 | 1 | 0 | 99.7% (98.1–99.9%) | 99.7% (98.1–99.9%) |
| Strict rule, neutral reviewer 2 on A151–A300 | 296 | 1 | 3 | 99.7% (98.1–99.9%) | 98.7% (96.6–99.5%) |

The neutral re-run still called A282 different on its own. It called A156 same (tie-break: same) and A259 can't tell
(tie-break: same). The headline range does not move. The reported result keeps the original reviewer 2.

## Every pair that was not a clean "same"

| Id | Final (main / strict) | Owner on the State record | IRS organization (legal name / sort name) | Why the AI reviewers said so | Why the app matched it |
|---|---|---|---|---|---|
| A282 | **different** / different | BONITA VISTA HIGH SCHOOL | RUNNERS BOOSTER CLUB / sort name BONITA VISTA HIGH SCHOOL | Both: the owner is the high school itself; the IRS org is its runners' booster club, which lists the school only as its sort name | Exact name match with the IRS **sort name**, same ZIP, same city |
| A156 | **can't tell** / can't tell | THE REFUGE INC | RESOURCE ENVIRONMENT FOR UNDER- PRIVILEGED GROUPS ENTERPRISE / sort name REFUGE | Both: "The Refuge" is a common name; the IRS org uses REFUGE only as an acronym sort name; the street differs, only city and ZIP agree | Exact name match with the IRS **sort name**, same ZIP, same city |
| A063 | same / can't tell | PARK VILLAGE ELEMENTARY PTA | PTA CALIFORNIA CONGRESS OF PARENTS TEACHERS & STUDENTS INC / sort name PARK VILLAGE ELEMENTARY PTA | R1 same, R2 can't tell (legal name is the state PTA umbrella), R3 same (its own EIN with that sort name is the local unit; same street and ZIP) | Exact name match with the IRS **sort name**, PTA short form expanded, same ZIP and city |
| A188 | same / can't tell | SOCIETY OF WOMEN ENGINEERS (no street) | SOCIETY OF WOMEN ENGINEERS / sort name UNIVERSITY OF CALIFORNIA SAN DIEGO | R1 same, R2 can't tell (no owner street; could be the national body), R3 same (same name, owner ZIP 92093 is the UC San Diego campus where this chapter sits) | Exact name match with the IRS legal name, same ZIP, same city |

In the neutral sensitivity run A156 became "same" and one more pair became a strict-rule can't tell:

| Id | Final (neutral main / strict) | Owner | IRS organization | Why | Why the app matched it |
|---|---|---|---|---|---|
| A259 | same / can't tell | LITTLE LEAGUE BASEBALL INC (Calistoga) | LITTLE LEAGUE BASEBALL INC / sort name 4055332 CALISTOGA LL | R1 and original R2 same; neutral R2 can't tell (national name, street differs); tie-break same (local Calistoga league, same city and ZIP, PO box vs street) | Exact name match with the IRS legal name, same ZIP, same city |

Full reasons from every reviewer are in `labels.json` and `results.json`.

## Repeated error pattern (step 5): below the 3-alike bar, written up as a watch item

Three of the four doubtful pairs (A282, A156, A063) were matched **only through the IRS sort name** (the secondary name the IRS
lists for an EIN). Under the main rule that is **2 errors** (1 different, 1 can't tell), so no pattern reaches 3 alike and no
rule fix is required. Under the strict rule it is 3. Sort-name matches are rare but much weaker in this sample:

- Sample (prints from `score.ts`): 10 of 300 pairs rested on a sort-name match. 8 same, 1 different, 1 can't tell (2
  doubtful in 10). The other 290 pairs, all legal-name matches, had **0 different and 0 can't tell** under the main rule.
- Whole Dec 16 file (from the private `matches.parquet`): **26 of 806 Confirmed rows** (20 EINs) rest on a sort-name match:
  `SELECT count(*), count(DISTINCT ein) FROM 'matches.parquet' WHERE tier = 'confirmed' AND list_contains(why, 'Exact name match with IRS SORT_NAME')`.
  The candidate rule below was counted by listing those 26 rows with owner name, IRS legal name, sort name and the "Same street" line.

Candidate rule, for the planner to weigh (**not applied; the matcher was not changed**): when the name matched **only** the IRS
sort name, the street does **not** match, and the legal name is not a group-exemption parent (the California PTA congress or
the California Teachers Association), move the pair from Confirmed to Likely.

- It would remove **8 of 806 Confirmed rows** (7 owner names): BONITA VISTA HIGH SCHOOL (1 row, judged different),
  THE REFUGE INC (2 rows, can't tell), HENRY MAYO NEWHALL HOSPITAL (1), MAMMOTH HOSPITAL (1), SANTA CLARA UNIVERSITY (1 of 2),
  ST ROSE HOSPITAL (1 of 3), WESTSIDE AMBULANCE ASSOCIATION (1).
- So it removes the 2 doubtful pairs found here and about 5 rows that look right (a hospital under its operator's legal name,
  a university under its board's legal name). It trades some real money for safety. A tighter version (sort name has no word
  in common with the legal name *and* names a school or is one word) would catch the 2 doubtful pairs and fewer good ones,
  but it is fitted to 2 examples. My suggestion: keep it as a watch item and test it on the next check.

## Method

1. **Draw** (`draw.ts`, committed before any label, PLAN.md written before labelling). Same base as check 4
   (`scripts/pairs/export-fresh-gf.ts`): Confirmed rows of `matches.parquet`, one pair per owner name + EIN, seeded
   Fisher–Yates shuffle (`DRAW_SEED = 20261224`, order seed `20261225`). Check 4 was a simple random draw, not stratified, so
   this one is too; dollar bands are only used to report.
2. **Exclusion — a change from the plan in the job.** The Dec 16 file has only **522 distinct Confirmed pairs**, and earlier
   checks (71 earlier label files, 4,006 pairs) had already shown **374** of them. Only **148** were never shown. So the 300 are
   **all 148 never-shown pairs (a census of them) + 152 re-checked pairs drawn at random** from the 374. The two groups are
   reported separately above. Together the 300 cover 57% of all distinct Confirmed pairs on the Dec 16 file.
3. **What reviewers saw.** Owner name, street, city, ZIP; IRS EIN, legal name, sort name, street, city, ZIP. No score, tier,
   reason code or dollar amount (`assertBlind` checks the files). New vs earlier checks: street addresses are shown.
4. **Reviewers (all AI).**
   - Reviewer 1: the gf6 runner lane (Claude Opus), all 300 pairs, answers same / different / can't tell with a reason.
   - Reviewer 2: four fresh Claude Sonnet subagents, 75 pairs each, who saw only their own pairs.
   - Reviewer 3 (tie-break): one fresh Claude Sonnet subagent that saw only the 2 pairs reviewers 1 and 2 disagreed on, and not
     their answers.
   - What they were told: reviewers 2 and 3 were told the pairs come from a record-matching / data-quality check and asked to
     find mistakes ("a lazy all-same answer is useless"). They were not told the pairs were Confirmed by the app or what share
     is usually right. Reviewer 2's instructions asked "did the match rely only on the sort name?", which tells it a matcher
     made the pair. Its instructions also named two examples from this sample (see "Sensitivity").
5. **Score** (`tally.ts`, `score.ts`): main and strict rules above, precision two ways, Wilson 95% ranges, by group and band.

### A first reviewer-2 run was thrown out (disclosed)

The first reviewer-2 run used two subagents of 150 pairs each. One gave all 150 "same" with one generic reason for every pair;
the other used 5 reasons in total. That is not a real review, so both files were set aside (kept, not deleted, as
`run1-rejected-*` in the private folder) and reviewer 2 was re-run as four 75-pair subagents with stricter instructions. The
re-run gave 269 distinct reasons over 300 pairs. Honest caveat: reviewer 1 (this lane) saw the first run's counts, including
that it called A282 different, before writing its own 300 labels. So reviewer 1's labels are not fully independent of that
first run.

## Limits

- **AI labels, not a person.** Same-model reviewers can share blind spots; agreement (298 / 300) is not proof of correctness.
- **Reviewer 1 was the lane that ran the draw.** It wrote `key.json` (matcher scores, "why" lines, the never-checked flag and
  dollars) into the same private folder it then labelled from, and it saw the draw's summary counts. It labelled from the
  blind files, but it could have read the key, so reviewer 1 is not as blind as reviewers 2 and 3. Reviewers 2 and 3 were told
  to open only their own blind file.
- "Same" means no wrong match was visible from names and addresses. Two unrelated groups with the same name in the same ZIP
  would look the same to every reviewer.
- 152 of the 300 pairs were also shown in earlier checks (any of the 71 earlier CA label files: dev/frozen sets, checks 3–5,
  recall, Likely and variant batches), so this check is **not** independent of them and must not be added to their totals. The 148 never-shown pairs are new evidence on their own (99.3%, 96.3–99.9%).
- Reviewer 1 labelled every pair and many of its reasons were filled from a template (name and street comparison) once a pair
  was clearly the same; reviewer 2 also templated some. The hand-written reasons are on the hard pairs.
- 14 pairs in the $25,000+ band is too few for a tight range (78.5–100.0%).
- Precision only. This says nothing about recall (how many real matches Owed misses; see `docs/VALIDATION.md` section 3).

## Files

| File | What |
|---|---|
| `PLAN.md` | Plan and seeds, committed before any label |
| `bands.ts`, `draw.ts` | Dollar bands; the seeded draw (needs the private data folder) |
| `build.ts` | Joins the private key and the AI label files into `labels.json` |
| `labels.json` | Every pair: group, band, rows, dollars, sort-name flag, answers a / b / c (and the neutral re-run for A151–A300); names, reasons and matcher "why" for the non-clean pairs |
| `tally.ts`, `score.ts` | Scoring; prints every number in this report and writes `results.json` |
| `tests/analysis/accuracy-300.test.ts` | Tests for the draw, the blind check, the rules and the Wilson ranges |

The blind label files and the key with property ids stay in the private data folder (not in git).
