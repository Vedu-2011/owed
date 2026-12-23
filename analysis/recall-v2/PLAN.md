# Recall v2: a bigger blind recall sample (pre-registered plan)

*Owed, Global FinTech study (gf6, job 180), Wed Dec 23, 2026. Written and committed BEFORE any pair is drawn or labelled.
For learning and checking only. Not financial or legal advice. Owed is not the State. Claiming is free on the State
Controller's site. Never pay anyone to claim.*

**Report only.** Nothing here changes a site page, Devpost file, card, video, the matcher or `public-data/`.
The planner decides whether any site number changes.

## Why

VALIDATION.md section 3 estimates Owed's recall (Confirmed rows ÷ all real matches the wide search can see) at
**16.8%, 95% range 3.5% to 23.5%**. The range is wide because the biggest groups had small samples with 0 hits
(for example 0 of 30 in a group of 204,698 pairs). This run repeats the same check with a much bigger sample.

## What stays the same as the original check (VALIDATION.md section 3)

- **Sampling frame:** the same wide search output (`wide_pairs.parquet`, 307,943 pairs, in
  `~/Hackathons/_data/owed/gf/gf2/recall/`) and the same match run (`~/Hackathons/_data/owed/gf/gf2/run-dec16`,
  State file of Dec 16, 2026, IRS file of Dec 7, 2026), sorted by the same `scripts/recall/classify.sql` into the same
  groups (Owed's action × name band × place). Checked before writing this plan: the classification reproduces the
  original group sizes (e.g. 204,698 for can't-tell / other org / ≥50% / different place; 795 Confirmed, 44 Likely seen).
- **Blind file:** reviewers see only the State owner name, city and ZIP and the IRS name, sort name, city and ZIP
  (`toBlind` in `scripts/recall/draw.ts`). No score, tier, group, reason or amount. Shuffled order, ids with no meaning.
- **Labels:** "same", "different" or "cant_tell", "never guess". A pair is a real match only when **both** reviewers say
  "same" (strict rule). Any disagreement counts as **not** a match ("can't tell"). The loose rule (either says same) is
  reported too, as before.
- **Estimate:** `scripts/recall/estimate.ts` unchanged: missed = Σ population × share "same" over the not-confirmed
  groups (can't tell same org, can't tell other org, no row match; row-taken groups are labelled but not counted);
  recall = 806 / (806 + 56 × Likely share + missed); 95% range by the same simulation (Jeffreys prior for the low end,
  low prior for the high end), 20,000 draws. Constants: Confirmed 806, Likely 56, search coverage 795/806.

## What is new

1. **Bigger sample, fixed seeds.** Per group: population > 40,000 → 400 pairs; 10,000–40,000 → 200; 2,000–10,000 → 100;
   smaller groups → 40 (or the whole group if it has fewer). Row-taken groups keep the original allocation (39 pairs).
   That is about **1,870 pairs in the counted groups** (the original had 303) plus controls.
   A sizing run (old shares, scaled samples, same estimator) gave a range about 7 points wide instead of 20, so
   "about half as wide" should hold even if the shares move.
2. **Controls mixed in:** all 44 Likely pairs the search sees (needed for the Likely share), 60 random Confirmed pairs
   (should be "same") and 30 pairs of unrelated names that share no word (should be "different").
3. **The literal random-100-orgs part is not repeated** (it found 1 org in 100 and cannot measure recall).
4. **Seeds** (in `draw.ts`, committed with this plan): strata `20261290` (+ the same per-group offset formula as the
   original), order `20261291`, Confirmed controls `20261292`, unrelated controls `20261293`/`20261294`,
   simulation `20261295`. The draw refuses to run twice into the same folder.
5. **Reviewers = the Claude API**, model `claude-sonnet-5-5`, thinking off (`between_tools`), two **independent** calls
   per pair: reviewer A and reviewer B each get the batch in a fresh conversation, B in reversed order. Same short
   instruction for both (`prompt.ts`, committed with this plan). 40 pairs per call. A reply that does not label every id
   exactly once with an allowed answer is retried (at most 2 tries); a pair still unlabelled counts as "cant_tell".
6. **Overlap check:** pairs that were also in the original sample are listed; their new labels are compared with the
   old ones (old = Sonnet subagents, new = API). This is a consistency check only.

## Primary and secondary results (decided now)

- **Primary:** recall of Confirmed from the v2 sample alone (strict rule), point + 95% range, compared with
  16.8% (3.5%–23.5%).
- Secondary: loose rule; recall of Confirmed + Likely; search-corrected; per-group table; reviewer agreement;
  control results; overlap with the original labels.
- Scored **once** (marker file). No rule, group or allocation is changed after a label exists.

## Budget

Cap $10; hard stop at **$8** (checked before every call). Price used: $2 per million input tokens, $10 per million output
tokens (Sonnet 5.5). Every call is logged to `analysis/recall-v2/spend.json` (tokens + dollars; no names, no key).
Expected spend about $1–3. The key is read at run time from `~/.config/anthropic/api-key` into memory only.

## Privacy

Names, keys and labels stay outside the repo in `~/Hackathons/_data/owed/gf/gf6/recall-v2/`. The repo gets only code,
this plan, aggregate results (`results.json`), the report and the spend log.

## Honest limits (known before the run)

- Reviewers are AI (the same model twice), not people. They can share blind spots; agreement is not proof.
- The wide search cannot see true matches with no shared word.
- The unit is State owner rows paired with an IRS org, not dollars.
