# Owed — validation report

Written Dec 17–18, 2026 by the lane that built the download pack. Data: State file of **Dec 16, 2026**, IRS list of **Dec 7, 2026**, matcher run `e3eea5f42495` (full hash in `REPRODUCE.md`). Every number below comes from a file in this repo or in the data folder, and each one names who or what checked it.

## The short version

- **Precision (are Confirmed matches right?)** Three blind checks run after the bug fix found **0 wrong matches in 287 decided Confirmed pairs**. The first check, before the fix, found 2 wrong of 13.
- **Recall (how many real matches does Owed find?)** Low, and the range is wide. My best estimate is that the Confirmed list holds about **17% of the real matches I can find** (95% range **3.5% to 23.5%**, about 806 found against roughly 4,000 more; range 2,600 to 22,000). Owed is built to be careful, not to find everything. **The $3,977,248.02 headline is a floor, not the total.**
- **Who checked:** every label is from **two blind AI reviewers (fresh Claude Sonnet subagents), not a person.** They saw only names, city and ZIP. They agreed on 480 of 491 pairs (97.8%) in the recall check. No person checked any of these labels.
- **Money:** nothing here estimates how many dollars Owed misses. The recall figure counts State-file rows paired with an organization, not dollars.

## 1. Who labelled, and how

| Check | Labelled by | Saw | Answers |
|---|---|---|---|
| All checks below | Two separate, fresh Claude Sonnet subagents ("blind reviewers"), no paid API | Names, city and ZIP only. No score, tier, reason or amount | same / different / cant_tell, "never guess" |

- **Not a person.** The planner/author did not label any pair. Both reviewers are the same kind of AI, so they can share blind spots.
- Where the two reviewers disagreed, the pair counts as "can't tell" (accuracy checks) or is reported under both a strict rule (both say "same") and a loose rule (either says "same") (recall check).
- Draws were seeded and the seeds were written in the code before any label existed. Each accuracy file was scored once (a marker file blocks a second scoring).
- 95% ranges are Wilson intervals (`bench/tally.ts`). For the recall estimate they come from a simulation (section 3).

## 2. Accuracy checks so far (precision of Confirmed and Likely)

| # | Date | What was drawn | Result | 95% range | Reviewer agreement |
|---|---|---|---|---|---|
| 1 | Dec 10 | 300 pairs spread over name-score bands (100 dev, 200 frozen) | Used to pick rules; reviewers agreed on 285 of 300 | 95.0% (91.9–96.9%) | 285 / 300 |
| 2 | Dec 10, **before** the `host_campus_name` fix | Frozen 200, scored once. Confirmed pairs in it: 13 | 11 same, 2 different: **84.6% right** | 57.8–95.7% | n/a |
| 2b | same | Likely pairs in it: 8 | 5 same, 1 different, 2 can't tell: 83.3% of the 6 decided | 43.6–97.0% | n/a |
| 3 | Dec 10, **after** the fix | 150 random Confirmed (176 pairs incl. Likely) | Confirmed: 147 same, 0 different, 3 can't tell: **100% of 147 decided** (98.0% if can't-tell counts as a miss) | 97.5–100.0% | 171 / 176 (97.2%) |
| 3b | same | 26 Likely pairs | 16 same, 2 different, 8 can't tell: 88.9% of 18 decided | 67.2–96.9% | same file |
| 4 | Dec 17 | 100 random Confirmed from the Dec 16 file (seed 20261217) | 100 same, 0 different, 0 can't tell: **100%** | 96.3–100.0% | 100 / 100 |
| 5 | Dec 17 (this report, controls) | 40 random Confirmed pairs mixed into the recall check | 40 of 40 "same" by both | 91.2–100.0% | 40 / 40 |
| 6 | Dec 17 (this report, Likely) | 44 Likely pairs (of 56) the recall search could see | 37 same by both (84.1%); the rest "different" or "can't tell" | 70.6–92.1% | see section 3 |
| ok | Dec 17 | Oklahoma (second state), 100 random Confirmed | 99 same, 0 different, 1 can't tell | 94.6–99.8% | 99 / 100 |
| 7 | Dec 23 (`analysis/accuracy-300/REPORT.md`) | 300 Confirmed from the Dec 16 file (seed 20261224): all 148 never-checked pairs + 152 re-checked, now with street addresses. Labels are AI only (Claude Opus lane + Claude Sonnet subagents, tie-break subagent), no person | 298 same, 1 different (school vs its booster club), 1 can't tell: **99.7% of 299 decided** (99.3% if can't-tell counts as a miss: 97.6–99.8%) | 98.1–99.9% | 298 / 300 |

How to read it:
- Check 2 was before a real bug was fixed (a hospital campus name matched the wrong org). That is why it is lower. It is shown as history.
- Checks 3, 4 and 5 are independent draws, so they can be added: **0 wrong in 147 + 100 + 40 = 287 decided Confirmed pairs** (the three draws overlap only by chance and the later ones excluded earlier pairs where the code says so). The 95% lower bound for 287 of 287 is about 98.7%.
- 100% means "no wrong match was visible from name, city and ZIP". It does not prove no wrong match exists. A reviewer cannot see a shared name that belongs to two unrelated groups in the same city.
- "Likely" is lower (84.1% in check 6) and is **not added to the headline**.
- Check 7 must **not** be added to the 287: 152 of its 300 pairs were shown in earlier checks. Only its 148 never-checked pairs are new (147 same, 1 different: 99.3%, 96.3–99.9%).

## 3. Recall: how many real matches does Owed miss?

### The problem
A random IRS organization almost never has a State row at all (only about 1 in 100 does, see 3d). A plain random 100 therefore cannot give a useful range alone. I did the literal random-100 protocol **and** a stratified sample that spends reviewer time where the misses can be.

### Method
1. **Wide search** (`scripts/recall/wide-search.sql`). For every State owner row (287,063 rows) and every California IRS org (205,183), keep pairs that share a rare word, the same first two words or the same set of words, and look similar (word overlap ≥ 50% or Jaro–Winkler ≥ 0.90). This is much wider than Owed's own search: it ignores city and ZIP. Result: 307,943 candidate pairs.
2. **Search yardstick.** The wide search finds **795 of Owed's own 806 Confirmed rows (98.6%, range 97.6–99.2%)** and 44 of 56 Likely. So it sees nearly everything Owed finds. True matches that share no word with the State name are invisible to it. I cannot count those.
3. **Sort every pair by what Owed did with it:** Confirmed, Likely, "can't tell with this same org as the best" (cant_tell_same_org), "can't tell with another org as the best" (cant_tell_other_org), "row has no match at all" (no_row_match), "row was taken by another confirmed org" (row_taken). Then by name band (A all words shared, B ≥75%, C ≥50%, D spelling only) and place (same city or ZIP, or not).
4. **Draw** (`scripts/recall/draw.ts`, seeds `20261219` strata, `20261220` order, `20261221` random orgs, `20261222` controls): 491 distinct pairs in a shuffled order with meaningless ids, 5 batches. Contents: 342 pairs from the groups Owed did not confirm (allocation in the code), all 44 Likely pairs the search found, 40 random Confirmed controls, 15 control pairs of unrelated names, and the best 4 candidates of each of **100 random IRS organizations** (50 pairs; seed 20261221; a pair drawn twice is labelled once).
5. **Two blind reviewers** labelled all 491 pairs. Controls are mixed in so I can see their bias.
6. **Estimate.** For each not-confirmed group: population × share the reviewers called "same". Added up = real matches Owed did not confirm. Recall = confirmed / (confirmed + true Likely + missed). 95% range by simulation over the sampling uncertainty (20,000 draws, seed 20261223): the low end uses a Jeffreys prior, the high end uses almost no prior (`scripts/recall/estimate.ts`).

### 3a. Did the reviewers behave? (controls and agreement)
- 40 random Confirmed controls: both said "same" on **40 of 40** (91.2–100.0%).
- 15 unrelated-name controls: both said "different" on **15 of 15** (79.6–100.0%).
- Agreement on all 491 pairs: **480 (97.8%, 96.0–98.7%)**. The 11 disagreements were all "different" vs "can't tell". They never split "same" against something else, so **the strict and the loose truth rules give exactly the same numbers.**

### 3b. What the reviewers found in each group
(`pop` = pairs in the group; `same` = both reviewers said same; `est.` = pop × same / sampled, no prior)

| Owed's action · name band · place | pop | sampled | same | est. missed |
|---|---:|---:|---:|---:|
| can't tell, this org was its best · all words shared · same city or ZIP | 594 | 20 | 14 | 416 |
| can't tell, this org was its best · ≥75% of words · same place | 176 | 15 | 7 | 82 |
| can't tell, this org was its best · ≥50% of words · same place | 1,633 | 30 | 10 | 544 |
| can't tell, this org was its best · spelling only · same place | 144 | 10 | 5 | 72 |
| can't tell, a different org was its best · all words · same city or ZIP | 1,252 | 20 | 9 | 563 |
| can't tell, a different org was its best · all words · different place | 12,499 | 25 | 2 | 1,000 |
| can't tell, a different org was its best · ≥75% · same place | 440 | 12 | 0 | 0 |
| can't tell, a different org was its best · ≥75% · different place | 3,345 | 15 | 0 | 0 |
| can't tell, a different org was its best · ≥50% · same place | 14,122 | 25 | 1 | 565 |
| can't tell, a different org was its best · ≥50% · different place | 204,698 | 30 | 0 | 0 |
| can't tell, a different org was its best · spelling only · same place | 512 | 8 | 0 | 0 |
| can't tell, a different org was its best · spelling only · different place | 5,575 | 10 | 0 | 0 |
| no row match · all words · same place | 6 | 6 | 2 | 2 |
| no row match · all words · different place | 2,944 | 25 | 6 | 707 |
| no row match · ≥75% · different place | 1,166 | 12 | 0 | 0 |
| no row match · ≥50% · same place | 7 | 7 | 0 | 0 |
| no row match · ≥50% · different place | 44,475 | 25 | 0 | 0 |
| no row match · spelling only · different place | 828 | 8 | 0 | 0 |
| **Total** | **294,416** | **303** | **56** | **≈ 3,951** |

The group sizes and counts are in the scoring output (`recall-scored.json`) and `key.json` in the data folder. The biggest group, 204,698 can't-tell pairs with ≥50% shared words in a different place, had **0 of 30** same; that group alone is why the range is wide, because 0 of 30 cannot rule out a true rate of 6–10%. The next biggest, 44,475 no-row pairs with ≥50% shared words, had 0 of 25.

Row-taken pairs (a row Owed confirmed to a different org, so a second org looks the same) were 0 of 39 and are not counted as misses.

Plain reading of the biggest hits:
- Most of the pairs Owed held back with the right org already as the best candidate are real (10–14 of 20–30 in the same-city bands). That matches the Dec 10 finding that about two in three "same" pairs sat in Can't tell.
- Many "same" pairs with no city: the State row's city is "UNKNOWN" and ZIP "00000" (for example University of Southern California). Owed cannot confirm those without a place. I left them as the reviewers judged them, because the name is identical.
- Same name, different city: Easter Seals Southern California (Santa Ana vs Irvine), Planned Parenthood Mar Monte (Fresno vs San Jose). Reviewers called these "same" because a charity's State row can sit in a different city from its IRS address. They could be wrong for a generic name.

### 3c. The recall estimate

| Measure | Point | 95% range |
|---|---:|---:|
| Real matches Owed did not confirm (pairs) | ≈ 3,951 | 2,581 to 22,360 |
| **Recall of Confirmed** = 806 / (806 + Likely that are true + missed) | **16.8%** | **3.5% to 23.5%** |
| Recall of Confirmed + Likely | 17.8% | 3.7% to 24.8% |
| Recall of Confirmed if I also allow for matches the wide search cannot see (÷ 0.986) | 16.6% | 3.4% to 23.1% |

- Strict rule = loose rule (same numbers), because the reviewers never split on "same".
- Unit: State owner rows paired with an IRS org, **not dollars**. A row can pair with more than one org, so the count is approximate. It is not a statement about how much money is missed.
- Confirmed rows used: 806 (the matcher total, of which 782 are published and 24 were held back by the people check). Likely rows: 56 (53 published).
- The low end (3.5%) is driven by the groups where the sample found no "same" at all. If those groups are read as exactly zero, the recall range is 10.6% to 23.7%. Reading them as zero is the optimistic case.

### 3d. The literal random-100 protocol
100 IRS orgs drawn at random (seed 20261221) from the 205,183 in California.
- 21 of 100 had at least one wide-search candidate (79 had none: no State row with a similar name).
- **1 of 100** (California Garden Clubs Inc, Thousand Oaks) has a State row both reviewers judge the same org. That is 1.0% (0.2–5.4%). Owed marks it "can't tell" (another org looked as good). So Owed found **0 of 1**.
- One organization is far too little to estimate recall alone (the range for 0 of 1 is 0% to 79%). It does not contradict the larger estimate and it does not support it either. Owed's Confirmed list covers 493 of the 205,183 organizations (0.24%).

### 3e. What this does not show
- Both reviewers are AI and read only names, city and ZIP. They can be wrong together.
- The wide search cannot see a true match with no shared word (renames, acronyms with no expansion).
- Groups with few sampled pairs (10–30) give wide ranges. Each group's "est." number is not a count anyone verified.
- The sample covers the "$500 and up" file (3,938,391 rows in the Dec 16 State file) and California only.
- **A process note.** My first scoring run used only the Jeffreys prior, and its point estimate (9.5%) fell outside its own range. I then added the low-prior end and the observed-share point estimate (16.8%). The labels did not change. The first run's output is kept as `recall-scored-first-run.json` in the data folder.

## 4. Sensitivity: how the headline moves (counts only)

Production rules are **not** changed. The matcher still produces exactly the published numbers. SQL: `scripts/recall/sensitivity.sql`; result file `sensitivity.csv` in the data folder.

Stricter (applied to today's 782 Confirmed properties, $3,977,248.02):

| Rule | Properties | Cash |
|---|---:|---:|
| Today | 782 | $3,977,248.02 |
| IRS NAME matches only (drop matches through the IRS "sort name") | 758 | $3,889,316.19 |
| …and no short-form expansions (ASSOC, PTA …) | 733 | $3,829,960.73 |
| Same street required too | 349 | $2,427,287.38 |
| All three | 333 | $2,345,349.33 |
| Without the largest 1 property | 781 | $2,448,386.87 |
| Without the largest 5 properties | 777 | $2,149,791.47 |
| Without the largest 10 properties | 772 | $1,933,682.58 |

Looser (what the matcher holds back today as "can't tell", unpaid properties only, **not added to the headline**):

| Group | Properties | Cash |
|---|---:|---:|
| Add the published Likely tier | 835 (+53) | $4,205,729.01 (+$228,480.99) |
| Can't-tell with a name score ≥ 95 (all reasons) | 532 | $2,061,462.20 |
| …held back only by a street conflict | 154 | $314,968.75 |
| …held back only by a ZIP conflict and/or no anchor | 91 | $934,459.25 |
| …held back only because another org looks as good ("ambiguous") | 107 | $258,715.32 |
| Name score 90 to under 95 | 0 | $0.00 |
| Name score 85 to under 90 | 4 | $6,693.24 |

What this says: the headline is **not stable to the single biggest property** (one MS02 commissions property is $1,528,861.15, 38.4% of the headline; without it the figure is $2,448,386.87). Dropping the "sort name" or short-form matches costs about 2–4% of the headline. Requiring the same street cuts it by about 39%. Can't-tell rows with a name score below 85 are not sized here.

## 5. Where everything lives

- Labels, key and scoring output: `~/Hackathons/_data/owed/gf/gf2/recall/` (data folder, not the repo; `key.json` is private).
- Scripts (in this repo): `scripts/recall/wide-search.sql`, `classify.sql`, `draw.ts`, `score.ts`, `estimate.ts`, `sensitivity.sql`; earlier checks: `scripts/pairs/`, `bench/`.
- Plain-language method: `docs/DATA-NOTES.md`, `docs/MATCHING-SPEC.md`.
