# Street fold (job KK, Dec 11, 2026)

Counts and dollars only. The changed pairs themselves are in `DATA_DIR/bench-private/street-fold-pairs.md` (not in git).

## What changed
`engine/street.ts` folds a street before comparing: USPS suffix and direction short forms (AVENUE = AVE), leading zeros in the house
number, unit / suite / # parts dropped, spaces and punctuation collapsed, and a cut-off street (one a prefix of the other, at least
8 characters, same house number) counts as equal. If both sides have a unit and the units differ on the same street, it is still a
conflict. The fold only ever removes a `street_conflict`; it never adds one. Blocking and `anchorKey` stay exact. `decide()` now
prefers a candidate with no conflict after the fold. Confirmed is still: exact cleaned name + same city + one IRS group + no street/ZIP
conflict after the fold.

## What moved (full rematch into a scratch folder, real `match/` untouched)
| | before | after |
|---|---|---|
| Confirmed properties | 608 | 792 |
| Likely properties | 45 | 56 |
| Confirmed raw headline | $3,283,622.94 | $3,796,606.97 |

Moves: 184 can't-tell to Confirmed ($512,984.03); 13 can't-tell to Likely ($141,664.91); 2 Likely to can't-tell ($20,438.00, one address
where ambiguity went up). No Confirmed property moved down. The paper estimate in `docs/PTA-GAP.md` was about 207 properties / $588K.

Published (after the privacy filter withholds 27 Confirmed + 3 Likely properties): Confirmed 765 properties / 502 groups /
$3,740,833.89; Likely 53 properties / $296,816.82. Was $3,234,207.61 / 586 / 380. Reconciles to the cent with `stats.json`
($3,796,606.97 − $55,773.08 withheld).

## Blind check (the gate)
184 newly Confirmed pairs is more than 120, so a random 120 was drawn, seed **20261211**. Two fresh Sonnet reviewers, each alone, saw names +
city + ZIP only (the same view as every earlier label job): 120 same / 0 different / 0 can't tell, both. Two more reviewers saw the street
lines as well (stricter view): 120 / 0 / 0 both. Gate = 0 different and at least 95% same from each: **PASSED**.

Caveats: all four reviewers are the same model; there was no control set of known-different pairs mixed in; the result is very uniform.
A few of the 184 are the same building with different suites, which the spec ("drop unit parts") allows. A person's check would be better.

## Re-scored with the new engine (read-only, no marker written)
- Fresh-200: Confirmed unchanged, 147 of 150 same, 0 different, 3 can't tell. Likely 26 to 25 shown (one went to can't tell): 16 same / 2 different (F030, F172, already known) / 7 can't tell.
- Frozen (already used up, not published): Confirmed 12 of 12 same. Likely 7 same / 2 different / 3 unsure = 77.8%, versus 83.3% for the same set with the engine before the fold. This Likely dip is on an old set; the published fresh Likely rate is unchanged (88.9%).
- Dev: Confirmed 3 of 3; Likely 4 same / 0 different / 3 unsure.
- `bench/sanity.ts` (all rows): 792 Confirmed and 56 Likely, 0 failures.

## Publish checks
`npm run audit -- public-data/live/orgs` passes (539 orgs, 0 failures). A second publish is byte-identical. Each PROPERTY_ID appears
once in Confirmed (765 rows, 765 unique). EIN 770039617 (Somis Christian Community Church) is still Confirmed. The six home-page small-group
cards are picked by closeness to the median, so they can change when the data changes; Somis is not among the six after this publish.
`bench/results.json` has a new `streetFold` block written by `scripts/street-fold/write-results.ts` from the scorer files.
