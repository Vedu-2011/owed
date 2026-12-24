# Claims audit: Owed for Global FinTech (Dec 23, 2026)

Every number and factual claim a judge can read, where it is, where it comes from, and whether they agree.
Checked on branch `gf-audit` (built from `gf`) against a local live-data build, page by page.

**Result:** 98 claim rows: 80 PASS, 18 FIXED, 0 MISMATCH. FIXED means it was wrong, missing or too strong, and is now corrected (the last 2, on cards 3 and 5, later on Dec 23).
No claim is left with no source at all. What I could not fix is in the video and production sections.

Line numbers are from the audit. The baseline row added to the write-ups later on Dec 23 (job 500) moved the lines below it by one or two.

How to read "Where": site pages by path. **DP** = docs/gf/DEVPOST.md, **DL** = docs/gf/DEVPOST-LONG.md,
**FP** = docs/gf/DEVPOST-FINAL-PACK.md, **GC** = docs/gf/GALLERY-CARDS.md, **V** = _video/gf/his/VOICEOVER-HIS.txt (video v5),
**RM** = README.md. The number after it is the line. JSON sources give the key.

Repeated numbers share one row. The long tables on /research and /insights are printed straight from their JSON files, so they
have one row per finding, not one per cell. Older checks, the plan docs and the paper are not in this list, except where noted.

## The headline

| Claim | Where | Source | Result |
|---|---|---|---|
| $3,977,248.02 Confirmed (also $3.98M, $3,977,248, "almost $4 million", $4M) | `/` `/es` `/insights` `/research` `/extension` `/es/insights` `/es/research` `/es/extension` · DP 9,19,33,35 · DL 9,19,33,35,43,68 · FP 18,33,47,49,116,118 · GC 16,18,32 · V 3,7 · RM 25,79 | `public-data/live/insights.json` `totals.cash`; recounted from `public-data/live/download/confirmed.csv` (sum of `cash_usd` per `ein`) | PASS. The match to the group is mine, not the State's; the pages say "Confirmed matches" |
| 487 groups are owed cash | `/` `/es` `/insights` `/research` `/method` `/extension` `/es/insights` `/es/research` `/es/method` `/es/extension` · DP 9,19,33 · DL 9,19,33,43,56,68 · FP 18,33,47,116,118 · GC 16,18,32 · V 3 · RM 28,85 | `public-data/live/insights.json` `totals.groups`; recounted from `public-data/live/download/confirmed.csv` (sum of `cash_usd` per `ein`) | PASS |
| 782 payments / properties | `/insights` `/research` `/method` `/es/insights` `/es/research` `/es/method` · DL 43 · RM 29 | `public-data/live/insights.json` `totals.properties` | PASS |
| 493 groups have a Confirmed record; the State gives no dollar amount for the other 6 | `/research` `/method` `/es/research` `/es/method` | `public-data/live/pipeline.json` `published.confirmedGroups`; `confirmed.csv`: 10 records without an amount, 6 groups with only such records | FIXED. Page said "6 of the records have no dollar amount"; it is 6 groups and 10 records. Changed in `lib/ui/pipeline.ts`, EN + ES |
| One group holds $1,551,911 (39%); without it $2,425,337 for 486 groups | `/` `/es` · DP 19 · DL 19 · FP 33,116 · GC 16 | recounted from `public-data/live/download/confirmed.csv` (sum of `cash_usd` per `ein`): top group $1,551,911.13, 39.02%; rest $2,425,336.89 | PASS |
| $753,010.61 already has a claim started (135 properties); $3,224,237 has none | `/` `/es` · DP 33 · DL 33,43 · FP 47,116 · GC 16 · RM 26,27 | `confirmed.csv`, `claim_status` = pending: 135 rows, $753,010.61; the rest $3,224,237.41 | PASS |
| $228,481 more may belong to 44 groups (Likely, not counted) | `/` `/es` | `public-data/live/index.json` `totals.likely.cents`; `public-data/live/index.json` `totals.likely.orgsWithCash` | PASS |
| Half are owed $1,450 or less / "less than $1,500 each" / the middle group is owed $1,450 | `/` `/es` `/insights` `/es/insights` · DP 61 · DL 92 · FP 75,116 · GC 16 · V 3 · RM 30 | `public-data/live/insights.json` `stats.medianGroupCash`; recounted from `public-data/live/download/confirmed.csv` (sum of `cash_usd` per `ein`): 244 of 487 at or below $1,450, 249 under $1,500 | FIXED in the Devpost text and README ("or less"). Home still says "Half are owed less": 243 of 487 are strictly below (49.9%), fine in plain words |
| Average is $8,167 | `/insights` `/es/insights` | `public-data/live/insights.json` `stats.meanGroupCash` | PASS |
| 297 of 487 are owed less than $2,000; size bands; 8 groups of $50,000+ hold 55% | `/` `/es` `/insights` `/es/insights` | `public-data/live/insights.json` `bySize` (all bands); recounted from `public-data/live/download/confirmed.csv` (sum of `cash_usd` per `ein`) | PASS |
| Santa Clara County: 21 groups, $1,624,307 (biggest county) | `/` `/es` | `public-data/live/places/` county file, recounted by `lib/ui/home-data.ts`; `lib/ui/home-data.ts:104` | FIXED. County counts include 6 groups with no dollar amount, so they add up past 487; a note on the page now says so |
| State file dated Dec 16, 2026; IRS list dated Dec 7, 2026 | `/` `/es` `/check (example)` `/check` `/check/packet` `/org/770039617` `/checkup` `/insights` `/research` `/method` `/extension` `/es/insights` `/es/research` `/es/method` `/es/check` `/es/checkup` `/es/extension` `/es/org` `/es/check/packet` · DP 33,55 · DL 33,43,68,79,121 · FP 47,69,118 · GC 18,32 · RM 20,44,71,102 | `public-data/live/insights.json` `fileDate`; `public-data/live/insights.json` `irsDate` | PASS |
| New since the Dec 2 file: 34 payments, 33 groups, $168,848.71 | `/insights` `/es/insights` · DP 55 · DL 68 · FP 69 · RM 35 | `public-data/live/insights.json` `newSince.newCash`; `public-data/live/insights.json` `newSince.newGroups`; `public-data/live/insights.json` `newSince.newProperties` | PASS |
| BUILD 4 ALL headline: $3,674,775.50 for 469 groups, 581 tests; 469 to 487 | `/research` `/es/research` · DL 68 · FP 118 · GC 18 | `docs/gf/DISCLOSURE.md:22`; `docs/gf/DISCLOSURE.md:21` | PASS |
| 92 properties joined and 39 left | DL 68 | `docs/DATA-NOTES.md:250` | FIXED. Cause was given as the IRS list alone; both files changed |
| Card/sample groups on home (name, city, amount) | `/` `/es` | `public-data/live/orgs/<ein>.json`, read at build time by `lib/ui/home-data.ts` | PASS |

## What was read and matched

| Claim | Where | Source | Result |
|---|---|---|---|
| 3,938,391 State rows | `/research` `/method` `/es/research` `/es/method` · DL 79 · FP 117 · GC 17 · RM 31 | `public-data/live/pipeline.json` `stateRows` | PASS |
| 3,397,770 distinct properties | `/` `/es` `/research` `/method` `/es/research` `/es/method` · FP 117 · GC 17 | `public-data/live/pipeline.json` `stateProperties` | PASS |
| 205,183 California nonprofits on the IRS list | `/` `/es` `/research` `/method` `/es/research` `/es/method` · DL 56,79 · FP 117,126 · GC 17,26 · RM 32,85 | `public-data/live/pipeline.json` `irsGroups` | PASS |
| 61,369,488 name pairs scored; about 59 billion possible | `/` `/es` `/research` `/method` `/es/research` `/es/method` · DL 79 · FP 117 · GC 17 · RM 33,55 | `public-data/live/pipeline.json` `pairsScored`; `public-data/live/pipeline.json` `pairsIfAll` | PASS |
| 287,207 group-looking rows; 287,063 go into the matcher | `/research` `/method` `/es/research` `/es/method` | `public-data/live/pipeline.json` `groupRows`; `public-data/live/pipeline.json` `ownerRowsMatched` | PASS |
| 806 Confirmed, 56 Likely, 253,574 Can't tell | `/research` `/method` `/es/research` `/es/method` | `public-data/live/pipeline.json` `tiers.confirmed`; `public-data/live/pipeline.json` `tiers.likely`; `public-data/live/pipeline.json` `tiers.cantTell` | PASS |
| 24 records in 21 groups held back for privacy | `/` `/es` `/insights` `/research` `/method` `/es/insights` `/es/research` `/es/method` · DL 79 · RM 34 | `public-data/live/pipeline.json` `heldBack.groups`; `public-data/live/pipeline.json` `heldBack.confirmed` | PASS |
| 0 private people published | `/` `/es` `/method` `/es/method` · DL 79,111 · RM 36,118,141 | `public-data/live/pipeline.json` `published.people`; `npm run audit` and `tests/` scan the published files | PASS as "0 found by the scan". FIXED in the long write-up, README, paper and home page: they now say rules can miss one, or "left out" |
| Same rows when run twice: 254,436 rows, 0 differences, key e3eea5f42495 | `/method` `/es/method` · DL 68 · RM 62 | `public-data/live/pipeline.json` `twice.rows`; `public-data/live/pipeline.json` `twice.onlyInSecond`; `public-data/live/pipeline.json` `runKey` | PASS |
| Full match takes about 28 minutes and under 1 GB | `/method` `/es/method` | `public-data/live/pipeline.json` `run.seconds`; `public-data/live/pipeline.json` `run.peakMiB`; `public-data/live/pipeline.json` `twice.peakMiB` | PASS |
| File sizes 168,938,775 and 35,547,799 bytes | `/method` `/es/method` | `docs/DATA-NOTES.md:309`; `docs/DATA-NOTES.md:316` | PASS |
| $873M under group-like names; 92% end like a company; 0.46% matched | `/` `/es` `/research` `/es/research` | `public-data/live/stats.json` `scale.orgLooking.cents`; `public-data/live/stats.json` `scale.endsLikeCompany.cents`; `public-data/live/stats.json` `scale.proven.shareOfDollarsPercent` | PASS |
| Confirmed = same name, same city, plus same ZIP or street, one clear best | `/` `/es` `/org/770039617` `/insights` `/research` `/es/insights` `/es/research` `/es/org` · RM 58 | `docs/MATCHING-SPEC.md:51`; rule itself: `engine/decide.ts`; "ZIP or street" since `docs/STREET-FOLD.md` | PASS on gf. Production still has older wording in places (see "Production") |
| Likely = name score 80 or more and same city | `/method` `/es/method` | `docs/MATCHING-SPEC.md:51` | PASS |
| $2,448,386.87 without the largest property; $1,933,682.58 without the 10 largest | RM 79 | `docs/VALIDATION.md:135`; `docs/VALIDATION.md:137` | PASS |

## How right it is, and how much it misses

| Claim | Where | Source | Result |
|---|---|---|---|
| 100 of 100 newly matched pairs right, 0 wrong (95% range 96.3% to 100%) | `/research` `/method` `/es/research` `/es/method` · DP 34 · DL 34,69 · FP 48,127 · GC 27 · V 7 · RM 71 | `bench/results.json` `fresh2.confirmed.right`; `bench/results.json` `fresh2.confirmed.rangeLow` | PASS. "Right" = both AI reviewers said "same"; pages say "not a person" |
| 147 of 150 right, 0 wrong, 3 unsure (97.5% to 100%) | `/research` `/method` `/es/research` `/es/method` · DL 84 · FP 127 · GC 27 · RM 70,72 | `bench/results.json` `fresh.confirmed.right`; `bench/results.json` `fresh.confirmed.rangeLow` | PASS |
| Street check: 119 of 120 same, 0 different | `/insights` `/research` `/method` `/ok` `/es/insights` `/es/research` `/es/method` | `bench/results.json` `streetFold.same`; `bench/results.json` `streetFold.checked` | PASS |
| First test: 11 of 13 right (57.8% to 95.7%), a real bug found and fixed | `/research` `/method` `/es/research` `/es/method` · DL 84 · RM 73 | `bench/results.json` `previous.confirmedRight`; `bench/results.json` `previous.context.rangeLow`; `docs/DATA-NOTES.md:92` | PASS |
| 0 wrong in 287 decided pairs (147 + 100 + 40), 95% range 98.7% to 100% | DP 34 · DL 34 · FP 48,127 · GC 27 · RM 72 | `docs/VALIDATION.md:7`; range computed by `range95` in `docs/gf/fill.ts` | PASS |
| **Recall headline:** Confirmed holds only about 17% of the real matches I can find, first check (3.5% to 23.5%), 303 counted pairs | `/` `/es` `/research` `/method` `/es/research` `/es/method` · the Floor row of DP, DL and FP; GC card 12; RM; PAPER.md section 4; `docs/VALIDATION.md`; V 7 | `docs/VALIDATION.md:100`; `analysis/recall-v2/results.json` `original.recallConfirmed.high` | PASS. Leads everywhere, by the planner's decision (Dec 23, job 630), because the recorded video says only this one |
| Bigger second recall check: about 20% (13% to 25%), 1,873 pairs | `/research` `/es/research`; DP, DL, FP, GC card 12, RM, PAPER.md | `analysis/recall-v2/results.json` `strict.recall` (20.2%, 13.0% to 25.4%, rounded by the scripts), `countedSampled`; `analysis/recall-v2/REPORT.md:25` | FIXED Dec 23 (job 630): always given second, after the first check's 17% |
| A second computer, with the State's Dec 23 file, found the same 487 groups and $3,977,248.02 | DP, FP (Execution) | `docs/gf/REPRODUCE-MINI.md:6` | PASS. Not an exact rerun of the Dec 16 file; the write-up names the Dec 23 file |
| The reviewers saw only names, city and ZIP, which my rule also uses | DP, FP (The plain limit) | `docs/VALIDATION.md` sections 1 and 2 | PASS |
| 491 pairs drawn for the first recall check, 100 random IRS groups | DL 109 | `docs/VALIDATION.md:52` | PASS |
| The headline is a floor | `/` `/es` `/research` `/method` `/es/research` `/es/method` · DP 35,72 · DL 35,56 · FP 49,86,127 · GC 27 · V 7 · RM 75,77,133 | `docs/VALIDATION.md:10` | PASS in plain words: matches are missed, so the total is probably low. The study counted matches, not missed dollars; no text gives a dollar guess |
| Plain name search finds 375 of 487; Owed finds 112 more ($418,599) | `/research` `/es/research` · DP 35 · DL 35 · FP 49,124 · GC 24 | `analysis/baseline/results.json` `part1.foundGroups`; `analysis/baseline/results.json` `part1.missedGroupsDollars` | PASS |
| Plain search also returns 2,330 more properties ($7.07 million), 749 same-city, 45 of 45 looked real, 284 wrong group or shared name; most not proven wrong | `/research` `/es/research` · DP 35 · DL 35 · FP 49 | `analysis/baseline/results.json` `part2.extraProperties`; `analysis/baseline/results.json` `part2.extraDollars`; `analysis/baseline/REPORT.md:68` | PASS |
| Reviewers are AI, no person checked | `/research` `/method` `/ok` `/es/research` `/es/method` · DP 34,56,76 · DL 34,56,69,84,109,116 · FP 48,70,90,127,140,146 · GC 27 · V 7 · RM 68,135,147 | `docs/VALIDATION.md:9` | PASS |

## Where the money comes from

| Claim | Where | Source | Result |
|---|---|---|---|
| One Commissions payment, $1,528,861.15, is 38.4% of the dollars | `/insights` `/es/insights` · DL 54,82 · FP 125 · GC 25 · V 4 · RM 93 | `public-data/live/insights.json` `byPropertyType.0.cash`; `public-data/live/insights.json` `stats.topPropertyShare` | PASS |
| Accounts Payable: 149 payments, $540,099 | `/insights` `/es/insights` · FP 125 · GC 25 | `public-data/live/insights.json` `byPropertyType.1.cash`; `public-data/live/insights.json` `byPropertyType.1.properties` | PASS |
| Holder kinds and top holders on /insights; "Other" is 25% | `/insights` `/es/insights` · DL 54 · FP 125 · GC 25 | `public-data/live/insights.json` `byHolderKind`, `topHolders` (recounted from `confirmed.csv`) | PASS |
| Elevance 39.2%; top 10 of 362 holders 62.5% (41.4% to 83.0%) | FP 125 · GC 25 · RM 95 | `analysis/REPORT.md:276` | PASS |

## Who is left behind

| Claim | Where | Source | Result |
|---|---|---|---|
| 0.24% of all nonprofits have Confirmed money (0.22% to 0.26%) | `/research` `/es/research` | `analysis/REPORT.md:25` | PASS (487 / 205,183) |
| $50 million+: 6.07% (81 of 1,334) against 0.11%; about 26 times average | `/research` `/es/research` · DL 56 · FP 126 · GC 26 · RM 87 | `analysis/left-behind/REPORT.md:55` | PASS |
| Odds ratio 21.75 (12.74 to 37.15), shown as 22 (13 to 37) | `/research` `/es/research` · DL 56 · FP 126 · GC 26 · RM 88 | `public-data/live/research/left-behind.json` `models.0.terms.7.oddsRatio` (21.7501), `oddsLo`, `oddsHi` | PASS |
| Before 1950: 0.59%, 1.97 (1.36 to 2.85); 2020 or later: 0.04%, 0.18 (0.11 to 0.29) | `/research` `/es/research` · DL 56 · RM 90 | `analysis/left-behind/REPORT.md:143` | PASS |
| Health care 1.27% (58 of 4,558), 3.0 (1.9 to 4.6); one group holds 71% of its dollars | `/research` `/es/research` · DL 56 · RM 92 | `analysis/left-behind/REPORT.md:13` | PASS. Low end is 1.945, so one table on /research shows both 1.95 and 1.94: rounding, not an error |
| Moved address 0.93 (0.61 to 1.42); shared name 0.35 (0.23 to 0.55); upper bound 758 | `/research` `/es/research` | `analysis/left-behind/REPORT.md:189`; `analysis/REPORT.md:258` | PASS |

## The law, the State and the finder math

| Claim | Where | Source | Result |
|---|---|---|---|
| A finder may take at most 10% | `/` `/es` `/check (example)` `/check` `/check/packet` `/org/770039617` `/insights` `/research` `/extension` `/es/insights` `/es/research` `/es/check` `/es/extension` `/es/org` `/es/check/packet` · DP 15,48,72 · DL 15,52,60,94,108 · FP 29,62,86,119,120,121… · GC 19,20,21,24 · V 2,5 · RM 44,96 | `docs/SOURCES.md:91`; `lib/check/sources.ts:50`; https://www.sco.ca.gov/Files-EO/ucp_brochure.pdf (read again Dec 23: "a fee of up to 10 percent of the property’s value") | PASS |
| A deal that asks for a fee before the claim is approved is not valid | `/check (example)` `/check` `/es/check` · DL 61 | `docs/SOURCES.md:91` | PASS |
| FTC: an upfront "processing" fee is a scam | `/check (example)` `/es/check` · DL 94 | `docs/SOURCES.md:95` | PASS. Quote read Dec 17; the FTC site blocks scripts, so it was not re-read today |
| Claiming is free; no time limit | `/` `/es` `/check (example)` `/check` `/check/packet` `/org/770039617` `/checkup` `/insights` `/research` `/method` `/ok` `/extension` `/es/insights` `/es/research` `/es/method` `/es/check` `/es/checkup` `/es/extension` `/es/org` `/es/check/packet` · DP 19 · DL 19,94,106 · FP 33 · RM 7,13 | `docs/SOURCES.md:92`; `lib/check/sources.ts:68` | PASS, brochure read again Dec 23 |
| A finder must disclose what the property is, that the Controller holds it, and where to claim | DL 62 | `docs/SOURCES.md:101` | PASS. Read in the State law PDF Dec 23; the quote was missing from SOURCES.md, now added |
| The State mails a notice to the last address on file, easy to miss | RM 5 | `docs/SOURCES.md:102` | FIXED. README said "nobody tells them". That was false: the law makes the Controller mail a notice for $50 or more. "Easy to miss" is my judgment |
| A group may not know about this money | `/org/770039617` `/es/org` | no study; worded as a possibility | FIXED. Group pages said "Most groups do not know this money exists", which had no source |
| Money ends up at the State when an account goes quiet or a check is never cashed | DL 43 | `docs/SOURCES.md:102` | FIXED. Said "Small groups lose money this way", which had no source |
| Cap does not cover county probate estates | `/check (example)` · DL 63 | `docs/SOURCES.md:93` | PASS |
| Church example: $1,314.20, Simi Valley, State ID 958044643 | `/check (example)` `/check/packet` `/org/770039617` `/es/check` `/es/org` `/es/check/packet` · DP 19,48 · DL 19,52 · FP 33,62,119,122,124,175 · GC 19,22,24 · V 1 | `public-data/live/orgs/770039617.json:1` | PASS |
| On $1,314.20: at most $131.42, keep $1,182.78; at 25% keep $985.65, $328.55 less, $197.13 over | `/check (example)` `/check/packet` `/org/770039617` `/es/check` `/es/org` `/es/check/packet` · DP 48 · DL 52 · FP 62,119,122 · GC 19,22 · V 2 | arithmetic; `lib/check/rules.ts`, tests in `tests/check/` | PASS |
| Up to $397,724.80 in fees (a ceiling) | `/` `/es` `/insights` `/es/insights` · DP 72 · DL 108 · FP 86 · V 4 · RM 96 | `public-data/live/insights.json` `finderFee.maxFeesAvoided` | PASS, always called a ceiling in the write-ups |
| More than $15 billion, over 84 million properties (Controller Malia Cohen, Patch) | `/` `/es` `/method` `/es/method` · DP 21 · DL 21 · FP 35 | `docs/SOURCES.md:75` | PASS |
| "some of it owed to groups like food banks and children's hospitals" | `/method` `/es/method` · DP 21 · DL 21 · FP 35 | `docs/SOURCES.md:76`; the linked Patch page | FIXED Dec 23. Said "churches", which the linked page never mentions. It names food banks and children's hospitals, so the line now does too |
| 52% of nonprofits surveyed have 3 months of cash or less | `/research` `/es/research` · DP 61 · DL 92 · FP 75 | `docs/SOURCES.md:96` | FIXED. Said "of nonprofits"; now "surveyed" |
| What Code of Civil Procedure §1500 and §1501 say; ULC and NAUPA pages | `/method` `/es/method` | https://leginfo.legislature.ca.gov (links on the page; statute text read Dec 22, per `docs/gf/FEEDBACK.md`) | PASS |
| Prof. John V. Orth quote, with permission, no endorsement | `/` `/es` `/method` `/es/method` · DP 69 · DL 102 · FP 83 | `docs/gf/FEEDBACK.md:8` | PASS |
| A treasurer cannot easily tell a fair offer from a bad one | DL 88,94 | no study; opinion | FIXED. "Has no quick way" was a fact with no source; now worded as a judgment |

## Oklahoma

| Claim | Where | Source | Result |
|---|---|---|---|
| $387,614.27 for 165 groups (video: "$387,000") | `/ok` · DP 36 · DL 36 · FP 50,128 · GC 28 · V 8 | `public-data/live/ok/index.json` `totals.confirmed.cents`; `docs/DATA-NOTES.md:282` | PASS |
| 99 right, 0 wrong, 1 unsure of 100 | `/ok` · DP 36 · DL 36 · FP 50,128 · GC 28 | `bench/results.json` `oklahoma.confirmed.right`; `bench/results.json` `oklahoma.confirmed.different` | PASS |
| File dated Oct 29, 2026, no claim status, so "reported" | `/ok` · DP 36 · DL 36 · FP 50,128 · GC 28 · V 8 | `docs/DATA-NOTES.md:288` | PASS |
| Never added to the California number | `/research` `/method` `/ok` `/es/research` `/es/method` · DL 110 · FP 128 · GC 28 · RM 21,134 | separate folder `public-data/live/ok/`; the headline comes only from `public-data/live/insights.json` | FIXED. /method, README and both write-ups said "only California" |

## How it was built, and credit

| Claim | Where | Source | Result |
|---|---|---|---|
| Won Best Education & Social Impact, BUILD 4 ALL (Dec 2026) | `/` `/research` `/method` · DP 17 · DL 17,114 · FP 31 · V 10 · RM 9 | https://devpost.com/software/owed-j7934s | PASS |
| Old work Dec 5–12; new work from Dec 17, 5:30 PM PT | DP 38,75 · DL 38,85,114,115 · FP 52,89,118,139 · GC 18 · RM 42 | `docs/gf/DISCLOSURE.md:7`; `docs/gf/DISCLOSURE.md:24` | PASS |
| "more Spanish pages" are new; first Spanish pages are not | DP 38 · DL 38,114 · FP 52 | `docs/gf/DISCLOSURE.md:20` | FIXED. Listed "Spanish pages" as new |
| Claude Code and Codex wrote the code | `/research` `/method` `/es/research` `/es/method` · DP 38,76 · DL 38,116 · FP 52,90,97,99,140,146 · RM 146 | `docs/gf/DISCLOSURE.md:70`; `docs/CREDITS.md:47` | FIXED. Codex was missing from the Devpost, README, paper and /research |
| No AI in matching, money math or the checker; the site makes no AI call | `/research` `/method` · DP 38,76 · DL 38,116 · FP 52,90,140,146 · RM 147,148 | `engine/`, `lib/check/rules.ts`: no AI package in `package.json` | PASS |
| 1,918 automated tests | DL 79 · FP 118 · GC 18 | `docs/gf/run-facts.json` `testsPassed` | FIXED. Card 3 and the long write-up said 1,179 (Dec 19); both now have the Dec 23 count |
| 1,918 automated tests (/method) | `/method` `/es/method` | `public-data/live/pipeline.json` `tests.passed` | FIXED. Same Dec 23 full run as the write-up and card 3 |
| Two-minute install; four sites; no network calls | `/extension` `/es/extension` · FP 120 · GC 20 | `extension/manifest.json:10`; `extension/manifest.json:13` | FIXED. The page said both "2 minutes" and "about a minute" |
| Extension: "no extra permissions; it runs on four sites only" | FP 120 · GC 20 | `extension/manifest.json:10` | FIXED. Card 5 said "no permissions". There is no `permissions` field, but Chrome will say it can read four sites |
| Extension data: 487 groups, $3,977,248, Dec 16 file | `/extension` | extension data file, checked by `tests/extension/` | PASS |
| Offer answers are not saved | DL 52 · FP 123 · GC 23 | `components/check/CheckView.tsx` is a GET form, so the answers sit in the link | FIXED in both write-ups ("nothing stored" was too strong). Card 8 says it about /checkup, where it is true |
| Pasted letter and check-up answers never leave the browser | `/check (example)` `/check` `/checkup` `/es/check` `/es/checkup` · FP 121 · GC 21 · V 5 | `components/check/`, `components/checkup/`: read in the browser, no request sent | PASS |
| Another project tried this match first (Nov 16, 2026) | DP 72 · DL 85 · FP 86 | `docs/SOURCES.md:99` | PASS |
| Spanish not checked by a native speaker | `/method` `/es/method` · DP 72 · DL 110 · FP 86 · RM 137 | `docs/CREDITS.md` and the site's Spanish note; no reviewer is on file | PASS |
| Check-up has seven questions, each tip with a source | `/checkup` `/es/checkup` · FP 123 · GC 23 | `lib/checkup/content.ts:231` | PASS for the count; tips carry their own source links on the page |
| Extension is not in the Chrome Web Store yet | `/extension` `/es/extension` · FP 120 · GC 20 | `components/extension/content.ts:68` | PASS |
| Every page is built for a 375-pixel phone | FP 124 · GC 24 | `docs/gf/PERF.md` (phone Lighthouse 86 to 100 on the pages measured) | PASS as a design aim; not every page was measured |
| Licenses: code MIT, data CC BY 4.0 | RM 126 | `docs/CREDITS.md:73` | PASS |
| What I made myself: the idea, the rules, the safety wording; AI tools wrote the code | `/method` `/es/method` · DP 76 · DL 117 · FP 90,140 | `docs/CREDITS.md:6`; `docs/gf/DISCLOSURE.md:70` | FIXED in the credits: they said I built "everything" and wrote the motion and 3D myself |
| Data and code are free to download | DP 86 · DL 56,135 · FP 103 · V 7 · RM 45 | public repo (GitHub API, `private: false`); `public-data/live/download/` | PASS, with a video note below |
| Download file sizes and SHA-256 on /research | `/research` `/es/research` | `public-data/live/download/SHA256SUMS.txt:3` | PASS, all 7 recomputed |

## Fixed on this branch
- Codex is now named wherever AI help is described (Devpost, README, paper text, /research EN + ES).
- "Half are owed less than $1,450" is "$1,450 or less" in the write-ups and README.
- "Only California" now says the big number is California only and Oklahoma is separate.
- "52% of nonprofits" is "52% of nonprofits surveyed".
- The home page explains why county counts add up past 487.
- /method and /research: 6 **groups** have no dollar amount (the page said 6 records; there are 10).
- /extension: one install time, 2 minutes.
- Long write-up: dated test count, cause of the 92/39 change, privacy wording, answers sit in the link, "no quick way" softened,
  "load on a slow phone" softened (`docs/PERF.md` says that speed was not proven).
- README: "nobody tells them" was false (CCP §1531 makes the State mail a notice for $50 or more). Now: the State mails a notice to
  the last address on file, and that is easy to miss. Group pages no longer say "most groups don't know".
- Privacy: README, paper and home page no longer promise that no private person can ever slip through.
- `PAPER.pdf` was behind `PAPER.md`; rebuilt with the new `node scripts/gf/paper-pdf.mjs`.
- Credits: AI tools wrote the code, pages, motion and 3D. "I built everything myself" is gone.
- README: second recall check added. Credits: Upstash is used and the repo is public.

## Cards (fixed and redrawn Dec 23, branch `cards-refresh`)
1. **Card 3** now says 1,918 tests, from a full run on Dec 23. To refresh: change `docs/gf/run-facts.json`
   and "passed on Dec 23" in `DEVPOST-LONG.template.md`, then run `node docs/gf/fill.ts`, `node scripts/gallery-cards/render.ts`
   and `node scripts/gf/final-pack.mjs --check-links`.
2. **Card 5** now says "no extra permissions; it runs on four sites only".
3. **Card 12** leads with about 17% from the first check, then gives the bigger check: about 20% (13% to 25%) (job 630).
4. **Every card and the thumbnail** were read again on Dec 23 (gf10 job 240). The State date is now "the State file I used, Dec 16, 2026"
   (the State page shows no file dates) and the IRS list is "posted Dec 8, 2026". Card 1 keeps all text in the middle 75%, and so
   do the thumbnail's number, line, chip and date (its tilted app picture runs off the right edge on purpose).
5. **Card 3** also lists the Chrome extension. **Card 11** no longer says "small groups barely show"; its headline is the measured rate.
6. **Card 12** adds the newer 300-pair check (298 right, 1 wrong, 1 unsure; 152 of the pairs had been checked before), apart from the 287.
   **Card 13** adds that one hospital holds 70% of the Oklahoma money.
7. App pictures inside cards 5, 7, 8 and 13 still print "file of December 16, 2026" or "dated December 7": that is the site's own wording.

## Video (v5, cannot be re-recorded)
1. "A finder just offered to get it back for 25%": a made-up offer. The church and amount are real. The video labels it an example on screen.
2. "Everything for this one is new": true of the four things named next, not of the whole app. The write-up's disclosure has the full split.
3. "100 random matches": drawn at random from newly matched pairs, not from every match.
4. "About 17%": the first recall check. The write-up and site lead with it too. The write-up and /research then add the bigger check (about 20%); home and /method show only the 17% and its range.
5. "All the data and code are free to download": my published data and code are. Raw State files and private label keys are not in the repo.
6. "$1,182" and "$387,000" are cut short from $1,182.78 and $387,614.27. Not wrong for speech.

## Production
https://owed-ashen.vercel.app is behind `gf`. The numbers match; some wording is older. These lines change with the next deploy:
- **Home:** "name and the town both matched" and "matches I checked by name and town" (now also ZIP or street); "Owed has proven that $4M
  belongs" (now "matched"); no note about the 6 groups in the county counts.
- **/research:** "exact ZIP" and "State file has no street address" (old rule); older download sizes and hashes; Claude Code named alone; "6 of the records".
- **/method:** "Street addresses are not compared"; "a person labeled the pairs"; "This is California only"; Upstash "not used yet"; "private repo
  during the event"; "6 of the records".
- **/extension:** "about a minute" and "2 minutes" on one page.
- /org, /checkup and /ok read the same as `gf`.

**"a person labeled the pairs" is the one to fix first:** the reviewers were AI, and the write-up says so. Deploy `gf` before judges look.

## Old write-up (BUILD 4 ALL, already judged)
`docs/DEVPOST.md`, `docs/DEVPOST-PASTE.md` and maybe its live Devpost page still say "Nobody tells the group". Same false line. I left the
old files as they were submitted; the planner can decide whether to edit the live page.

## Not checked
- The FTC page and the two Devpost event pages block scripts. Their quotes and dates come from `docs/SOURCES.md` (opened in a browser Dec 17).
- Whether each group is legally owed the money. Only the State decides that.
