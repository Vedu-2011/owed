# Owed: matching California's unclaimed-property file to nonprofits, with stated error ranges

**Working paper, v1 · Vedhanth Mellamputi · high-school student, Irvington High School, Fremont, California · Dec 16, 2026 data**
Status: not peer reviewed. Student work; it can be wrong. For learning and checking only. Not financial or legal advice.
Award: Winner: Best Education & Social Impact, BUILD 4 ALL (December 2026), https://devpost.com/software/owed-j7934s
Live tool: https://owed-ashen.vercel.app · Research page: https://owed-ashen.vercel.app/research

## Abstract

California's State Controller publishes a file of unclaimed property. The IRS publishes a list of exempt organizations. I matched the two with plain, deterministic rules (no AI in the matcher) and kept only the most certain tier, called Confirmed, for any dollar total. On the State file dated Dec 16, 2026 and the IRS list dated Dec 7, 2026, Confirmed matches are **$3,977,248.02** across **782** properties held for **487** nonprofit groups. The State's file says a claim is already started on $753,010.61 of that (135 properties). Half of those groups are owed $1,450 or less, and 297 of 487 are owed under $2,000. Two AI reviewers (not a person) read 150 random Confirmed pairs: 147 were the same group, none were different, 3 could not be called (95% range 97.5%–100.0%). The same engine misses real matches: Confirmed holds only about 17% of the real matches I could find in my first check (95% range 3.5% to 23.5%); a bigger second check found about 20% (13% to 25%), so the total is a floor. I describe the data, the method, the checks, the findings, including who is left behind, the legal cap on finder fees, the limits, and five studies I would like to run with a researcher who has better tools than I do.

## 1. Motivation

Many nonprofits run on thin cash. The Nonprofit Finance Fund's 2025 survey summary says "Over half (52%) of respondents reported having 3 months or less of cash on hand" (Nonprofit Finance Fund, 2025 survey executive summary, https://nff.org/wp-content/uploads/NFF-2025-Survey-Executive-Summary-1.pdf). For a group like that, a check of a few hundred dollars that sits in a state account is not small.

California says it holds "more than $15 billion in unclaimed property, representing over 84 million individual properties" (Controller Malia Cohen, quoted by Patch, Mar 2026: https://patch.com/california/across-ca/ca-has-15-billion-unclaimed-property-could-some-it-be-yours). Searching and claiming is free on the State's site. The law lets a paid "investigator" or finder take at most "10 percent of the recovered property" and forbids asking the owner to pay before the claim is approved (Controller, Unclaimed Property Law and Regulations, Feb 2026, CCP §1582: https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf).

The research question that started this: how much of the State's file belongs to organizations that could be found and told, and what does it look like when we do it with rules a person can read?

## 2. Data

All data are public. Rows that look like a private person are dropped at load, and a second check holds back groups that look like a person (21 groups held back). A scan of the published files found no private person, but rules can miss one.

| Source | Date | Size used here |
|---|---|---|
| State Controller, unclaimed property records (California) | Dec 16, 2026 | 3,938,391 rows, 3,397,770 distinct properties |
| IRS Exempt Organizations Business Master File, California | Dec 7, 2026 | 205,183 organizations |

Links and exact quotes are in docs/SOURCES.md. The State file has no EIN for owners, only owner name, street, city and ZIP (any of these can be blank), and the holder (the company that handed the money to the State). That limit shapes every choice below. A look-alike public tool exists; Owed is not the first to search this file.

## 3. Matching method

The rules are in code and in docs/MATCHING-SPEC.md. In short:

1. **Clean names** the same way on both sides: case, accents, punctuation, "and", legal endings, a short list of low-risk abbreviations (for example PTA). No words are dropped from the middle of a name.
2. **Score** each candidate pair: name score = 100 × (0.6 × token overlap + 0.4 × character similarity). The score is a way to find candidates; it never decides alone.
3. **Gates decide the tier, in code.** *Confirmed* needs an exact name after cleanup (or a name the IRS itself lists as an alternate), the same city, the same ZIP or the same street, no conflict in city, ZIP or street, no chapter or local-number clash, and a unique best candidate with a clear lead. *Likely* is weaker and is never added into any total. Everything else is *Can't tell*.
4. **Scale.** 61,369,488 name pairs were scored, out of about 58,900,447,529 if every property were compared to every organization. Tiers: 806 Confirmed pairs (24 of them held back by the people check; 782 properties are published), 56 Likely, 253,574 Can't tell. The whole run is repeated from scratch and gives the same rows (0 rows differ).
5. **Money is added by code only**, each property once, Confirmed only, paid claims at $0.

I did not use AI in the matcher, the money math, or the offer checker.

## 4. Validation

Both checks used two blind Claude reviewers (AI, **not a person**). Each saw only names, city and ZIP, not the score or tier. Disagreements count as "can't tell". Precision means same ÷ (same + different), with a 95% Wilson range.

| Check | Pairs | Confirmed result | Likely result |
|---|---|---|---|
| First check (December 10, 2026), before a fix | 200 | 11 of 13 right; range 57.8%–95.7% | see data notes |
| Fresh random check (December 10, 2026), after the fix | 176 | 147 right, 0 different, 3 can't tell of 150; precision 100.0%, range 97.5%–100.0% | 16 right, 2 different, 8 can't tell; range 67.2–96.9 |
| Newest file, new pairs (Dec 16, 2026) | 100 | 100 right, 0 wrong; 95% lower bound 96.3% | none |

The first check found two wrong Confirmed pairs (a university matched to an honor society that lists the university's name). A rule was added afterward, and the fresh check was drawn after the fix. I changed no rule after seeing the fresh result. In the newest check both reviewers said "same" to every pair, so it cannot show they would have caught a wrong one. **Limits of these checks:** the reviewers are AI and may share blind spots; they read three fields only; "right" means the names, city and ZIP point to the same group, not that the group owns the money; a sample of 150 of 608 Confirmed pairs at the time is not all of them.

**Recall is low, and its range is wide.** In the December 10 accuracy check about two in three "same" pairs had been left as Can't tell. My first recall check (303 counted pairs, download pack validation report, public-data/live/download/VALIDATION.md) found Confirmed holds about 17% of the real matches I could find (95% range 3.5% to 23.5%). A bigger second check (1,873 pairs, analysis/recall-v2/REPORT.md) found about 20% (13% to 25%). Owed therefore under-counts, and the headline is a floor. Matches with no word in common with the State's name are invisible to both studies, and I cannot count them. Three blind checks found 0 wrong in 287 decided Confirmed pairs (a December 11 street-name check is listed on the Research page).

**How much the headline moves.** I did not change the production rules; I re-counted today's Confirmed properties under stricter ones (`VALIDATION.md` section 4). Requiring a name match with no short-form expansion and the same street cuts it to 333 properties and $2,345,349.33. Without the largest property it is $2,448,386.87, and without the ten largest $1,933,682.58. So the dollar headline depends a lot on a few payments; counts and medians are steadier. A second state (Oklahoma, `/ok`) was checked on 100 random Confirmed pairs: 99 same, 0 different, 1 can't tell.

## 5. Findings

All dollars are Confirmed only, State file Dec 16, 2026. Likely is never added in.

1. **One payment is 38.4% of the money.** The largest property type, "Commissions", is a single payment of $1,528,861.15. Without it the total is lower by that share. Medians and counts are more honest than the total here: the middle group is owed $1,450.
2. **Most groups are owed small amounts, but a few hold most of the dollars.** 297 of 487 groups are owed under $2,000 and hold $295,019.18 (7.4% of the dollars); the 50 groups owed $10,000 or more hold $3,097,875.57 (77.9%).
3. **The holder list is short and uneven.** The largest holder in this file is ELEVANCE HEALTH INC (13 groups, $1,557,908.65). By the kinds I could label by rule, banks hold $453,392.93 and insurers $150,004.05; 25.1% of the dollars sit with holders my rules label "other". The rules are crude, so I show that share and do not hide it.
4. **New State rows joined Confirmed.** Since the Dec 2 file, 33 more groups and $168,848.71 joined Confirmed. Some properties also left Confirmed over the same period (claimed or removed), so this is not net growth.
5. **Who is left behind** (analysis/REPORT.md, public-data/live/research/left-behind.json). Of 205,183 California organizations in the IRS file, 487 have Confirmed money. Groups with 50 million dollars or more in income: 6.1%, against 0.11% for those with no income reported (adjusted odds ratio 22 (range 13 to 37)); partly mechanical, because my file only holds payments of about 500 dollars and up. Ruled exempt before 1950: 0.59% (adjusted odds ratio 1.97 (range 1.36 to 2.85)); ruled 2020 or later: 0.04% (0.18 (range 0.11 to 0.29)); the middle decades are not clearly different. Health care: 1.27% (adjusted odds ratio 3.0 (range 1.9 to 4.6)), but one organization holds most of its dollars. These are associations, not causes. Detection check: groups whose IRS address changed are not under-counted. Read the whole report, with its limits, in `analysis/REPORT.md`.
5b. **Who holds the money** (`analysis/holders.ts`, `/explore`). 362 holders owe the 487 groups. The biggest, Elevance Health Inc, holds 39.2% of the dollars, almost all in one property; the top 10 hold 62.5% (95% range 41.4% to 83.0%). By count of properties the list is not that lopsided. Read it with the one-payment caution in finding 1.
6. **Not a Confirmed result:** 285,891 properties worth $873,114,715.36 have owner names that merely look like organizations. Confirmed money is 0.46% of that. The rest is unmatched, not proven to belong to a nonprofit, and should not be quoted as money owed.

## 6. Finder-fee rules

California limits what a paid finder (an "investigator") may take: "not in excess of 10 percent of the recovered property", and no fee may be collected before the claim is approved (CCP §1582, quoted in the Controller's guide above). Claiming yourself is free. If every Confirmed group used a finder at the full 10%, the most they could pay together is **up to $397,724.80**. That number is a ceiling, not a saving: most groups would never hire one. Owed has a plain-rule checker for offers; it cites the same law and makes no AI call.

## 7. Limits

- The dollar totals are California only. The State file has no EIN for owners, so Confirmed relies on name + city + ZIP or street.
- Confirmed is conservative; recall is low (about 17% in my first AI-labeled check; a bigger second check found about 20% (13% to 25%)).
- All accuracy labels are from AI reviewers. No person has checked them.
- Amounts are what the State listed on the file date. Claims already paid are counted as $0 only where the file shows it.
- "Right match" does not mean a group is entitled to the money. The State decides claims.
- I am a student, I have not had this reviewed by a researcher, and I would like it to be.

## 8. Open questions and studies I would like to do with someone

1. **Recall.** Data: a stratified random sample of State rows plus the IRS list. Method: have people with a nonprofit-finance background label several hundred pairs (two raters, report agreement), then estimate recall and precision by stratum with confidence intervals.
2. **Who is left behind.** Data: the full IRS list with revenue and age (and, if available, Form 990 totals). Method: I did a first version (section 5, `analysis/REPORT.md`). A study would use only organizations with a recent return as the denominator (many income-code-0 entries may be inactive), model property counts with exposure instead of yes/no (my file only holds payments of about 500 dollars and up), and report results with the largest single holders removed.
3. **How much would a finder really take?** Data: the Controller's paid-claim counts by claimant type (if the State will share them), plus Owed's ceiling. Method: compare ceiling to realized finder shares; test the "up to 10%" bound.
4. **Where money gets lost: holders and property types.** Data: this file across several State releases (the file changes). Method: track how new properties age and which holders repeat; test whether a handful of holders drive the totals.
5. **Does telling a group help?** Data: opt-in notices to a random half of matched groups, then public claim status later. Method: a randomized comparison. This needs an ethics review and a partner; I would not run it alone.

## 9. Reproducibility

Public data, deterministic code, and the same run twice gives the same rows. The matching rules (docs/MATCHING-SPEC.md), data notes (docs/DATA-NOTES.md), sources (docs/SOURCES.md) and the checks (bench/) are in the project repository. Every number in this paper is filled from the data files by `node docs/gf/paper.ts` and a test (`tests/docs/gf-paper.test.ts`) checks it. The dataset, codebook, reproduce steps and validation report are on the Research page (public-data/live/download/ and the /research page).

## 10. Disclosure

Owed was built Dec 5–12, 2026 for BUILD 4 ALL and improved for the Global FinTech Innovation Challenge. Claude Code (Anthropic) and Codex (OpenAI) wrote the code from my plans; Claude helped draft this paper; I chose the questions, the rules and the limits. Two AI reviewers labeled the accuracy checks.

## References

- Nonprofit Finance Fund. 2025 survey, executive summary. https://nff.org/wp-content/uploads/NFF-2025-Survey-Executive-Summary-1.pdf
- California State Controller. Download Unclaimed Property Records; Unclaimed Property Law and Regulations (Feb 2026), CCP §1582; Investigator Handbook. https://www.sco.ca.gov
- Internal Revenue Service. Exempt Organizations Business Master File Extract. https://www.irs.gov
- Patch. "CA Has $15B In Unclaimed Property: How To Get What You're Owed." Mar 2026.
- Chen, X., Kuenzi, K., Evans, L., and Stewart, A. (2025). True Grit: Exploring Nonprofit Sector Resilience Following Economic Recessions. *Nonprofit Policy Forum* 16(4), 573–601.
- Matveyev, E., and Zeume, S. (2026). Financing Nonprofits. MIT Sloan Working Paper 7409-25.
- Wilson and Slagle (2018). Hidden treasure: a study of unclaimed property management by state government. *Journal of Public Budgeting, Accounting & Financial Management* 30(1), 3–15.
