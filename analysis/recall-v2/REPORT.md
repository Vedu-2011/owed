# Recall v2: a bigger blind recall sample (report)

*Owed, Global FinTech study (gf6, job 180), Wed Dec 23, 2026. For learning and checking only. Not financial or legal
advice. Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.*

*Made by an AI builder (Claude Code). Every label is from two blind AI reviewers (two separate calls to the Claude API,
model Claude Sonnet 5.5), not a person. No person has checked these labels or the statistics.*

**Report only.** No site page, Devpost file, card, video, matcher rule or `public-data/` file was changed. The planner
decides whether any site number changes. The plan was written and committed first: [PLAN.md](PLAN.md) (commit `953d4cf`,
before any pair was drawn or labelled; the one later code change, `c7c0747`, only made the draw build its lists faster
and picks the same pairs). Numbers: [results.json](results.json). Spend: [spend.json](spend.json).

## The short answer

| | Original check (VALIDATION.md §3, Dec 17) | **Recall v2 (this run)** |
|---|---:|---:|
| Pairs labelled in the counted groups | 303 | **1,873** |
| **Recall of Confirmed** (strict rule: both reviewers say "same") | 16.8% | **20.2%** |
| 95% range | 3.5% to 23.5% (20.0 points wide) | **13.0% to 25.4%** (12.4 points wide) |
| Real matches Owed did not confirm (pairs) | ≈ 3,951 (2,581 to 22,360) | ≈ 3,138 (2,320 to 5,344) |
| Loose rule (either reviewer says "same") | same as strict (16.8%) | 17.4% (11.8% to 21.4%) |

- In plain words: **Owed's Confirmed list holds about one in five of the real matches the wide search can find**
  (95% range about 13% to 25%). The old 16.8% sits inside the new range.
- The range is **38% narrower**, not the "about half" the plan aimed for (see "Why not half" below). The big gain is the
  **low end: 3.5% → 13.0%**. The old low end came from groups with 0 hits in 25–30 pairs; with 200–400 pairs each,
  those groups now have tight ranges.
- The headline is still a floor. Nothing here measures dollars.
- Spend: **$1.31** of the $8 stop (104 API calls, 495,176 input and 32,258 output tokens).

## Method (same frame and rules as the original; full detail in PLAN.md)

1. **Frame:** the original wide search (307,943 State-row × IRS-org pairs) and match run (State file of Dec 16, 2026,
   IRS file of Dec 7, 2026), sorted by the original `scripts/recall/classify.sql` into Owed's action × name band × place.
   Group sizes reproduced exactly before the plan was written.
2. **Draw** ([draw.ts](draw.ts), seeds fixed in the committed plan): per counted group, 400 pairs if the group has over
   40,000; 200 if 10,000–40,000; 100 if 2,000–10,000; else 40 (or the whole group). Row-taken groups kept the original
   39. Plus all 44 Likely pairs, 60 random Confirmed controls and 30 unrelated-name controls. **2,046 distinct pairs**,
   shuffled, ids with no meaning, 52 batches of 40.
3. **Blind reviewers** ([label.ts](label.ts), [prompt.ts](prompt.ts)): every batch went to two separate API calls
   (reviewer A in file order, reviewer B in reverse order), each a fresh conversation, thinking off. They saw only the
   State name, city and ZIP and the IRS name, sort name, city and ZIP. Answers: same / different / cant_tell, "never
   guess". Every reply labelled every pair on the first try (no retries, no pair filled in).
4. **Scored once** ([score.ts](score.ts); a marker file blocks a second run). A pair counts as a real match only when
   both reviewers said "same". The estimate is the original `scripts/recall/estimate.ts`, unchanged: missed =
   Σ group size × share "same"; recall = 806 / (806 + 56 × Likely share + missed); 95% range by 20,000 simulated draws
   (Jeffreys prior for the low end, low prior for the high end; seed 20261295).

## Did the reviewers behave?

- Random Confirmed controls: both said "same" on **60 of 60** (95% range 94.0% to 100%).
- Unrelated-name controls: both said "different" on **30 of 30** (88.6% to 100%).
- Likely pairs: both said "same" on 37 of 44, exactly as in the original check.
- Agreement: **1,853 of 2,046** pairs (90.6%, range 89.2% to 91.8%). The original subagent reviewers agreed more
  (97.8%). Of the 193 splits, 169 were "can't tell" vs "different", 22 were "can't tell" vs "same" and 2 were
  "different" vs "same". Because 24 splits involve "same", **the strict and loose rules now differ** (20.2% vs 17.4%).
  Strict is the pre-registered primary result.
- **Overlap with the original labels:** 67 pairs were drawn in both samples. The new and old combined verdicts were the
  same on 61; the match / no-match decision was the same on **65 of 67**.

## What changed, group by group (strict rule)

| Owed's action · name band · place | pop | v2 same / sampled | est. missed | original same / sampled (est.) |
|---|---:|---:|---:|---:|
| can't tell, other org best · ≥50% · different place | 204,698 | 1 / 400 | 512 | 0 / 30 (0) |
| no row match · ≥50% · different place | 44,475 | 2 / 400 | 222 | 0 / 25 (0) |
| can't tell, other org best · ≥50% · same place | 14,122 | 5 / 200 | 353 | 1 / 25 (565) |
| can't tell, other org best · all words · different place | 12,499 | 1 / 200 | 62 | 2 / 25 (1,000) |
| can't tell, other org best · spelling only · different place | 5,575 | 0 / 100 | 0 | 0 / 10 (0) |
| can't tell, other org best · ≥75% · different place | 3,345 | 1 / 100 | 33 | 0 / 15 (0) |
| no row match · all words · different place | 2,944 | 13 / 100 | 383 | 6 / 25 (707) |
| can't tell, this org best · ≥50% · same place | 1,633 | 6 / 40 | 245 | 10 / 30 (544) |
| can't tell, other org best · all words · same place | 1,252 | 22 / 40 | 689 | 9 / 20 (563) |
| no row match · ≥75% · different place | 1,166 | 1 / 40 | 29 | 0 / 12 (0) |
| no row match · spelling only · different place | 828 | 2 / 40 | 41 | 0 / 8 (0) |
| can't tell, this org best · all words · same place | 594 | 26 / 40 | 386 | 14 / 20 (416) |
| can't tell, other org best · spelling only · same place | 512 | 2 / 40 | 26 | 0 / 8 (0) |
| can't tell, other org best · ≥75% · same place | 440 | 6 / 40 | 66 | 0 / 12 (0) |
| can't tell, this org best · ≥75% · same place | 176 | 11 / 40 | 48 | 7 / 15 (82) |
| can't tell, this org best · spelling only · same place | 144 | 11 / 40 | 40 | 5 / 10 (72) |
| no row match · ≥50% · same place | 7 | 0 / 7 | 0 | 0 / 7 (0) |
| no row match · all words · same place | 6 | 2 / 6 | 2 | 2 / 6 (2) |
| **Total** | **294,416** | **112 / 1,873** | **≈ 3,138** | 56 / 303 (≈ 3,951) |

Row-taken pairs (a row Owed confirmed to a different org): 0 of 39 "same", not counted as misses (as before).

Plain reading:
- The two biggest groups (204,698 and 44,475 pairs) are now measured at about 1 in 400 and 1 in 200. Before, 0 of 30
  could not rule out 6–10%, which is what made the old low end 3.5%.
- The single biggest drop: "all words shared, different place, another org looked as good" fell from 2 of 25 (≈ 1,000
  missed) to 1 of 200 (≈ 62). Two lucky hits in a small sample had inflated it.
- Most misses still sit where the right org was already Owed's best candidate, or where every word matches in the
  same city (groups of a few hundred to 1,600 pairs with a third to two thirds "same").

## Other measures (strict rule)

| Measure | Point | 95% range |
|---|---:|---:|
| Recall of Confirmed | **20.2%** | **13.0% to 25.4%** |
| Recall of Confirmed + Likely | (mid 21.8%) | 13.8% to 26.9% |
| Recall of Confirmed, allowing for matches the wide search cannot see (÷ 0.986) | (mid 20.4%) | 12.8% to 25.1% |

"Point" is the observed-share estimate, as in the original check. "Mid" is the middle of the simulation, which runs a
little higher (20.6% for the first row). Only the "mid" value was computed for the other two rows.

## Why not half as wide

The plan's sizing assumed the zero-hit groups would stay at zero. They did not: the biggest group found 1 in 400 and
the second 2 in 400. A few hits in a group of 200,000 pairs move the total a lot (1 in 400 of 204,698 ≈ 512 missed
pairs), so the high end of "missed" (and the low end of recall) stays wider than the sizing run. I did not size what
half would take; it would need a much bigger sample of the biggest groups (a guess, not checked). Labeling is cheap
(about $0.013 per 40-pair call), but this job added no pairs, because the plan fixed the sample size before labeling.

## Honest limits

- **AI reviewers, not people.** Both reviewers are the same model with the same instruction. They agreed less often than
  the original reviewers (90.6% vs 97.8%), and they can share blind spots. Agreement is not proof.
- **Different reviewers from the original** (API calls vs Claude Code subagents, slightly different wording). The
  overlap check (65 of 67 same decision) suggests they judge similarly, but the two runs are not identical instruments.
- Strict and loose rules now differ (20.2% vs 17.4%). Strict was named primary before labeling.
- The wide search cannot see true matches with no shared word (it finds 98.6% of Owed's own Confirmed rows).
- Unit: State owner rows paired with an IRS org, **not dollars**. A row can pair with more than one org.
- California only, the State's "$500 and up" file of Dec 16, 2026.

## Reproduce

```
RUN_DIR=<match run> WIDE_DIR=<folder with wide_pairs.parquet> OUT_DIR=<new scratch> npx tsx analysis/recall-v2/draw.ts
OUT_DIR=<scratch> npx tsx analysis/recall-v2/label.ts      # needs ~/.config/anthropic/api-key; resumable; $8 stop
OUT_DIR=<scratch> OLD_DIR=<original recall scratch> npx tsx analysis/recall-v2/score.ts   # once only
```

Names, key and labels stay outside the repo in `~/Hackathons/_data/owed/gf/gf6/recall-v2/`.
