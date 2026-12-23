# Money the State holds for California nonprofits: who has it, who holds it, and what we miss

*Owed research report, consolidated for Global FinTech (Dec 19, 2026). For learning and checking only. Not financial or legal advice. Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.*

*Made by an AI builder (Claude Code) and checked by AI reviewers. No person has reviewed the statistics. Every number below is checked against the study's output files by an automated test (tests/analysis/report-numbers.test.ts).*

This report brings three studies into one. **Who is left behind?** Which kinds of nonprofits have money at the State, and which companies sent it. **How much does Owed miss?** Three looser matching rules, blind-checked. **Where is the money?** By county, rural and urban. The full tables for each study are in the detail files listed in [section 6](#6-files-and-how-to-reproduce).

## Contents

1. [Nine findings](#1-nine-findings)
2. [Data](#2-data)
3. [Methods](#3-methods)
4. [Limits](#4-limits)
5. [Studies we could do together](#5-studies-we-could-do-together)
6. [Files and how to reproduce](#6-files-and-how-to-reproduce)
7. [Appendix: the main tables](#7-appendix-the-main-tables)

## 1. Nine findings

Each finding gives the **estimate**, its **95% range**, **n** (how many organizations, properties or pairs it rests on), what it **means** in plain words, and the main **caveat**. A range is a 95% interval (method in [section 3](#3-methods)). "Confirmed" means the organization's exact name matches the State's record AND an address detail agrees. Findings 2 to 4 and 7 to 9 are associations, not causes.

### Finding 1. About 1 in 421 California nonprofits has Confirmed money at the State, and that count is a floor.

- **Estimate:** 487 of 205,183 California organizations in the IRS file have Confirmed money: 0.24%. Together they are owed $3,977,248.02 in 782 unpaid properties.
- **95% range:** 0.22% to 0.26%.
- **n:** 205,183 organizations (IRS file of 2026-12-07); 487 with Confirmed money (State Controller file of 2026-12-16).
- **Plain meaning:** most nonprofits have nothing at the State that we can find, but a few hundred do, and the money is real and claimable for free.
- **Caveat:** Confirmed is built to be careful, not complete. The earlier blind checks found 0 wrong in 287 decided Confirmed pairs, but recall (how many real matches Owed finds) is only about 17%, with a wide range of 3.5% to 23.5% (docs/VALIDATION.md). Finding 6 sizes part of what is missed. The data holds only properties of about $500 and up.

### Finding 2. Big organizations are far more likely to have money at the State.

- **Estimate:** 6.07% of organizations with $50 million or more in income have Confirmed money, against 0.11% of those in income band 0 (no income on the latest return: mostly small Form 990-N filers and churches). That is about 26 times the statewide share and about 56 times band 0. After adjusting for age, field, type and filing, the odds are 22 times those of band 0.
- **95% range:** 4.91% to 7.48% (top band); 0.09% to 0.13% (band 0); adjusted odds ratio 13 to 37.
- **n:** 1,334 organizations in the top band (81 with Confirmed money); 124,621 in band 0 (135); the model uses all 205,183 (487).
- **Plain meaning:** the bigger the income, the more likely some payment to the organization went unclaimed and ended up at the State. The step-up starts at $1 million (adjusted odds ratio 2.5, range 1.46 to 4.3) and grows with each band.
- **Caveat:** part of this is mechanical. Our file holds only properties of about $500 and up, and bigger organizations receive more payments that can clear $500. Band 0 mixes real $0 and "no return on file". The asset-band model gives the same picture (top band 19 (12 to 30)).

### Finding 3. Very old organizations are more likely, and brand-new ones are rarely on the list.

- **Estimate:** ruled exempt before 1950: 0.59% have Confirmed money; ruled exempt 2020 to 2026: 0.04%. Adjusted, compared with the 1990s: before 1950 about 1.97 times the odds; the 2010s 0.61; the 2020s 0.18.
- **95% range:** 0.46% to 0.75% and 0.03% to 0.06%; adjusted odds ratios 1.36 to 2.8 (before 1950), 0.43 to 0.85 (2010s), 0.11 to 0.29 (2020s).
- **n:** 10,598 organizations ruled before 1950 (62 with Confirmed money); 67,632 ruled 2020 to 2026 (27); model 205,183 (487).
- **Plain meaning:** money has to be sent, go unclaimed and be reported to the State before it shows up, so new organizations have had less time. The 1950s to the 1980s and the 2000s show no clear difference from the 1990s.
- **Caveat:** "ruled" is when the IRS recognized the exemption, not when the group was founded, so age is rough. Time is a likely reason for the new ones, but this data cannot show it (study B in [section 5](#5-studies-we-could-do-together) could).

### Finding 4. Health care stands out among the 14 field groups.

- **Estimate:** 1.27% of health care organizations (NTEE letter E) have Confirmed money, the highest of the 14 groups. After adjusting for size, age, type and filing, the odds are 3.0 times those of youth and human services.
- **95% range:** 0.99% to 1.64%; adjusted odds ratio 1.95 to 4.6.
- **n:** 4,558 health care organizations (58 with Confirmed money); model 205,183 (487).
- **Plain meaning:** hospitals and clinics receive many payments (insurers, patients, vendors), and some of those go unclaimed. Education (adjusted 1.51, range 1.02 to 2.3) and crime and legal, employment (1.94, range 1.06 to 3.5) are also higher, just barely.
- **Caveat:** one health care organization holds 71% of the group's Confirmed dollars, so dollar figures for this group are very uncertain. Count shares are steadier. The health care result holds in all six model versions (2.2 to 3.2).

### Finding 5. A few companies hold most of the dollars, but that is mostly one payment.

- **Estimate:** the biggest holder (the company that sent the money to the State), ELEVANCE HEALTH INC, holds 39.2% of all Confirmed dollars, and the 10 biggest hold 62.5%. A standard concentration score (HHI, the sum of squared shares) is 0.164, the same as about 6.1 equal holders. But 98% of that top holder's dollars is ONE $1,528,861 property (commissions), 38.4% of all Confirmed dollars. Without that one property, the biggest holder (then PAYPAL) has 11.4% and the 10 biggest have 40.2%.
- **95% range:** biggest holder 8.2% to 68.8%; 10 biggest 41.4% to 83.0%; HHI 0.026 to 0.477. Without the one property: 7.2% to 19.3% and 39.5% to 56.0%.
- **n:** 362 holder names (353 when names that differ only by a legal ending are merged), 782 properties, 487 organizations.
- **Plain meaning:** counted by organizations reached, no company dominates: the widest holder, PAYPAL, sent money to 53 of 487 organizations (10.9%), and the 10 widest account for 25.3% of organization-holder pairs (range 23.2% to 30.5%). In dollars, one big payment decides the picture.
- **Caveat:** this says nothing about which companies are careless. The law makes companies send unclaimed money to the State, and we do not know how much each company paid out to nonprofits in all. The ranges are rough (a bootstrap of a maximum), and holder kind is a keyword guess from the name.

### Finding 6. Loosening one rule would add about a quarter more dollars, with no wrong pair found.

- **Estimate:** three looser matching rules were blind-checked (50 random pairs each, two blind AI reviewers, a pair counts only if both say "same"). Rule V1 (name nearly exact, same city, only the ZIP differs) was right on 50 of 50 and adds 91 properties, $934,459.25. Rule V2 (about 50 more short forms, like UNIV for UNIVERSITY) was right on 36 of 50 (72%) and adds about $151,003.29 (dollar-weighted). Together, V1 + V2 add about $1,085,462.54, which is 27.3% on top of the headline. Rule V3 (the IRS "sort name") was right on only 5 of 50 (10%) and adds about $7,157.73.
- **95% range:** V1 precision 92.9% to 100%; V2 58.3% to 82.5%; V3 4.3% to 21.4%. V1 + V2 dollars $968,582.22 to $1,115,032.65 (24.4% to 28.0% of the headline).
- **n:** 50 pairs per rule (150), plus 12 control pairs: 162 pairs in all. Rule populations: 91 (V1), 72 (V2) and 147 (V3) unpaid properties.
- **Plain meaning:** the headline is a floor. A ZIP that does not agree, when the city does, is almost never a real conflict. V2 errs on student chapters whose IRS sort name is their host university. V3 should not be used.
- **Caveat:** one V1 property of over $300,000 (about 30% of V1's dollars) was not in the blind sample. If it were wrong, V1 + V2 would add about $800,000 (about 20% of the headline). The one property both V1 and V2 reach ($642.52) may be counted twice. The reviewers are the same kind of AI and agreed on 162 of 162 pairs, which does not prove they are right. These rules reach about 158 (at most about 181) of the roughly 3,951 real State rows that docs/VALIDATION.md estimates Owed misses (range 2,581 to 22,360). Production matching is unchanged; nothing here is in the headline.

### Finding 7. Organizations that share a name with another are found less often, and part of that is likely Owed missing them.

- **Estimate:** 0.12% of organizations whose exact name belongs to another California organization have Confirmed money, against 0.25% of those with a unique name: a rate ratio of 0.47. Adjusted for size, age and field, the odds ratio is 0.35.
- **95% range:** 0.08% to 0.17% and 0.23% to 0.28%; rate ratio 0.32 to 0.70; adjusted odds ratio 0.23 to 0.55.
- **n:** 21,961 organizations share a name (26 with Confirmed money), 10.7% of all organizations; 183,222 have a unique name (461).
- **Plain meaning:** Owed refuses to guess between look-alike names, so it misses some real matches there. The other detection test, an IRS address change between the Nov and Dec 2026 files, found no hiding effect: organizations whose address changed were found more often, not less (rate ratio 1.94, range 1.30 to 2.90), and after adjusting for size, age and field there is no clear difference (adjusted odds ratio 0.93, range 0.61 to 1.42; 5,533 organizations changed address, 25 with Confirmed money).
- **Caveat:** a different mix (chapters, PTAs, churches) could explain part of the gap. The address test is weak: an address change in the IRS file is not the same as a move since the State's record was written. An upper bound that adds every exact-name match with an address conflict gives 758 organizations (0.37%, range 0.34% to 0.40%), and the size, age and health care patterns stay.

### Finding 8. Rural and urban counties show no clear difference.

- **Estimate:** 0.29% of organizations in nonmetro (rural) counties have Confirmed money, against 0.23% in metro (urban) counties: rural divided by urban = 1.26. After allowing for size (urban organizations are bigger: 3.7% have $5 million or more in income against 2.3% of rural ones), rural counties have 17 against 11.5 expected (observed / expected 1.47); urban 422 against 438.7 expected (0.96).
- **95% range:** 0.18% to 0.47% and 0.21% to 0.25%; rate ratio 0.78 to 2.05; observed / expected 0.86 to 2.36 (rural) and 0.87 to 1.06 (urban).
- **n:** 5,833 organizations in the 21 nonmetro counties (17 with Confirmed money); 182,911 in metro counties (422). 16,439 organizations (48) have no county on file and are left out.
- **Plain meaning:** we found no sign that rural nonprofits are more, or less, likely to have money at the State once size is allowed for. "No clear difference" is not "the same": the rural range is wide.
- **Caveat:** the county is where the IRS mailing address is, not always where the group works. Organizations whose ZIP spans two or more counties have no county here, and rural ZIPs span counties more often.

### Finding 9. Counties differ, but most are too small to rank.

- **Estimate:** among counties with at least 20 Confirmed organizations, the highest share is San Francisco at 0.50% and the lowest is Orange at 0.17%.
- **95% range:** 0.36% to 0.71% (San Francisco); 0.12% to 0.25% (Orange).
- **n:** 6,342 organizations in San Francisco (32 with Confirmed money); 15,818 in Orange (27). 27 of the 59 county rows are hidden (1 to 4 Confirmed organizations, or hidden so a count cannot be worked back out) and 13 have none at all.
- **Plain meaning:** a few big counties can be compared; a county league table would mostly be noise.
- **Caveat:** many comparisons were made, so one pair of counties with ranges that do not overlap can be luck. Where the IRS address is, is not where the money was earned.

## 2. Data

- **All California organizations:** the IRS Exempt Organizations Business Master File for California, file dated 2026-12-07: 205,183 organizations, one per EIN. Fields used: NTEE major group (field), INCOME_CD and ASSET_CD (size bands from the latest return), RULING (year of IRS recognition, for age), SUBSECTION (type of tax-exempt organization), FILING_REQ_CD (which return it files). Field meanings come only from the IRS's own documentation ([SOURCES.md](SOURCES.md)). The Nov 2026 IRS file is used only for the address-change test.
- **Confirmed money:** the organizations Owed publishes with Confirmed money above $0, from the State Controller's unclaimed property file of 2026-12-16 ("$500 and up"): 487 organizations, 782 unpaid properties, $3,977,248.02. The people check removed 26 organizations whose names look like a person; they appear only in the 513 "Confirmed tier" sensitivity row.
- **Holders:** the holder name and property type on each of those 782 properties, as the State wrote them. A holder name that could look like a person is withheld.
- **Looser matching rules:** the matcher's own output for the same State and IRS files (run e3eea5f42495) and the wide recall search from docs/VALIDATION.md. Labels come from two blind AI reviewers. Names, labels and the key stay outside the repo; only aggregates are in [recall-variant/results.json](recall-variant/results.json).
- **Counties:** the county comes from Owed's lookup of each 5-digit ZIP in HUD's ZIP-to-county list; 188,744 organizations have one. Rural or urban: USDA ERS Rural-Urban Continuum Codes 2023 (codes 1 to 3 metro, 4 to 9 nonmetro; 58 counties, 21 nonmetro).
- **Unit:** one organization (one EIN) for findings 1 to 4 and 7 to 9; one property or one organization-holder pair for finding 5; one State property for finding 6.
- **Organizations only.** Rows that look like a private person are left out by rules, and rules can miss one.

## 3. Methods

- **Shares:** organizations with Confirmed money divided by all organizations in the group, with the Wilson 95% score interval.
- **Dollars per organization (detail files):** Confirmed dollars divided by ALL organizations in the group, zeros included, with a bootstrap 95% range (2,000 resamples, seed 20261218), plus the median per Confirmed organization. A dagger (†) marks groups where one organization holds more than half the dollars or fewer than 20 are Confirmed.
- **Model (findings 2 to 4, 7):** logistic regression of "has Confirmed money" on income band + ruling decade + field + type (501(c)(3) or not) + filing group. Odds ratios with Wald 95% intervals. Reference: income band 0, ruled in the 1990s, youth and human services, 501(c)(3), files a full return. Income band was chosen as the size measure before results were seen; the asset band is the check. Because the outcome is rare (about 1 in 421), an odds ratio is close to a rate ratio. Five other versions are in [appendix A5](#a5-the-model-in-six-versions).
- **Detection tests (finding 7):** rate ratios with the log (Katz) interval, and the primary model with an added "address changed" or "name shared" term.
- **Holders (finding 5):** the top-1 and top-10 share, the HHI (sum of squared shares) and its inverse ("same as this many equal holders"), for dollars, properties and organization-holder pairs; again with names that differ only by a legal ending merged, and again without the single largest property. Ranges are a percentile bootstrap over ORGANIZATIONS (2,000 resamples, seed 20261219): an organization is resampled with all its properties. The range answers "if a different set of organizations had been Confirmed, how far could this move?", not measurement error. The Gini is a description only (its point fell outside its own bootstrap range).
- **Looser rules (finding 6):** three rules written and committed before any label existed. 50 random unpaid properties per rule, plus 6 Confirmed and 6 unrelated-name controls, shuffled, 4 batches, meaningless ids. Two blind reviewers (fresh Claude Sonnet subagents) saw only names, cities and ZIPs, and answered "same", "different" or "can't tell". Scored once (a marker file blocks a second scoring); a pair is real only when both say "same". Precision has the Wilson range; extra properties and dollars are the rule's population times precision, with the same range. A dollar-weighted estimate (population dollars times the share of sampled dollars in real pairs; bootstrap, 5,000 resamples, seed 20261283) was added after scoring, with labels unchanged. Combined ranges add low ends together and high ends together, which is wider than needed (the careful direction). Controls: 6 of 6 unrelated pairs called "different"; 5 of 6 Confirmed pairs called "same".
- **Counties (findings 8 and 9):** shares as above; rural vs urban rate ratio with the Katz interval; size adjustment by indirect standardization (expected = each income band's statewide share applied to the county group's organizations), observed / expected with the Byar 95% range.
- **Small cells:** a group with 1 to 4 Confirmed organizations is hidden; if only one cell in a table is hidden, the next smallest is hidden too. Zero is shown. Model terms with fewer than 5 Confirmed organizations are left out. No per-code (1 to 9) county table, because subtraction would reveal hidden counties. This is a courtesy, not secrecy: Confirmed organizations are public on the Owed site.
- **Many tests:** this report shows many groups and about 30 model terms per model. Some ranges that exclude 1 will be luck. The size measure was fixed in advance; the other patterns should be read as worth testing, not as proven.

## 4. Limits

- **Confirmed is not all the money.** Likely and "can't tell" matches are not counted. Recall is low and uncertain (about 17%, range 3.5% to 23.5%). Finding 6 sizes only the part a simple rule can reach.
- **Only the "$500 and up" file.** Organizations with only smaller amounts are not in the data. This also makes the size pattern partly mechanical.
- **No person has checked the labels or the statistics.** Match checks and the finding 6 labels are by AI reviewers. Nobody at the State Controller's office has checked these matches.
- **Size is the band on the latest return, not today's size.** Band 0 is 61% of all organizations and mixes "$0" with "no return on file".
- **Age is the IRS ruling year,** not the founding year.
- **Dollars are heavy-tailed.** One property of $1,528,861 is 38.4% of all Confirmed dollars; the largest single organization holds 39%. Use counts, medians and ranges, not averages.
- **Many groups are small.** Groups with 5 to 20 Confirmed organizations have wide ranges: do not rank them.
- **Holders:** we do not know each company's total payouts, so we cannot say which companies lose money most often. 362 holder names are probably fewer real companies.
- **Looser rules:** 50 pairs per rule gives wide ranges for V2 and V3; one large unsampled V1 property carries about a third of V1's dollars; 4 of the 150 sampled properties have no amount in the State file and count as $0.
- **Counties:** mailing address, not service area; 16,439 organizations have no county; one federal rural list.
- **Association, not cause.** We did not test why larger, older or health care organizations have more money at the State.
- **One state, one date.** California only; State file of 2026-12-16 and IRS file of 2026-12-07.

## 5. Studies we could do together

These are studies a professor or research group could run with us. Each says what it would answer and the data it needs. Owed's code and aggregates are open; private labels and State rows stay private.

**A. How many real owners does Owed miss, by size and field?** Hand-check a stratified random sample of the State's full file (not only our matches) to estimate recall for each size band and field, so findings 2 to 4 can be corrected for detection. *Data needed:* a few hundred State properties drawn at random within strata, checked by a trained person against IRS records; ideally the Controller's own record of which owners were later paid.

**B. Are new organizations rare because of time?** Model how long money takes to reach the State, from the date it went dormant to the date it was reported, and test whether 2020s organizations catch up as they age. *Data needed:* the report year and dormancy date for each property (Controller holder reports), and two or more yearly snapshots of the State file.

**C. Which payers lose track of nonprofit money most often?** Turn finding 5 into a rate: unclaimed dollars per dollar paid to nonprofits, by holder and industry. *Data needed:* each holder's total payments to California nonprofits (the denominator), from holder filings or a partner company; the State's holder reports by year.

**D. Does telling a nonprofit get its money back?** A randomized study: some Confirmed organizations get a plain letter with the free State link, others not yet, and we compare how many claims are paid after 90 days. *Data needed:* the State's claim status per property over time (Owed already reads "paid" and "pending"), ethics approval, and a partner to send the letters. We have not contacted any organization.

**E. Do the patterns hold in other states and with exposure?** Repeat findings 1 to 4 in a second state with a different reporting threshold, and replace yes/no with property counts per dollar of revenue. *Data needed:* another state's public unclaimed property file (Owed already has an Oklahoma reader) and its IRS file; Form 990 revenue lines from the IRS e-file data; the IRS revocation list, to drop organizations that no longer exist.

## 6. Files and how to reproduce

| Finding | Detail file (all tables) | Numbers file | Command |
|---|---|---|---|
| 1 to 5, 7 | [left-behind/REPORT.md](left-behind/REPORT.md) | public-data/live/research/left-behind.json, holders.json | `npx tsx analysis/run.ts` (needs the IRS and match files); `npx tsx analysis/holders.ts` (finding 5 only) |
| 6 | [recall-variant/REPORT.md](recall-variant/REPORT.md) | [recall-variant/results.json](recall-variant/results.json) | the five steps in recall-variant/REPORT.md section 7, then `OUT_DIR=… npx tsx analysis/recall-variant/summary.ts` |
| 8, 9 | [county/REPORT.md](county/REPORT.md) | [county/county-rates.json](county/county-rates.json) | `npx tsx analysis/county/run.ts` |

Seeds: 20261218 (dollar bootstrap), 20261219 (holder bootstrap), 20261280 to 20261284 (blind draw and dollar-weighted bootstrap). Same files in, same JSON out. Input hashes are in the JSON files. The detail files are generated from the JSON (except recall-variant/REPORT.md, written by hand); this file is written by hand and tested against the JSON. Sources: [SOURCES.md](SOURCES.md) (IRS field meanings) and docs/SOURCES.md (State data).

## 7. Appendix: the main tables

### A1. Share with Confirmed money, by income band (finding 2)

IRS INCOME_CD on the latest return. Code 0 mixes "$0" and "no return on file".

| Group | Orgs | With Confirmed money | Share (95% range) |
|---|---:|---:|---|
| 0: $0 | 124,621 | 135 | 0.11% (0.09% to 0.13%) |
| 1: $1 to $9,999 | 6,395 | 8 | 0.13% (0.06% to 0.25%) |
| 2: $10,000 to $24,999 | 3,809 | 5 | 0.13% (0.06% to 0.31%) |
| 3: $25,000 to $99,999 | 17,650 | 31 | 0.18% (0.12% to 0.25%) |
| 4: $100,000 to $499,999 | 26,657 | 62 | 0.23% (0.18% to 0.30%) |
| 5: $500,000 to $999,999 | 7,616 | 21 | 0.28% (0.18% to 0.42%) |
| 6: $1 million to $4.99 million | 11,079 | 52 | 0.47% (0.36% to 0.61%) |
| 7: $5 million to $9.99 million | 2,692 | 27 | 1.00% (0.69% to 1.46%) |
| 8: $10 million to $49.99 million | 3,330 | 65 | 1.95% (1.53% to 2.48%) |
| 9: $50 million or more | 1,334 | 81 | 6.07% (4.91% to 7.48%) |

### A2. By ruling year (finding 3)

| Group | Orgs | With Confirmed money | Share (95% range) |
|---|---:|---:|---|
| Ruled exempt before 1950 | 10,598 | 62 | 0.59% (0.46% to 0.75%) |
| 1950s, or no usable ruling date | 3,825 | 20 | 0.52% (0.34% to 0.81%) |
| 1960s | 9,652 | 33 | 0.34% (0.24% to 0.48%) |
| 1970s | 10,462 | 57 | 0.54% (0.42% to 0.71%) |
| 1980s | 11,884 | 59 | 0.50% (0.39% to 0.64%) |
| 1990s | 18,690 | 70 | 0.37% (0.30% to 0.47%) |
| 2000s | 26,538 | 80 | 0.30% (0.24% to 0.37%) |
| 2010s | 45,902 | 79 | 0.17% (0.14% to 0.21%) |
| 2020 to 2026 | 67,632 | 27 | 0.04% (0.03% to 0.06%) |

### A3. By field, IRS NTEE first letter (finding 4)

| Group | Orgs | With Confirmed money | Share (95% range) |
|---|---:|---:|---|
| Arts, culture, humanities (A) | 14,955 | 25 | 0.17% (0.11% to 0.25%) |
| Education (B) | 20,474 | 68 | 0.33% (0.26% to 0.42%) |
| Environment and animals (C, D) | 8,469 | 10 | 0.12% (0.06% to 0.22%) |
| Health care (E) | 4,558 | 58 | 1.27% (0.99% to 1.64%) |
| Mental health, health groups, medical research (F, G, H) | 5,650 | 12 | 0.21% (0.12% to 0.37%) |
| Crime and legal, employment (I, J) | 3,608 | 15 | 0.42% (0.25% to 0.68%) |
| Food, housing, public safety and disaster relief (K, L, M) | 7,182 | 14 | 0.19% (0.12% to 0.33%) |
| Recreation and sports (N) | 11,784 | 19 | 0.16% (0.10% to 0.25%) |
| Youth development and human services (O, P) | 22,774 | 40 | 0.18% (0.13% to 0.24%) |
| Community improvement (S) | 7,031 | 16 | 0.23% (0.14% to 0.37%) |
| Philanthropy and grantmaking (T) | 11,088 | 17 | 0.15% (0.10% to 0.25%) |
| Religion-related (X) | 25,438 | 32 | 0.13% (0.09% to 0.18%) |
| Other letters (Q, R, U, V, W, Y, Z) | 12,486 | 16 | 0.13% (0.08% to 0.21%) |
| No NTEE code in the IRS file | 49,686 | 145 | 0.29% (0.25% to 0.34%) |

### A4. The primary model (findings 2 to 4)

n = 205,183 organizations, 487 with Confirmed money. "Higher" or "lower" means the whole range is on one side of 1.

| Term (compared with the reference) | Odds ratio (95% range) | Reading |
|---|---|---|
| size: $1 to $24,999 (vs $0 (code 0)) | 1.56 (0.86 to 2.8) | no clear difference |
| size: $25,000 to $99,999 (vs $0 (code 0)) | 1.21 (0.73 to 2.0) | no clear difference |
| size: $100,000 to $499,999 (vs $0 (code 0)) | 1.39 (0.84 to 2.3) | no clear difference |
| size: $500,000 to $999,999 (vs $0 (code 0)) | 1.58 (0.85 to 2.9) | no clear difference |
| size: $1 million to $4.99 million (vs $0 (code 0)) | 2.5 (1.46 to 4.3) | higher |
| size: $5 million to $9.99 million (vs $0 (code 0)) | 4.8 (2.6 to 8.7) | higher |
| size: $10 million to $49.99 million (vs $0 (code 0)) | 8.5 (5.0 to 14) | higher |
| size: $50 million or more (vs $0 (code 0)) | 22 (13 to 37) | higher |
| age: Ruled exempt before 1950 (vs 1990s) | 1.97 (1.36 to 2.8) | higher |
| age: 1950s, or no usable ruling date (vs 1990s) | 1.18 (0.71 to 1.99) | no clear difference |
| age: 1960s (vs 1990s) | 0.97 (0.63 to 1.49) | no clear difference |
| age: 1970s (vs 1990s) | 1.31 (0.91 to 1.88) | no clear difference |
| age: 1980s (vs 1990s) | 1.28 (0.90 to 1.84) | no clear difference |
| age: 2000s (vs 1990s) | 0.91 (0.65 to 1.27) | no clear difference |
| age: 2010s (vs 1990s) | 0.61 (0.43 to 0.85) | lower |
| age: 2020 to 2026 (vs 1990s) | 0.18 (0.11 to 0.29) | lower |
| field: Arts, culture, humanities (A) (vs Youth development and human services (O, P)) | 1.10 (0.67 to 1.83) | no clear difference |
| field: Education (B) (vs Youth development and human services (O, P)) | 1.51 (1.02 to 2.3) | higher |
| field: Environment and animals (C, D) (vs Youth development and human services (O, P)) | 0.73 (0.36 to 1.47) | no clear difference |
| field: Health care (E) (vs Youth development and human services (O, P)) | 3.0 (1.95 to 4.6) | higher |
| field: Mental health, health groups, medical research (F, G, H) (vs Youth development and human services (O, P)) | 1.10 (0.57 to 2.1) | no clear difference |
| field: Crime and legal, employment (I, J) (vs Youth development and human services (O, P)) | 1.94 (1.06 to 3.5) | higher |
| field: Food, housing, public safety and disaster relief (K, L, M) (vs Youth development and human services (O, P)) | 0.91 (0.49 to 1.69) | no clear difference |
| field: Recreation and sports (N) (vs Youth development and human services (O, P)) | 1.54 (0.88 to 2.7) | no clear difference |
| field: Community improvement (S) (vs Youth development and human services (O, P)) | 1.64 (0.90 to 3.0) | no clear difference |
| field: Philanthropy and grantmaking (T) (vs Youth development and human services (O, P)) | 0.77 (0.41 to 1.44) | no clear difference |
| field: Religion-related (X) (vs Youth development and human services (O, P)) | 0.83 (0.48 to 1.41) | no clear difference |
| field: Other letters (Q, R, U, V, W, Y, Z) (vs Youth development and human services (O, P)) | 0.77 (0.43 to 1.39) | no clear difference |
| field: No NTEE code in the IRS file (vs Youth development and human services (O, P)) | 0.90 (0.59 to 1.37) | no clear difference |
| type: Not a 501(c)(3) (vs 501(c)(3)) | 0.75 (0.55 to 1.03) | no clear difference |
| filing: Small: files Form 990-N (vs Files a full return (990, 990-EZ, group)) | 0.63 (0.39 to 1.03) | no clear difference |
| filing: Church, religious or government: not required to file (vs Files a full return (990, 990-EZ, group)) | 1.07 (0.65 to 1.77) | no clear difference |
| filing: Other: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.51 (0.30 to 0.84) | lower |

### A5. The model in six versions

Odds ratio (95% range) for the key terms. Every term of every version is in left-behind/REPORT.md.

| Model version | n | With Confirmed money | Size: top band ($50 million or more) | Ruled exempt before 1950 | Ruled exempt 2020 to 2026 | Health care (E) | Education (B) |
|---|---:|---:|---|---|---|---|---|
| Primary: Confirmed ~ income band + ruling decade + field + type + filing | 205,183 | 487 | 22 (13 to 37) | 1.97 (1.36 to 2.8) | 0.18 (0.11 to 0.29) | 3.0 (1.95 to 4.6) | 1.51 (1.02 to 2.3) |
| Same model with ASSET band instead of income band | 205,183 | 487 | 19 (12 to 30) | 2.1 (1.46 to 3.1) | 0.20 (0.12 to 0.31) | 3.2 (2.1 to 4.8) | 1.44 (0.97 to 2.1) |
| Primary + IRS address changed (only organizations in both IRS files) | 203,904 | 487 | 22 (13 to 38) | 1.96 (1.35 to 2.8) | 0.19 (0.12 to 0.30) | 3.0 (1.97 to 4.6) | 1.51 (1.01 to 2.2) |
| Primary + name shared with another organization | 205,183 | 487 | 18 (10 to 31) | 2.5 (1.71 to 3.7) | 0.17 (0.10 to 0.27) | 3.1 (2.0 to 4.7) | 1.55 (1.04 to 2.3) |
| Primary, outcome = upper-bound set | 205,183 | 758 | 26 (17 to 40) | 1.49 (1.08 to 2.0) | 0.17 (0.12 to 0.25) | 2.2 (1.57 to 3.1) | 1.22 (0.89 to 1.66) |
| Primary, only active 501(c)(3) charities (type term dropped) | 179,599 | 424 | 20 (11 to 36) | 2.5 (1.68 to 3.8) | 0.17 (0.11 to 0.28) | 2.8 (1.82 to 4.3) | 1.51 (1.01 to 2.2) |

Size, age and health care keep their direction in every version. Education is the weakest: its range crosses 1 in two versions.

### A6. How the count changes if "Confirmed" is defined differently (findings 1 and 7)

| Version of "Confirmed" | Orgs with it | Share of all orgs (95% range) |
|---|---:|---|
| Published Confirmed (the headline set) | 487 | 0.24% (0.22% to 0.26%) |
| Every organization in the match output's Confirmed tier, before the people check | 513 | 0.25% (0.23% to 0.27%) |
| Upper bound: Confirmed plus exact-name matches whose address conflicts | 758 | 0.37% (0.34% to 0.40%) |
| Only active 501(c)(3) charities (STATUS 01, SUBSECTION 03) | 424 | 0.24% (0.21% to 0.26%) |

### A7. How concentrated the holders are (finding 5)

| Measure | Holders | Biggest holder's share (95% range) | 10 biggest holders' share (95% range) | HHI (95% range) | Same as this many equal holders |
|---|---:|---|---|---|---:|
| Dollars | 362 | 39.2% (8.2% to 68.8%) | 62.5% (41.4% to 83.0%) | 0.164 (0.026 to 0.477) | 6.1 |
| Properties | 362 | 6.8% (5.3% to 10.5%) | 28.2% (25.7% to 35.9%) | 0.013 (0.012 to 0.023) | 76.1 |
| Organization-holder pairs | 362 | 8.2% (6.2% to 10.5%) | 25.3% (23.2% to 30.5%) | 0.014 (0.012 to 0.020) | 70.9 |
| Dollars, without the single largest property | 362 | 11.4% (7.2% to 19.3%) | 40.2% (39.5% to 56.0%) | 0.027 (0.024 to 0.057) | 37.3 |
| Dollars, legal endings merged | 353 | 39.2% (9.9% to 67.7%) | 64.2% (44.5% to 83.2%) | 0.166 (0.031 to 0.462) | 6.0 |
| Organization-holder pairs, legal endings merged | 353 | 13.7% (10.9% to 16.8%) | 27.0% (25.0% to 32.1%) | 0.023 (0.018 to 0.033) | 43.2 |

### A8. The three looser matching rules (finding 6)

| Rule | Unpaid properties (orgs) | Their dollars | Real in the blind 50 | Precision (95% range) | Extra real properties (95% range) | Extra real dollars, dollar-weighted (95% range) |
|---|---:|---:|---:|---|---|---|
| V1 · same city, ZIP differs | 91 (55) | $934,459.25 | 50 | 100% (92.9% to 100%) | 91 (85 to 91) | $934,459.25 (count-based range $867,785.55 to $934,459.25) |
| V2 · more short forms | 72 (43) | $189,317.40 | 36 | 72% (58.3% to 82.5%) | 52 (42 to 59) | $151,003.29 ($100,796.67 to $180,573.40) |
| V3 · IRS sort name | 147 (60) | $420,371.59 | 5 | 10% (4.3% to 21.4%) | 15 (6 to 31) | $7,157.73 ($1,078.90 to $19,082.82) |

V1's dollar-weighted bootstrap has no spread (every sampled pair was real), so its range is the count-based one. The rules share 8 properties (V1 and V2 share 1, worth $642.52; V2 and V3 share 7).

### A9. Rural and urban (finding 8)

| Group | Orgs | With Confirmed money | Share (95% range) |
|---|---:|---:|---|
| Metro counties (codes 1 to 3) | 182,911 | 422 | 0.23% (0.21% to 0.25%) |
| Nonmetro counties (codes 4 to 9) | 5,833 | 17 | 0.29% (0.18% to 0.47%) |
| No county on file | 16,439 | 48 | 0.29% (0.22% to 0.39%) |

Every county, with its rural-urban code, is in county/REPORT.md.
