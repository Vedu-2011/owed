# Street fold (job KK, Dec 11, 2026)

> **Written for BUILD 4 ALL (Dec 11, 2026), measured on the Dec 2 State file. Numbers below are that day's and stay as history.** Refreshed Dec 17, 2026 on the Dec 16 file (same code, same rules): Confirmed **782 properties / 493 groups ($3,977,248.02 across 487 with cash)**; Likely 53 properties / 44 groups / $228,480.99 (public-data/live/index.json).

Counts and dollars only. The changed pairs themselves are in `DATA_DIR/bench-private/street-fold-pairs.md` (not in git).
These are the final numbers (v3). Earlier versions are in "How it got here" below.

## What changed
`engine/street.ts` folds a street before comparing: USPS suffix and direction short forms (AVENUE = AVE), leading zeros in the house
number, unit / suite / # tails dropped (only 1–2 trailing id-like tokens after at least two street tokens), spaces and punctuation
collapsed, and a cut-off street counts as equal (same house number; the shorter street is a whole-word prefix and the extra words are
street-type words, or its last word is a cut-off street-type word of at least 5 letters). Direction words are never a "cut-off tail".
If both sides have a unit and the units differ, or a dropped floor/room id differs from a suite id on the other side, that is a conflict.
Relative to exact text the fold only removes a `street_conflict`; the only conflicts it can add are unit-id conflicts on a pair that
was already a street conflict under exact text. Blocking and `anchorKey` stay exact. `decide()` prefers a candidate with no conflict
after the fold. Confirmed is still: exact cleaned name + same city + one IRS group + no street/ZIP conflict after the fold.
41 unit tests cover each fold case and the "must stay a conflict" cases (`tests/engine/street-fold.test.ts`).

## What moved (full rematch into a scratch folder)
| | before | after |
|---|---|---|
| Confirmed properties | 608 | 753 |
| Likely properties | 45 | 55 |
| Confirmed raw headline | $3,283,622.94 | $3,725,689.65 |

155 properties changed tier in total; 145 more are Confirmed. No Confirmed property moved down. The paper estimate in `docs/PTA-GAP.md`
was about 207 properties / $588K.

Published (after the privacy filter withholds 24 Confirmed + 3 Likely properties, $50,914.15 of Confirmed): Confirmed **729 properties /
475 groups / $3,674,775.50**; Likely **52 properties / 44 groups / $208,507.00**. Was $3,234,207.61 / 586 / 380. Reconciles to the cent
with `stats.json` ($3,725,689.65 − $50,914.15).

## Blind check (the gate)
145 newly Confirmed pairs is more than 120, so a random 120 was drawn, seed **20261211**. Two fresh Sonnet reviewers, each alone, saw
names + city + ZIP only (the same view as every earlier label job): 119 same / 0 different / 1 can't tell, both. Two more reviewers
saw the street lines as well (stricter view): 120 / 0 / 0, both. Gate = 0 different and at least 95% same from each (119/120 = 99.2%):
**PASSED**.

Caveats: all four reviewers are the same model; there was no control set of known-different pairs mixed in; the answers were very
uniform. A person's check would be better.

## Re-scored with the final engine (read-only, no marker written)
- Fresh-200: Confirmed unchanged, 147 of 150 same, 0 different, 3 can't tell. Likely unchanged, 26 shown: 16 same / 2 different (F030, F172, already known) / 8 can't tell = 88.9%. The published precision did not drop.
- Frozen (already used up, not published): Confirmed 12 of 12 same. Likely 6 same / 2 different / 3 unsure = 75%, versus 83.3% (5 / 1 / 2) for the same set with the engine before the fold. This Likely dip is on an old set with 8 decided pairs; the published fresh Likely rate is unchanged.
- Dev: Confirmed 3 of 3; Likely 4 same / 0 different / 3 unsure.
- `bench/sanity.ts` (all rows): 0 failures.

## How it got here
1. v1 (simple fold, 184 new Confirmed): passed the blind check 4 × 120 same.
2. A fresh Sonnet code review of the engine found over-folding (unit words treated as streets, letter-level cut-off, a direction as a tail, "Floor" as a street word). Fixed in the engine with tests; rematched (v2).
3. The street-view reviewers then caught a floor/suite mix-up (FL 16 vs STE 800). Added the unit-id conflict; rematched (v3, 145 new) and redid the whole blind check. v1 and v2 were not published.

## Publish checks
`npm run audit -- public-data/live/orgs` passes (511 orgs, 781 rows, 0 failures). A second publish is byte-identical. Each PROPERTY_ID
appears once (781 rows, 781 unique). The privacy filter still runs. EIN 770039617 (Somis Christian Community Church) is still
Confirmed ($1,314.20). The six home-page small-group cards are picked by closeness to the median, so they change with the data; Somis
is not among the six after this publish. `bench/results.json` has the `streetFold` block written by
`scripts/street-fold/write-results.ts` from the scorer files. `/method` shows one plain line about it (EN + ES).

## For the planner
`docs/DEVPOST*.md` and `SCRIPT.md` still quote the old headline ($3,234,207.61 / 586 / 380); they were off limits for this job. The two
"devpost-numbers" tests fail until those docs are updated to the figures above.
