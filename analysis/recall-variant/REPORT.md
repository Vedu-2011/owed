# How much is Owed missing? Three looser matching rules, tested (detail)

*The full write-up behind the consolidated report, [analysis/REPORT.md](../REPORT.md). Read that first. Its numbers are in [results.json](results.json) and are checked by tests/analysis/report-numbers.test.ts.*

*Owed, Global FinTech study (gf6), Fri Dec 18, 2026. For learning and checking only. Not financial or legal advice. Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.*

*Made by an AI builder (Claude Code). Every label is from two blind AI reviewers (fresh Claude Sonnet subagents), not a person. No person has checked these labels or the statistics.*

**Production rules are unchanged.** The matcher still produces exactly the published numbers. Nothing here is added to the headline, and nothing here goes to `public-data/`. This report holds aggregates only: no State rows, no amounts per organization, no names of people.

## The short answer

- Owed's Confirmed headline is **$3,977,248.02** (782 published properties, State file of Dec 16, 2026).
- Two of the three looser rules add real money. Rule 1 was right on 50 of 50; rule 2 on 36 of 50 (72%). Together they point to about **$1.09 million more** (95% range **$0.97 million to $1.12 million**) in about **142 more properties** (after removing 1 shared property). That is about **27% on top of the headline** (range 24% to 28%). **But** one single unsampled property in rule 1 is over $300,000; if it were wrong, the two rules would add about $800,000 (about 20%) instead.
- The third rule (using the IRS "sort name") is mostly wrong: **5 of 50** pairs were real. It adds only about **$7,158** (range $1,079 to $19,083).
- These rules recover **at most about 158 of the roughly 3,951** State rows that [VALIDATION.md](../../docs/VALIDATION.md) estimates Owed misses (about 4%). Most of the missing matches sit where a simple looser rule cannot reach them safely (a different city, or another organization with the same-looking name).
- **One big caution:** in rule 1, one property of over $300,000 holds a third of that rule's dollars, and it was **not** in the blind sample. If that one property were wrong, rule 1 would add about $600,000 instead of $934,459.25.

## 1. Question

Owed only confirms a match when the name is exact **and** an address detail agrees. That keeps precision high (0 wrong in 287 decided Confirmed pairs, VALIDATION.md section 2) but it misses real matches (recall about 17%, range 3.5% to 23.5%, VALIDATION.md section 3). How many extra matches, and how many extra dollars, would a few looser rules add, and how often would they be wrong?

## 2. The three looser rules (written before any label existed)

All three only look at properties Owed did **not** confirm and did **not** mark Likely. A property that a rule pairs with two or more different organizations is left out of that rule (the careful choice). Only unpaid properties count toward dollars.

| Rule | Plain words | What it reads |
|---|---|---|
| **V1 · same city, ZIP differs** | Owed's best candidate has a name score of 95 or more, the State city equals the IRS city, and the only things holding it back are a ZIP that does not agree (plus "no address anchor" or "name not exact enough") | The matcher's own output (`matches.parquet`), reason codes |
| **V2 · more short forms** | The two names become the same set of words only after expanding about 50 extra short forms (ST → SAINT, UNIV → UNIVERSITY, HOSP → HOSPITAL, SCH → SCHOOL, …; full list in `variants.sql`), and the city or ZIP agrees | The recall wide search (`wide_pairs.parquet`) |
| **V3 · IRS sort name (renamed or other name)** | The State name has the same words as the IRS SORT_NAME (but not the IRS NAME), and the city or ZIP agrees | The recall wide search |

Code: [`variants.sql`](variants.sql) (rules), [`draw.ts`](draw.ts) (blind draw), [`score.ts`](score.ts) (one-time scoring), [`dollars.ts`](dollars.ts) (dollar-weighted range), [`stats.ts`](stats.ts) (math, tested in `tests/analysis/recall-variant.test.ts`). Inputs: matcher run `e3eea5f42495` on the State file of Dec 16, 2026 and the IRS file of Dec 7, 2026; recall wide search from VALIDATION.md.

Cross-check: V1 gives **91 properties, $934,459.25**, exactly the "held back only by a ZIP conflict and/or no anchor" row in VALIDATION.md section 4, which was computed by a different script. Every one of those 91 also has the same city.

## 3. How the blind check worked

1. Seeds were written in `draw.ts` and committed (commit `c87d764`) **before** any pair was drawn or labelled. As the code runs them: rule samples use `20261280 + i` (V1 20261280, V2 20261281, V3 20261282), the shuffle order uses `20261281`, controls use `20261282` to `20261284`, and the later dollar bootstrap uses `20261283 + i`. A fresh reviewer pointed out that some of these numbers repeat across steps (for example V2's sample seed equals the order seed). The streams are used on different lists, so I kept the committed draw rather than redraw after seeing labels; I note it here.
2. **50 pairs per rule**, drawn at random from that rule's unpaid properties, plus 6 random Confirmed pairs and 6 pairs of unrelated names as controls: 162 pairs in a shuffled order with meaningless ids, 4 batches.
3. **Two blind reviewers** (fresh Claude Sonnet subagents, $0) labelled every pair "same", "different" or "can't tell" ("never guess"). They saw only the State name, city and ZIP and the IRS name, sort name, city and ZIP. They did not see the rule, the score, the reason or the amount.
4. Scored **once** (a marker file blocks a second scoring). A pair counts as a real match only when **both** reviewers said "same". "Can't tell" counts as **not** a match.
5. Ranges: Wilson 95% for shares; extra properties and dollars = the rule's whole population × the share, with the same range. Because dollars can behave unlike counts, I also give a **dollar-weighted** estimate: population dollars × (dollars of real pairs in the sample ÷ all sampled dollars), with a seeded bootstrap range (5,000 resamples, seed `20261283`). That second estimate was added after the one-time scoring; the labels did not change.

### Did the reviewers behave?

- Agreement: **162 of 162** pairs (100%). This is less reassuring than it sounds: both reviewers are the same kind of AI, so they can share blind spots.
- Unrelated-name controls: both said "different" on **6 of 6**.
- Confirmed controls: both said "same" on **5 of 6**. The sixth was a parent-teacher group whose IRS record carries the statewide parent-teacher congress as its legal NAME and the local unit as its sort name. Both reviewers called it "different". Such units have their own IRS number, so Owed's match is probably right, and the reviewers were probably too strict here. My instructions told them that a sort name can be just a host place (a campus for a student chapter), and that may have pushed them toward "different" on this kind of pair. Only one V3 pair in the sample looked like this (both said "can't tell"), so it does not change the V3 result much.

## 4. Results

| Rule | Extra properties (unpaid) | Their dollars | Real in the blind 50 (both "same") | 95% range | Extra real properties | Extra real dollars (count-based) | Extra real dollars (dollar-weighted) |
|---|---:|---:|---:|---|---:|---:|---:|
| V1 · same city, ZIP differs | 91 (55 orgs) | $934,459.25 | **50 of 50 (100%)** | 92.9% to 100% | 91 (85 to 91) | $934,459.25 ($867,785.55 to $934,459.25) | see the caution below |
| V2 · more short forms | 72 (43 orgs) | $189,317.40 | **36 of 50 (72%)** | 58.3% to 82.5% | 52 (42 to 59) | $136,308.53 ($110,437.57 to $156,236.05) | $151,003.29 ($100,796.67 to $180,573.40) |
| V3 · IRS sort name | 147 (60 orgs) | $420,371.59 | **5 of 50 (10%)** | 4.3% to 21.4% | 15 (6 to 31) | $42,037.16 ($18,275.71 to $89,793.43) | $7,157.73 ($1,078.90 to $19,082.82) |

Reviewer answers on the rule samples: V1 50 same · V2 36 same, 12 different, 2 can't tell · V3 5 same, 39 different, 6 can't tell.

**Adding them up.** The three rules share 8 properties (V1 and V2 share 1, worth $642.52; V2 and V3 share 7). Counting V1 in full and V2 by its dollar-weighted estimate:

| | Point | 95% range (low ends added, high ends added) | Share of the $3,977,248.02 headline |
|---|---:|---:|---:|
| V1 + V2 | **$1,085,462.54** | $968,582.22 to $1,115,032.65 | 27.3% (24.4% to 28.0%) |
| V1 + V2 + V3 | $1,092,620.27 | $969,661.12 to $1,134,115.47 | 27.5% |

Adding the low ends together (and the high ends together) makes the combined range a little wider than it needs to be; that is the careful direction. The shared property between V1 and V2 can double-count at most $642.52.

### Plain reading

- **V1 is the clear win.** When the name is (almost) exact, the city agrees and only the ZIP differs, the reviewers found no wrong pair in 50. A plausible reason (not checked): a ZIP on an old State record can differ from the IRS address after a move inside the same city, or when one side uses a PO box. This is also where most of the money is.
- **V2 helps, but needs care.** About 7 in 10 are real. All 12 pairs both reviewers called "different" had the same cause: a student chapter whose IRS sort name is its host university, which matched only after UNIV was expanded to UNIVERSITY. The 2 "can't tell" pairs were a chapter-style sort name and a church whose State name matched only the IRS sort name. So in this sample V2's errors are the host-campus problem again. Some short forms can also mislead in ways 50 pairs may not catch (for example CO read as COUNTY when it meant company). A V2 that skips sort names that are a campus would likely be much more precise, but I did not test that version. V2's dollars track its counts (80% of sampled dollars were in real pairs).
- **V3 should not be used.** The IRS sort name is often not another name for the same organization at all. In the sample it was mostly a **host**: a student chapter, club or support group whose sort name is the university or hospital it belongs to (29 of the 50 pairs had a campus-style State name; 28 of those were called "different" and 1 "can't tell"). The State money belongs to the host, not to the chapter. Owed already blocks the campus case in production (the `host_campus_name` rule). The few real V3 pairs were small, which is why its dollar-weighted estimate (1.7% of sampled dollars) is far below its count-based one.

### The caution on V1's dollars

- V1's biggest property is **over $300,000, about 30% of V1's dollars** (exact amount and share left out: this report gives no per-organization amounts). It was **not** in the random 50. The 50 sampled properties hold $335,650.60 (35.9% of V1's dollars); all were judged real.
- So $598,808.65 of V1's dollars rests on the 50-of-50 result applying to properties nobody labelled. Without the single largest property, V1 adds **about $600,000**, and V1 + V2 adds **about $800,000** (about 20% of the headline). These are rounded to the nearest $100,000 on purpose, so the property's amount cannot be worked out from the exact V1 total.
- The bootstrap gives no range for V1 (every sampled pair was real), so the V1 range above is the count-based Wilson range. It does not capture the "one big property" risk; the stress case above does.

## 5. How this fits the recall estimate

VALIDATION.md estimates about **3,951** real State rows that Owed does not confirm (range 2,581 to 22,360). These three rules find **at most about 158** of them (V1 91 + V2 52 + V3 15, range 133 to 181, before removing the 8 properties two rules share), about **4%**. The rest are mostly:

- same name in a **different city** (the State row's city is often blank, "UNKNOWN" or an old address), and
- names where **another organization looks just as good** ("ambiguous").

A simple rule cannot add those without letting wrong matches in. So the right reading is: **the headline is a floor. Loosening the ZIP rule alone would add roughly a quarter more dollars at no visible cost in precision. Beyond that, the remaining misses are in dollars this study does not size.**

## 6. What this does not show

- **No person checked these labels.** Both reviewers are the same kind of AI and saw only names, city and ZIP. They agreed on every pair, which does not prove they are right.
- 50 pairs per rule gives wide ranges for V2 and V3. V1's 50 of 50 still allows a true rate as low as 92.9%.
- Dollars are dominated by a few properties (see the V1 caution). Count-based and dollar-weighted estimates can differ a lot (V3).
- 4 of the 150 sampled rule properties have no amount in the State file; they count as $0.
- Unpaid properties only, California only, the State's "$500 and up" file of Dec 16, 2026.
- A rule pairing one property with two or more organizations was left out (2 properties in V2, 122 in V3), so V3's population is the less ambiguous part of the sort-name rule.
- This is a study, not a change: the production matcher, the published files and the $3,977,248.02 headline are unchanged.

## 7. Reproduce

```
RUN_DIR=<match run folder> RECALL_DIR=<recall scratch with wide_pairs.parquet> OUT_DIR=<new scratch folder> \
  envsubst < analysis/recall-variant/variants.sql | duckdb -no-agent      # rules → variant_pairs.parquet + counts
RUN_DIR=... OUT_DIR=... npx tsx analysis/recall-variant/draw.ts            # blind files + private key (refuses to run twice)
# two blind reviewers write OUT_DIR/blind-a/labels-N.json and OUT_DIR/blind-b/labels-N.json
OUT_DIR=... npx tsx analysis/recall-variant/score.ts                       # scored.json (refuses to run twice)
OUT_DIR=... npx tsx analysis/recall-variant/dollars.ts                     # dollars.json
```

The scratch folder (names, key, labels) stays outside the repo: `~/Hackathons/_data/owed/gf/gf6/`.
