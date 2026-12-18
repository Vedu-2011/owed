# Who is left behind? California nonprofits with money at the State

*Owed, Global FinTech round 3. For learning and checking only. Not financial or legal advice. Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.*

*Made by an AI builder (Claude Code) and checked by AI reviewers. No person has reviewed the statistics.*

## The three strongest findings

1. **Big organizations are far more likely to have money at the State.** 6.1% of California organizations with $50 million or more in income have Confirmed money, against 0.11% of those reporting $0. Compared with every California organization (0.24%), the biggest band is about 26 times as likely. After adjusting for age, field, type and filing, the odds are 22 times higher (range 13 to 37).
2. **Older organizations are more likely, and brand-new ones are rarely on the list.** Ruled exempt before 1950: 0.59%; ruled exempt 2020 to 2026: 0.04%. This holds after adjusting (2020s odds 0.2 times those of the 1990s). Time is the likely reason: money has to be sent, go unclaimed and be reported to the State first. It is an association, not proof.
3. **Health care stands out among fields.** 1.27% of health care organizations (NTEE letter E) have Confirmed money, the highest of any field, and the odds stay 3.0 times higher (range 1.9 to 4.6) after adjusting for size and age. Dollars per organization in health care are dominated by a single property (71% of its Confirmed dollars sit with one organization), so read the dollar column for it as very uncertain.

## 1. Question

Which kinds of California nonprofits have money sitting at the State, compared with all California nonprofits? In other words: who is more, or less, likely to be found on the Controller's unclaimed property list, by size, age and field?

## 2. Data

- **All California organizations:** the IRS Exempt Organizations Business Master File for California, file dated 2026-12-07. 205,183 organizations. Field meanings come only from the IRS's own documentation (see [SOURCES.md](SOURCES.md)).
- **Organizations with money at the State ("Confirmed"):** the organizations Owed publishes with Confirmed money above $0, from the State Controller's file dated 2026-12-16: 487 organizations, $3,977,248.02 in all. "Confirmed" means the name matches exactly AND an address detail agrees.
- **Group fields used:** NTEE major group (field), INCOME_CD and ASSET_CD (size bands from the latest return), RULING (year of IRS recognition, used for age), SUBSECTION (type of tax-exempt organization), FILING_REQ_CD (what return it must file).
- **Unit:** one organization (one EIN). We count whether it has Confirmed money, not how many properties.

## 3. Method

- **Rates:** for each group, organizations with Confirmed money divided by all organizations in the group, with the Wilson 95% score interval.
- **Dollars per organization:** Confirmed dollars divided by ALL organizations in the group (zeros included), with a bootstrap 95% range (2,000 resamples, seed 20261218). Also the median per Confirmed organization.
- **Model:** logistic regression of "has Confirmed money" on income band + ruling decade + field + type (501(c)(3) or other) + filing group. Odds ratios with Wald 95% intervals. Reference group: reported $0 income, ruled exempt in the 1990s, youth and human services, 501(c)(3), files a full return. Income band was chosen as the size measure before the results were seen, because unclaimed property comes from payments an organization receives; the asset band is the check.
- **Odds ratio in plain words:** 2.0 means the odds of having Confirmed money are twice the odds of the reference group, other things in the model equal. Because the rate is tiny (about 1 in 400), odds and rates are almost the same, so "about 2 times" is also about 2 times the rate.
- **Small cells:** groups with 1 to 4 Confirmed organizations are hidden; if only one in a table is hidden, the next smallest is hidden too. Zero is shown.
- **Reproduce:** `npx tsx analysis/run.ts` (Node v26.3.0, DuckDB v2.0.1 (Cyanoptera) 8d78114e90, seed 20261218). Same files in, same JSON and same report out. Input hashes are in left-behind.json.

## 4. Results

Overall: **487 of 205,183** California organizations in the IRS file have Confirmed money, 0.24% (0.22% to 0.26%). About 1 in 421.

### By income band (IRS INCOME_CD, latest return)
Code 0 means $0 on the latest return. The IRS doc does not say what the code is for an organization with no return on file, so code 0 mixes the two. See the filing table.
| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---:|---:|---|---|---:|
| 0: $0 | 124,621 | 135 | 0.11% (0.09% to 0.13%) | $17.03 ($3.13 to $43.60) | $1,237 |
| 1: $1 to $9,999 | 6,395 | 8 | 0.13% (0.06% to 0.25%) | $4.42 ($0.73 to $10.11) | $1,467 |
| 2: $10,000 to $24,999 | 3,809 | 5 | 0.13% (0.06% to 0.31%) | $1.77 ($0.17 to $4.34) | $651 |
| 3: $25,000 to $99,999 | 17,650 | 31 | 0.18% (0.12% to 0.25%) | $6.36 ($2.62 to $11.39) | $1,306 |
| 4: $100,000 to $499,999 | 26,657 | 62 | 0.23% (0.18% to 0.30%) | $6.62 ($2.90 to $12.28) | $1,102 |
| 5: $500,000 to $999,999 | 7,616 | 21 | 0.28% (0.18% to 0.42%) | $7.89 ($3.30 to $14.57) | $1,751 |
| 6: $1 million to $4.99 million | 11,079 | 52 | 0.47% (0.36% to 0.61%) | $13.49 ($5.44 to $27.28) | $1,015 |
| 7: $5 million to $9.99 million | 2,692 | 27 | 1.00% (0.69% to 1.46%) | $21.40 ($12.42 to $31.94) | $1,500 |
| 8: $10 million to $49.99 million | 3,330 | 65 | 1.95% (1.53% to 2.48%) | $91.63 ($52.40 to $137.75) | $1,964 |
| 9: $50 million or more | 1,334 | 81 | 6.07% (4.91% to 7.48%) | $718.63 ($409.30 to $1,100.56) | $3,122 |

### By asset band (IRS ASSET_CD, latest return)
Same caveat for code 0.
| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---:|---:|---|---|---:|
| 0: $0 | 123,001 | 130 | 0.11% (0.09% to 0.13%) | $17.18 ($3.12 to $43.59) | $1,172 |
| 1: $1 to $9,999 | 10,852 | 7 | 0.06% (0.03% to 0.13%) | $3.60 ($0.41 to $8.35) | $1,965 |
| 2: $10,000 to $24,999 | 5,761 | 11 | 0.19% (0.11% to 0.34%) | $4.29 ($1.40 to $8.21) | $1,125 |
| 3: $25,000 to $99,999 | 15,585 | 29 | 0.19% (0.13% to 0.27%) | $5.11 ($2.21 to $8.71) | $1,033 |
| 4: $100,000 to $499,999 | 20,067 | 50 | 0.25% (0.19% to 0.33%) | $4.23 ($2.82 to $5.83) | $1,158 |
| 5: $500,000 to $999,999 | 7,254 | 26 | 0.36% (0.24% to 0.52%) | $10.65 ($3.77 to $21.48) | $1,357 |
| 6: $1 million to $4.99 million | 12,383 | 48 | 0.39% (0.29% to 0.51%) | $12.27 ($4.99 to $24.52) | $1,059 |
| 7: $5 million to $9.99 million | 3,463 | 32 | 0.92% (0.66% to 1.30%) | $45.41 ($16.12 to $93.30) | $1,508 |
| 8: $10 million to $49.99 million | 4,519 | 60 | 1.33% (1.03% to 1.71%) | $56.35 ($32.91 to $87.08) | $1,909 |
| 9: $50 million or more | 2,298 | 94 | 4.09% (3.35% to 4.98%) | $433.04 ($251.22 to $664.05) | $2,872 |

### By ruling year (IRS RULING, the year the IRS recognized the exemption)
This is when the IRS ruled, not when the group was founded. Older rulings are not the same as older organizations that kept operating.
| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---:|---:|---|---|---:|
| Ruled exempt before 1950 | 10,598 | 62 | 0.59% (0.46% to 0.75%) | $36.07 ($16.40 to $66.00) | $1,773 |
| 1950s | 3,456 | hidden | hidden | hidden | hidden |
| 1960s | 9,652 | 33 | 0.34% (0.24% to 0.48%) | $15.55 ($7.09 to $25.78) | $2,002 |
| 1970s | 10,462 | 57 | 0.54% (0.42% to 0.71%) | $30.78 ($15.17 to $50.13) | $1,510 |
| 1980s | 11,884 | 59 | 0.50% (0.39% to 0.64%) | $31.61 ($10.56 to $67.79) | $1,380 |
| 1990s | 18,690 | 70 | 0.37% (0.30% to 0.47%) | $96.79 ($7.89 to $271.15) | $1,213 |
| 2000s | 26,538 | 80 | 0.30% (0.24% to 0.37%) | $14.05 ($7.40 to $23.15) | $1,432 |
| 2010s | 45,902 | 79 | 0.17% (0.14% to 0.21%) | $5.29 ($3.13 to $8.38) | $1,125 |
| 2020 to 2026 | 67,632 | 27 | 0.04% (0.03% to 0.06%) | $1.89 ($0.52 to $4.28) | $1,046 |
| No usable ruling date | 369 | hidden | hidden | hidden | hidden |

### By field (IRS NTEE code, first letter; our 14 groups)
NTEE is the IRS's own classification of the main activity. A large share of organizations have no NTEE code.
| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---:|---:|---|---|---:|
| Arts, culture, humanities (A) | 14,955 | 25 | 0.17% (0.11% to 0.25%) | $4.60 ($1.65 to $8.60) | $1,038 |
| Education (B) | 20,474 | 68 | 0.33% (0.26% to 0.42%) | $21.29 ($10.02 to $37.57) | $1,721 |
| Environment and animals (C, D) | 8,469 | 10 | 0.12% (0.06% to 0.22%) | $2.30 ($0.87 to $4.05) | $1,570 |
| Health care (E) | 4,558 | 58 | 1.27% (0.99% to 1.64%) | $477.85 ($78.82 to $1,250.69) | $3,023 |
| Mental health, health groups, medical research (F, G, H) | 5,650 | 12 | 0.21% (0.12% to 0.37%) | $21.14 ($2.44 to $52.98) | $1,683 |
| Crime and legal, employment (I, J) | 3,608 | 15 | 0.42% (0.25% to 0.68%) | $9.86 ($3.61 to $18.45) | $1,532 |
| Food, housing, public safety and disaster relief (K, L, M) | 7,182 | 14 | 0.19% (0.12% to 0.33%) | $6.63 ($1.57 to $14.95) | $1,481 |
| Recreation and sports (N) | 11,784 | 19 | 0.16% (0.10% to 0.25%) | $4.11 ($1.43 to $8.21) | $1,128 |
| Youth development and human services (O, P) | 22,774 | 40 | 0.18% (0.13% to 0.24%) | $4.42 ($2.32 to $7.00) | $1,506 |
| Community improvement (S) | 7,031 | 16 | 0.23% (0.14% to 0.37%) | $8.72 ($2.30 to $18.49) | $1,331 |
| Philanthropy and grantmaking (T) | 11,088 | 17 | 0.15% (0.10% to 0.25%) | $3.50 ($1.12 to $7.05) | $970 |
| Religion-related (X) | 25,438 | 32 | 0.13% (0.09% to 0.18%) | $4.27 ($1.72 to $8.33) | $1,208 |
| Other letters (Q, R, U, V, W, Y, Z) | 12,486 | 16 | 0.13% (0.08% to 0.21%) | $7.98 ($1.46 to $19.18) | $1,593 |
| No NTEE code in the IRS file | 49,686 | 145 | 0.29% (0.25% to 0.34%) | $12.38 ($7.93 to $17.85) | $1,226 |

### By tax-exempt type (IRS SUBSECTION)
| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---:|---:|---|---|---:|
| 501(c)(10) Domestic fraternal society | 745 | 0 | 0.00% (0.00% to 0.51%) | $0 | - |
| 501(c)(12) Benevolent life insurance, mutual ditch | 758 | 5 | 0.66% (0.28% to 1.53%) | $10.60 ($1.43 to $22.44) | $1,744 |
| 501(c)(1) Government instrumentality | 39 | 0 | 0.00% (0.00% to 8.97%) | $0 | - |
| 501(c)(2) Title-holding corporation | 474 | hidden | hidden | hidden | hidden |
| 501(c)(3) Charitable, educational, religious and similar | 179,787 | 424 | 0.24% (0.21% to 0.26%) | $20.94 ($9.82 to $40.24) | $1,491 |
| 501(c)(4) Civic league, social welfare | 5,609 | 13 | 0.23% (0.14% to 0.40%) | $3.89 ($1.61 to $6.84) | $1,472 |
| 501(c)(5) Labor, agricultural | 4,150 | 12 | 0.29% (0.17% to 0.50%) | $20.70 ($3.68 to $48.42) | $1,739 |
| 501(c)(6) Business league, chamber of commerce | 5,339 | 24 | 0.45% (0.30% to 0.67%) | $15.77 ($4.91 to $30.44) | $1,000 |
| 501(c)(7) Social and recreational club | 4,027 | 5 | 0.12% (0.05% to 0.29%) | $2.20 ($0.31 to $4.80) | $1,293 |
| 501(c)(8) Fraternal beneficiary society | 2,141 | hidden | hidden | hidden | hidden |
| 501(c)(9) Voluntary employees' beneficiary association | 491 | 0 | 0.00% (0.00% to 0.78%) | $0 | - |
| Other subsection codes | 1,623 | 0 | 0.00% (0.00% to 0.24%) | $0 | - |

### By filing requirement (IRS FILING_REQ_CD; our 4 groups)
| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---:|---:|---|---|---:|
| Files a full return (990, 990-EZ, group) | 56,351 | 306 | 0.54% (0.49% to 0.61%) | $29.07 ($20.43 to $40.06) | $1,500 |
| Small: files Form 990-N | 100,000 | 85 | 0.08% (0.07% to 0.11%) | $3.69 ($1.80 to $6.21) | $1,044 |
| Church, religious or government: not required to file | 34,394 | 74 | 0.22% (0.17% to 0.27%) | $55.12 ($6.60 to $148.95) | $1,784 |
| Other: not required to file | 14,438 | 22 | 0.15% (0.10% to 0.23%) | $5.18 ($2.02 to $9.04) | $1,955 |

Per-letter NTEE results (all 26 letters) are in left-behind.json under "field-letter". The income-band table above has 10 rows.

### The model: what is still true after adjusting for the other things?

**Primary: Confirmed ~ income band + ruling decade + field + type + filing.** n = 205,183 organizations, 487 with Confirmed money, converged in 12 steps.

| Compared with the reference | Odds ratio (95% range) | In plain words |
|---|---|---|
| size: $1 to $9,999 up to $24,999 (vs $0 (code 0)) | 1.6 (0.9 to 2.8) | no clear difference (about 1.6 times, range 0.9 to 2.8, includes 1) |
| size: $25,000 to $99,999 (vs $0 (code 0)) | 1.2 (0.7 to 2.0) | no clear difference (about 1.2 times, range 0.7 to 2.0, includes 1) |
| size: $100,000 to $499,999 (vs $0 (code 0)) | 1.4 (0.8 to 2.3) | no clear difference (about 1.4 times, range 0.8 to 2.3, includes 1) |
| size: $500,000 to $999,999 (vs $0 (code 0)) | 1.6 (0.9 to 2.9) | no clear difference (about 1.6 times, range 0.9 to 2.9, includes 1) |
| size: $1 million to $4.99 million (vs $0 (code 0)) | 2.5 (1.5 to 4.3) | higher odds: about 2.5 times (range 1.5 to 4.3) |
| size: $5 million to $9.99 million (vs $0 (code 0)) | 4.8 (2.6 to 8.7) | higher odds: about 4.8 times (range 2.6 to 8.7) |
| size: $10 million to $49.99 million (vs $0 (code 0)) | 8.5 (5.0 to 14) | higher odds: about 8.5 times (range 5.0 to 14) |
| size: $50 million or more (vs $0 (code 0)) | 22 (13 to 37) | higher odds: about 22 times (range 13 to 37) |
| age: Ruled exempt before 1950 (vs 1990s) | 2.0 (1.4 to 2.8) | higher odds: about 2.0 times (range 1.4 to 2.8) |
| age: 1950s (vs 1990s) | 1.2 (0.7 to 2.0) | no clear difference (about 1.2 times, range 0.7 to 2.0, includes 1) |
| age: 1960s (vs 1990s) | 1.0 (0.6 to 1.5) | no clear difference (about 1.0 times, range 0.6 to 1.5, includes 1) |
| age: 1970s (vs 1990s) | 1.3 (0.9 to 1.9) | no clear difference (about 1.3 times, range 0.9 to 1.9, includes 1) |
| age: 1980s (vs 1990s) | 1.3 (0.9 to 1.8) | no clear difference (about 1.3 times, range 0.9 to 1.8, includes 1) |
| age: 2000s (vs 1990s) | 0.9 (0.6 to 1.3) | no clear difference (about 0.9 times, range 0.6 to 1.3, includes 1) |
| age: 2010s (vs 1990s) | 0.6 (0.4 to 0.9) | lower odds: about 1.6 times lower (range 1.2 to 2.3 times lower) |
| age: 2020 to 2026 (vs 1990s) | 0.2 (0.1 to 0.3) | lower odds: about 5.5 times lower (range 3.4 to 8.7 times lower) |
| age: No usable ruling date (vs 1990s) | 1.2 (0.2 to 8.9) | no clear difference (about 1.2 times, range 0.2 to 8.9, includes 1) |
| field: Arts, culture, humanities (A) (vs Youth development and human services (O, P)) | 1.1 (0.7 to 1.8) | no clear difference (about 1.1 times, range 0.7 to 1.8, includes 1) |
| field: Education (B) (vs Youth development and human services (O, P)) | 1.5 (1.0 to 2.3) | higher odds: about 1.5 times (range 1.0 to 2.3) |
| field: Environment and animals (C, D) (vs Youth development and human services (O, P)) | 0.7 (0.4 to 1.5) | no clear difference (about 0.7 times, range 0.4 to 1.5, includes 1) |
| field: Health care (E) (vs Youth development and human services (O, P)) | 3.0 (1.9 to 4.6) | higher odds: about 3.0 times (range 1.9 to 4.6) |
| field: Mental health, health groups, medical research (F, G, H) (vs Youth development and human services (O, P)) | 1.1 (0.6 to 2.1) | no clear difference (about 1.1 times, range 0.6 to 2.1, includes 1) |
| field: Crime and legal, employment (I, J) (vs Youth development and human services (O, P)) | 1.9 (1.1 to 3.5) | higher odds: about 1.9 times (range 1.1 to 3.5) |
| field: Food, housing, public safety and disaster relief (K, L, M) (vs Youth development and human services (O, P)) | 0.9 (0.5 to 1.7) | no clear difference (about 0.9 times, range 0.5 to 1.7, includes 1) |
| field: Recreation and sports (N) (vs Youth development and human services (O, P)) | 1.5 (0.9 to 2.7) | no clear difference (about 1.5 times, range 0.9 to 2.7, includes 1) |
| field: Community improvement (S) (vs Youth development and human services (O, P)) | 1.6 (0.9 to 3.0) | no clear difference (about 1.6 times, range 0.9 to 3.0, includes 1) |
| field: Philanthropy and grantmaking (T) (vs Youth development and human services (O, P)) | 0.8 (0.4 to 1.4) | no clear difference (about 0.8 times, range 0.4 to 1.4, includes 1) |
| field: Religion-related (X) (vs Youth development and human services (O, P)) | 0.8 (0.5 to 1.4) | no clear difference (about 0.8 times, range 0.5 to 1.4, includes 1) |
| field: Other letters (Q, R, U, V, W, Y, Z) (vs Youth development and human services (O, P)) | 0.8 (0.4 to 1.4) | no clear difference (about 0.8 times, range 0.4 to 1.4, includes 1) |
| field: No NTEE code in the IRS file (vs Youth development and human services (O, P)) | 0.9 (0.6 to 1.4) | no clear difference (about 0.9 times, range 0.6 to 1.4, includes 1) |
| type: Not a 501(c)(3) (vs 501(c)(3)) | 0.8 (0.5 to 1.0) | no clear difference (about 0.8 times, range 0.5 to 1.0, includes 1) |
| filing: Small: files Form 990-N (vs Files a full return (990, 990-EZ, group)) | 0.6 (0.4 to 1.0) | no clear difference (about 0.6 times, range 0.4 to 1.0, includes 1) |
| filing: Church, religious or government: not required to file (vs Files a full return (990, 990-EZ, group)) | 1.1 (0.7 to 1.8) | no clear difference (about 1.1 times, range 0.7 to 1.8, includes 1) |
| filing: Other: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.5 (0.3 to 0.8) | lower odds: about 2.0 times lower (range 1.2 to 3.3 times lower) |


Clearly higher odds (range stays above 1): $1 million to $4.99 million; $5 million to $9.99 million; $10 million to $49.99 million; $50 million or more; Ruled exempt before 1950; Education (B); Health care (E); Crime and legal, employment (I, J).

Clearly lower odds (range stays below 1): 2010s; 2020 to 2026; Other: not required to file.

Everything else has a range that includes 1: no clear difference.

## 5. Is the answer an artifact of how we find money? (detection bias)

Confirmed needs the name AND an address detail to agree, and it will not name an organization whose exact name belongs to more than one California organization. Both rules can make some real matches invisible. We tested each.

**Test 1: did the IRS address change?** We compared the IRS file of Nov 2026 with the one of Dec 2026 (matched by EIN).

| IRS address | Orgs | With Confirmed money | Share (95% range) |
|---|---:|---:|---|
| Changed | 5,533 | 25 | 0.45% (0.31% to 0.67%) |
| Did not change | 198,371 | 462 | 0.23% (0.21% to 0.26%) |
| Not in the older file (cannot tell) | 1,279 | 0 | 0.00% (0.00% to 0.30%) |

If moving hid organizations from us, the "changed" group would have a LOWER rate. It has a higher one: rate ratio 1.94 (1.30 to 2.90). After adjusting for size, age and field the odds ratio is 0.93 (0.61 to 1.42), which is no clear difference. **So this test found no sign that moves hide matches.** It is a weak test: only 5,533 organizations changed address, an address change in the IRS file is not the same as a move since the Controller's record was written, and the 1,279 newest organizations cannot be tested.

**Test 2: does another organization share the exact name?**

| Name | Orgs | With Confirmed money | Share (95% range) |
|---|---:|---:|---|
| Unique in the IRS file | 183,222 | 461 | 0.25% (0.23% to 0.28%) |
| Shared with at least one other org | 21,961 | 26 | 0.12% (0.08% to 0.17%) |

Organizations that share a name are about half as likely to be Confirmed: rate ratio 0.47 (0.32 to 0.70); adjusted odds ratio 0.35 (0.23 to 0.55). They are 10.7% of all organizations. **This is a real detection effect, by design:** the match refuses to guess between look-alike names. Their true rate is probably higher than we can see.

**Test 3: an upper bound.** Add every organization with an exact name match whose address conflicts (street, ZIP or city) and nothing else is wrong. That is 245 more organizations (never verified). The count would go from 487 to 758 (0.37% of all organizations), and the size pattern would stay: see the "upper bound" model below.

### How the answer changes if "Confirmed" is defined differently

| Version of "Confirmed" | Orgs with it | Share of all orgs (95% range) |
|---|---:|---|
| Published Confirmed (the headline set) | 487 | 0.24% (0.22% to 0.26%) |
| Every organization in the match output's Confirmed tier, before the people check | 513 | 0.25% (0.23% to 0.27%) |
| Upper bound: Confirmed plus exact-name matches whose address conflicts | 758 | 0.37% (0.34% to 0.40%) |
| Only active 501(c)(3) charities (STATUS 01, SUBSECTION 03) | 424 | 0.24% (0.21% to 0.26%) |

### Other versions of the model

The main pattern (bigger, older and health care organizations more likely) holds in every version below. The numbers move a little.

**Same model with ASSET band instead of income band.** n = 205,183 organizations, 487 with Confirmed money, converged in 12 steps.

| Compared with the reference | Odds ratio (95% range) | In plain words |
|---|---|---|
| size: $1 to $9,999 up to $24,999 (vs $0 (code 0)) | 1.2 (0.7 to 2.0) | no clear difference (about 1.2 times, range 0.7 to 2.0, includes 1) |
| size: $25,000 to $99,999 (vs $0 (code 0)) | 1.4 (0.9 to 2.3) | no clear difference (about 1.4 times, range 0.9 to 2.3, includes 1) |
| size: $100,000 to $499,999 (vs $0 (code 0)) | 1.7 (1.1 to 2.7) | higher odds: about 1.7 times (range 1.1 to 2.7) |
| size: $500,000 to $999,999 (vs $0 (code 0)) | 2.4 (1.4 to 4.0) | higher odds: about 2.4 times (range 1.4 to 4.0) |
| size: $1 million to $4.99 million (vs $0 (code 0)) | 2.5 (1.5 to 4.0) | higher odds: about 2.5 times (range 1.5 to 4.0) |
| size: $5 million to $9.99 million (vs $0 (code 0)) | 5.4 (3.2 to 9.2) | higher odds: about 5.4 times (range 3.2 to 9.2) |
| size: $10 million to $49.99 million (vs $0 (code 0)) | 7.2 (4.4 to 12) | higher odds: about 7.2 times (range 4.4 to 12) |
| size: $50 million or more (vs $0 (code 0)) | 19 (12 to 30) | higher odds: about 19 times (range 12 to 30) |
| age: Ruled exempt before 1950 (vs 1990s) | 2.1 (1.5 to 3.1) | higher odds: about 2.1 times (range 1.5 to 3.1) |
| age: 1950s (vs 1990s) | 1.3 (0.7 to 2.1) | no clear difference (about 1.3 times, range 0.7 to 2.1, includes 1) |
| age: 1960s (vs 1990s) | 1.0 (0.6 to 1.5) | no clear difference (about 1.0 times, range 0.6 to 1.5, includes 1) |
| age: 1970s (vs 1990s) | 1.4 (1.0 to 2.0) | no clear difference (about 1.4 times, range 1.0 to 2.0, includes 1) |
| age: 1980s (vs 1990s) | 1.3 (0.9 to 1.9) | no clear difference (about 1.3 times, range 0.9 to 1.9, includes 1) |
| age: 2000s (vs 1990s) | 0.9 (0.7 to 1.3) | no clear difference (about 0.9 times, range 0.7 to 1.3, includes 1) |
| age: 2010s (vs 1990s) | 0.6 (0.5 to 0.9) | lower odds: about 1.6 times lower (range 1.1 to 2.2 times lower) |
| age: 2020 to 2026 (vs 1990s) | 0.2 (0.1 to 0.3) | lower odds: about 5.1 times lower (range 3.2 to 8.2 times lower) |
| age: No usable ruling date (vs 1990s) | 1.2 (0.2 to 9.1) | no clear difference (about 1.2 times, range 0.2 to 9.1, includes 1) |
| field: Arts, culture, humanities (A) (vs Youth development and human services (O, P)) | 1.0 (0.6 to 1.6) | no clear difference (about 1.0 times, range 0.6 to 1.6, includes 1) |
| field: Education (B) (vs Youth development and human services (O, P)) | 1.4 (1.0 to 2.1) | no clear difference (about 1.4 times, range 1.0 to 2.1, includes 1) |
| field: Environment and animals (C, D) (vs Youth development and human services (O, P)) | 0.7 (0.3 to 1.3) | no clear difference (about 0.7 times, range 0.3 to 1.3, includes 1) |
| field: Health care (E) (vs Youth development and human services (O, P)) | 3.2 (2.1 to 4.8) | higher odds: about 3.2 times (range 2.1 to 4.8) |
| field: Mental health, health groups, medical research (F, G, H) (vs Youth development and human services (O, P)) | 1.1 (0.6 to 2.2) | no clear difference (about 1.1 times, range 0.6 to 2.2, includes 1) |
| field: Crime and legal, employment (I, J) (vs Youth development and human services (O, P)) | 2.0 (1.1 to 3.6) | higher odds: about 2.0 times (range 1.1 to 3.6) |
| field: Food, housing, public safety and disaster relief (K, L, M) (vs Youth development and human services (O, P)) | 0.7 (0.4 to 1.3) | no clear difference (about 0.7 times, range 0.4 to 1.3, includes 1) |
| field: Recreation and sports (N) (vs Youth development and human services (O, P)) | 1.5 (0.9 to 2.6) | no clear difference (about 1.5 times, range 0.9 to 2.6, includes 1) |
| field: Community improvement (S) (vs Youth development and human services (O, P)) | 1.4 (0.8 to 2.6) | no clear difference (about 1.4 times, range 0.8 to 2.6, includes 1) |
| field: Philanthropy and grantmaking (T) (vs Youth development and human services (O, P)) | 0.7 (0.4 to 1.3) | no clear difference (about 0.7 times, range 0.4 to 1.3, includes 1) |
| field: Religion-related (X) (vs Youth development and human services (O, P)) | 0.8 (0.5 to 1.3) | no clear difference (about 0.8 times, range 0.5 to 1.3, includes 1) |
| field: Other letters (Q, R, U, V, W, Y, Z) (vs Youth development and human services (O, P)) | 0.7 (0.4 to 1.3) | no clear difference (about 0.7 times, range 0.4 to 1.3, includes 1) |
| field: No NTEE code in the IRS file (vs Youth development and human services (O, P)) | 0.8 (0.5 to 1.3) | no clear difference (about 0.8 times, range 0.5 to 1.3, includes 1) |
| type: Not a 501(c)(3) (vs 501(c)(3)) | 0.7 (0.5 to 1.0) | no clear difference (about 0.7 times, range 0.5 to 1.0, includes 1) |
| filing: Small: files Form 990-N (vs Files a full return (990, 990-EZ, group)) | 0.7 (0.5 to 1.1) | no clear difference (about 0.7 times, range 0.5 to 1.1, includes 1) |
| filing: Church, religious or government: not required to file (vs Files a full return (990, 990-EZ, group)) | 1.2 (0.8 to 1.9) | no clear difference (about 1.2 times, range 0.8 to 1.9, includes 1) |
| filing: Other: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.4 (0.3 to 0.7) | lower odds: about 2.3 times lower (range 1.4 to 3.8 times lower) |


**Primary + IRS address changed (only organizations in both IRS files).** n = 203,904 organizations, 487 with Confirmed money, converged in 12 steps.

| Compared with the reference | Odds ratio (95% range) | In plain words |
|---|---|---|
| size: $1 to $9,999 up to $24,999 (vs $0 (code 0)) | 1.6 (0.9 to 2.8) | no clear difference (about 1.6 times, range 0.9 to 2.8, includes 1) |
| size: $25,000 to $99,999 (vs $0 (code 0)) | 1.2 (0.7 to 2.0) | no clear difference (about 1.2 times, range 0.7 to 2.0, includes 1) |
| size: $100,000 to $499,999 (vs $0 (code 0)) | 1.4 (0.8 to 2.3) | no clear difference (about 1.4 times, range 0.8 to 2.3, includes 1) |
| size: $500,000 to $999,999 (vs $0 (code 0)) | 1.6 (0.9 to 2.9) | no clear difference (about 1.6 times, range 0.9 to 2.9, includes 1) |
| size: $1 million to $4.99 million (vs $0 (code 0)) | 2.5 (1.5 to 4.3) | higher odds: about 2.5 times (range 1.5 to 4.3) |
| size: $5 million to $9.99 million (vs $0 (code 0)) | 4.8 (2.6 to 8.7) | higher odds: about 4.8 times (range 2.6 to 8.7) |
| size: $10 million to $49.99 million (vs $0 (code 0)) | 8.5 (5.0 to 14) | higher odds: about 8.5 times (range 5.0 to 14) |
| size: $50 million or more (vs $0 (code 0)) | 22 (13 to 38) | higher odds: about 22 times (range 13 to 38) |
| age: Ruled exempt before 1950 (vs 1990s) | 2.0 (1.4 to 2.8) | higher odds: about 2.0 times (range 1.4 to 2.8) |
| age: 1950s (vs 1990s) | 1.2 (0.7 to 2.0) | no clear difference (about 1.2 times, range 0.7 to 2.0, includes 1) |
| age: 1960s (vs 1990s) | 1.0 (0.6 to 1.5) | no clear difference (about 1.0 times, range 0.6 to 1.5, includes 1) |
| age: 1970s (vs 1990s) | 1.3 (0.9 to 1.9) | no clear difference (about 1.3 times, range 0.9 to 1.9, includes 1) |
| age: 1980s (vs 1990s) | 1.3 (0.9 to 1.9) | no clear difference (about 1.3 times, range 0.9 to 1.9, includes 1) |
| age: 2000s (vs 1990s) | 0.9 (0.6 to 1.3) | no clear difference (about 0.9 times, range 0.6 to 1.3, includes 1) |
| age: 2010s (vs 1990s) | 0.6 (0.4 to 0.9) | lower odds: about 1.6 times lower (range 1.2 to 2.3 times lower) |
| age: 2020 to 2026 (vs 1990s) | 0.2 (0.1 to 0.3) | lower odds: about 5.4 times lower (range 3.4 to 8.6 times lower) |
| age: No usable ruling date (vs 1990s) | 1.2 (0.2 to 8.9) | no clear difference (about 1.2 times, range 0.2 to 8.9, includes 1) |
| field: Arts, culture, humanities (A) (vs Youth development and human services (O, P)) | 1.1 (0.7 to 1.8) | no clear difference (about 1.1 times, range 0.7 to 1.8, includes 1) |
| field: Education (B) (vs Youth development and human services (O, P)) | 1.5 (1.0 to 2.2) | higher odds: about 1.5 times (range 1.0 to 2.2) |
| field: Environment and animals (C, D) (vs Youth development and human services (O, P)) | 0.7 (0.4 to 1.5) | no clear difference (about 0.7 times, range 0.4 to 1.5, includes 1) |
| field: Health care (E) (vs Youth development and human services (O, P)) | 3.0 (2.0 to 4.6) | higher odds: about 3.0 times (range 2.0 to 4.6) |
| field: Mental health, health groups, medical research (F, G, H) (vs Youth development and human services (O, P)) | 1.1 (0.6 to 2.1) | no clear difference (about 1.1 times, range 0.6 to 2.1, includes 1) |
| field: Crime and legal, employment (I, J) (vs Youth development and human services (O, P)) | 2.0 (1.1 to 3.6) | higher odds: about 2.0 times (range 1.1 to 3.6) |
| field: Food, housing, public safety and disaster relief (K, L, M) (vs Youth development and human services (O, P)) | 0.9 (0.5 to 1.7) | no clear difference (about 0.9 times, range 0.5 to 1.7, includes 1) |
| field: Recreation and sports (N) (vs Youth development and human services (O, P)) | 1.5 (0.9 to 2.7) | no clear difference (about 1.5 times, range 0.9 to 2.7, includes 1) |
| field: Community improvement (S) (vs Youth development and human services (O, P)) | 1.6 (0.9 to 3.0) | no clear difference (about 1.6 times, range 0.9 to 3.0, includes 1) |
| field: Philanthropy and grantmaking (T) (vs Youth development and human services (O, P)) | 0.8 (0.4 to 1.4) | no clear difference (about 0.8 times, range 0.4 to 1.4, includes 1) |
| field: Religion-related (X) (vs Youth development and human services (O, P)) | 0.8 (0.5 to 1.4) | no clear difference (about 0.8 times, range 0.5 to 1.4, includes 1) |
| field: Other letters (Q, R, U, V, W, Y, Z) (vs Youth development and human services (O, P)) | 0.8 (0.4 to 1.4) | no clear difference (about 0.8 times, range 0.4 to 1.4, includes 1) |
| field: No NTEE code in the IRS file (vs Youth development and human services (O, P)) | 0.9 (0.6 to 1.4) | no clear difference (about 0.9 times, range 0.6 to 1.4, includes 1) |
| type: Not a 501(c)(3) (vs 501(c)(3)) | 0.8 (0.5 to 1.0) | no clear difference (about 0.8 times, range 0.5 to 1.0, includes 1) |
| filing: Small: files Form 990-N (vs Files a full return (990, 990-EZ, group)) | 0.6 (0.4 to 1.0) | no clear difference (about 0.6 times, range 0.4 to 1.0, includes 1) |
| filing: Church, religious or government: not required to file (vs Files a full return (990, 990-EZ, group)) | 1.1 (0.6 to 1.8) | no clear difference (about 1.1 times, range 0.6 to 1.8, includes 1) |
| filing: Other: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.5 (0.3 to 0.8) | lower odds: about 2.0 times lower (range 1.2 to 3.3 times lower) |
| moved: IRS address changed between the Nov and Dec files (vs address did not change) | 0.9 (0.6 to 1.4) | no clear difference (about 0.9 times, range 0.6 to 1.4, includes 1) |


**Primary + name shared with another organization.** n = 205,183 organizations, 487 with Confirmed money, converged in 12 steps.

| Compared with the reference | Odds ratio (95% range) | In plain words |
|---|---|---|
| size: $1 to $9,999 up to $24,999 (vs $0 (code 0)) | 1.4 (0.8 to 2.6) | no clear difference (about 1.4 times, range 0.8 to 2.6, includes 1) |
| size: $25,000 to $99,999 (vs $0 (code 0)) | 1.2 (0.7 to 1.9) | no clear difference (about 1.2 times, range 0.7 to 1.9, includes 1) |
| size: $100,000 to $499,999 (vs $0 (code 0)) | 1.3 (0.8 to 2.2) | no clear difference (about 1.3 times, range 0.8 to 2.2, includes 1) |
| size: $500,000 to $999,999 (vs $0 (code 0)) | 1.4 (0.8 to 2.6) | no clear difference (about 1.4 times, range 0.8 to 2.6, includes 1) |
| size: $1 million to $4.99 million (vs $0 (code 0)) | 2.2 (1.3 to 3.8) | higher odds: about 2.2 times (range 1.3 to 3.8) |
| size: $5 million to $9.99 million (vs $0 (code 0)) | 4.2 (2.3 to 7.6) | higher odds: about 4.2 times (range 2.3 to 7.6) |
| size: $10 million to $49.99 million (vs $0 (code 0)) | 7.2 (4.2 to 12) | higher odds: about 7.2 times (range 4.2 to 12) |
| size: $50 million or more (vs $0 (code 0)) | 18 (10 to 31) | higher odds: about 18 times (range 10 to 31) |
| age: Ruled exempt before 1950 (vs 1990s) | 2.5 (1.7 to 3.7) | higher odds: about 2.5 times (range 1.7 to 3.7) |
| age: 1950s (vs 1990s) | 1.3 (0.8 to 2.2) | no clear difference (about 1.3 times, range 0.8 to 2.2, includes 1) |
| age: 1960s (vs 1990s) | 1.1 (0.7 to 1.7) | no clear difference (about 1.1 times, range 0.7 to 1.7, includes 1) |
| age: 1970s (vs 1990s) | 1.4 (0.9 to 2.0) | no clear difference (about 1.4 times, range 0.9 to 2.0, includes 1) |
| age: 1980s (vs 1990s) | 1.3 (0.9 to 1.8) | no clear difference (about 1.3 times, range 0.9 to 1.8, includes 1) |
| age: 2000s (vs 1990s) | 0.9 (0.7 to 1.3) | no clear difference (about 0.9 times, range 0.7 to 1.3, includes 1) |
| age: 2010s (vs 1990s) | 0.6 (0.4 to 0.8) | lower odds: about 1.7 times lower (range 1.2 to 2.4 times lower) |
| age: 2020 to 2026 (vs 1990s) | 0.2 (0.1 to 0.3) | lower odds: about 5.9 times lower (range 3.7 to 9.5 times lower) |
| age: No usable ruling date (vs 1990s) | 1.3 (0.2 to 9.4) | no clear difference (about 1.3 times, range 0.2 to 9.4, includes 1) |
| field: Arts, culture, humanities (A) (vs Youth development and human services (O, P)) | 1.1 (0.7 to 1.8) | no clear difference (about 1.1 times, range 0.7 to 1.8, includes 1) |
| field: Education (B) (vs Youth development and human services (O, P)) | 1.5 (1.0 to 2.3) | higher odds: about 1.5 times (range 1.0 to 2.3) |
| field: Environment and animals (C, D) (vs Youth development and human services (O, P)) | 0.7 (0.4 to 1.5) | no clear difference (about 0.7 times, range 0.4 to 1.5, includes 1) |
| field: Health care (E) (vs Youth development and human services (O, P)) | 3.1 (2.0 to 4.7) | higher odds: about 3.1 times (range 2.0 to 4.7) |
| field: Mental health, health groups, medical research (F, G, H) (vs Youth development and human services (O, P)) | 1.1 (0.6 to 2.1) | no clear difference (about 1.1 times, range 0.6 to 2.1, includes 1) |
| field: Crime and legal, employment (I, J) (vs Youth development and human services (O, P)) | 2.0 (1.1 to 3.7) | higher odds: about 2.0 times (range 1.1 to 3.7) |
| field: Food, housing, public safety and disaster relief (K, L, M) (vs Youth development and human services (O, P)) | 0.9 (0.5 to 1.7) | no clear difference (about 0.9 times, range 0.5 to 1.7, includes 1) |
| field: Recreation and sports (N) (vs Youth development and human services (O, P)) | 1.5 (0.9 to 2.7) | no clear difference (about 1.5 times, range 0.9 to 2.7, includes 1) |
| field: Community improvement (S) (vs Youth development and human services (O, P)) | 1.6 (0.9 to 3.0) | no clear difference (about 1.6 times, range 0.9 to 3.0, includes 1) |
| field: Philanthropy and grantmaking (T) (vs Youth development and human services (O, P)) | 0.8 (0.4 to 1.5) | no clear difference (about 0.8 times, range 0.4 to 1.5, includes 1) |
| field: Religion-related (X) (vs Youth development and human services (O, P)) | 0.9 (0.5 to 1.5) | no clear difference (about 0.9 times, range 0.5 to 1.5, includes 1) |
| field: Other letters (Q, R, U, V, W, Y, Z) (vs Youth development and human services (O, P)) | 0.8 (0.4 to 1.4) | no clear difference (about 0.8 times, range 0.4 to 1.4, includes 1) |
| field: No NTEE code in the IRS file (vs Youth development and human services (O, P)) | 1.0 (0.7 to 1.6) | no clear difference (about 1.0 times, range 0.7 to 1.6, includes 1) |
| type: Not a 501(c)(3) (vs 501(c)(3)) | 0.8 (0.6 to 1.1) | no clear difference (about 0.8 times, range 0.6 to 1.1, includes 1) |
| filing: Small: files Form 990-N (vs Files a full return (990, 990-EZ, group)) | 0.7 (0.4 to 1.1) | no clear difference (about 0.7 times, range 0.4 to 1.1, includes 1) |
| filing: Church, religious or government: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.9 (0.5 to 1.5) | no clear difference (about 0.9 times, range 0.5 to 1.5, includes 1) |
| filing: Other: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.5 (0.3 to 0.8) | lower odds: about 2.1 times lower (range 1.2 to 3.4 times lower) |
| dup: Shares its exact name with another California organization (vs name is unique in the IRS file) | 0.4 (0.2 to 0.5) | lower odds: about 2.8 times lower (range 1.8 to 4.4 times lower) |


**Primary, outcome = upper-bound set.** n = 205,183 organizations, 758 with Confirmed money, converged in 12 steps.

| Compared with the reference | Odds ratio (95% range) | In plain words |
|---|---|---|
| size: $1 to $9,999 up to $24,999 (vs $0 (code 0)) | 2.2 (1.5 to 3.4) | higher odds: about 2.2 times (range 1.5 to 3.4) |
| size: $25,000 to $99,999 (vs $0 (code 0)) | 1.5 (1.0 to 2.2) | no clear difference (about 1.5 times, range 1.0 to 2.2, includes 1) |
| size: $100,000 to $499,999 (vs $0 (code 0)) | 1.7 (1.1 to 2.5) | higher odds: about 1.7 times (range 1.1 to 2.5) |
| size: $500,000 to $999,999 (vs $0 (code 0)) | 2.5 (1.6 to 4.0) | higher odds: about 2.5 times (range 1.6 to 4.0) |
| size: $1 million to $4.99 million (vs $0 (code 0)) | 3.0 (2.0 to 4.6) | higher odds: about 3.0 times (range 2.0 to 4.6) |
| size: $5 million to $9.99 million (vs $0 (code 0)) | 5.9 (3.7 to 9.5) | higher odds: about 5.9 times (range 3.7 to 9.5) |
| size: $10 million to $49.99 million (vs $0 (code 0)) | 10 (6.7 to 15) | higher odds: about 10 times (range 6.7 to 15) |
| size: $50 million or more (vs $0 (code 0)) | 26 (17 to 40) | higher odds: about 26 times (range 17 to 40) |
| age: Ruled exempt before 1950 (vs 1990s) | 1.5 (1.1 to 2.0) | higher odds: about 1.5 times (range 1.1 to 2.0) |
| age: 1950s (vs 1990s) | 1.3 (0.8 to 1.9) | no clear difference (about 1.3 times, range 0.8 to 1.9, includes 1) |
| age: 1960s (vs 1990s) | 1.0 (0.7 to 1.4) | no clear difference (about 1.0 times, range 0.7 to 1.4, includes 1) |
| age: 1970s (vs 1990s) | 1.3 (0.9 to 1.7) | no clear difference (about 1.3 times, range 0.9 to 1.7, includes 1) |
| age: 1980s (vs 1990s) | 1.4 (1.0 to 1.8) | higher odds: about 1.4 times (range 1.0 to 1.8) |
| age: 2000s (vs 1990s) | 0.9 (0.7 to 1.1) | no clear difference (about 0.9 times, range 0.7 to 1.1, includes 1) |
| age: 2010s (vs 1990s) | 0.6 (0.5 to 0.8) | lower odds: about 1.6 times lower (range 1.3 to 2.1 times lower) |
| age: 2020 to 2026 (vs 1990s) | 0.2 (0.1 to 0.3) | lower odds: about 5.7 times lower (range 3.9 to 8.3 times lower) |
| age: No usable ruling date (vs 1990s) | 0.8 (0.1 to 5.6) | no clear difference (about 0.8 times, range 0.1 to 5.6, includes 1) |
| field: Arts, culture, humanities (A) (vs Youth development and human services (O, P)) | 1.0 (0.7 to 1.5) | no clear difference (about 1.0 times, range 0.7 to 1.5, includes 1) |
| field: Education (B) (vs Youth development and human services (O, P)) | 1.2 (0.9 to 1.7) | no clear difference (about 1.2 times, range 0.9 to 1.7, includes 1) |
| field: Environment and animals (C, D) (vs Youth development and human services (O, P)) | 0.8 (0.5 to 1.3) | no clear difference (about 0.8 times, range 0.5 to 1.3, includes 1) |
| field: Health care (E) (vs Youth development and human services (O, P)) | 2.2 (1.6 to 3.1) | higher odds: about 2.2 times (range 1.6 to 3.1) |
| field: Mental health, health groups, medical research (F, G, H) (vs Youth development and human services (O, P)) | 1.2 (0.8 to 1.9) | no clear difference (about 1.2 times, range 0.8 to 1.9, includes 1) |
| field: Crime and legal, employment (I, J) (vs Youth development and human services (O, P)) | 1.4 (0.8 to 2.3) | no clear difference (about 1.4 times, range 0.8 to 2.3, includes 1) |
| field: Food, housing, public safety and disaster relief (K, L, M) (vs Youth development and human services (O, P)) | 1.0 (0.6 to 1.5) | no clear difference (about 1.0 times, range 0.6 to 1.5, includes 1) |
| field: Recreation and sports (N) (vs Youth development and human services (O, P)) | 1.3 (0.9 to 2.1) | no clear difference (about 1.3 times, range 0.9 to 2.1, includes 1) |
| field: Community improvement (S) (vs Youth development and human services (O, P)) | 1.4 (0.9 to 2.3) | no clear difference (about 1.4 times, range 0.9 to 2.3, includes 1) |
| field: Philanthropy and grantmaking (T) (vs Youth development and human services (O, P)) | 0.8 (0.5 to 1.2) | no clear difference (about 0.8 times, range 0.5 to 1.2, includes 1) |
| field: Religion-related (X) (vs Youth development and human services (O, P)) | 0.7 (0.5 to 1.1) | no clear difference (about 0.7 times, range 0.5 to 1.1, includes 1) |
| field: Other letters (Q, R, U, V, W, Y, Z) (vs Youth development and human services (O, P)) | 0.8 (0.5 to 1.2) | no clear difference (about 0.8 times, range 0.5 to 1.2, includes 1) |
| field: No NTEE code in the IRS file (vs Youth development and human services (O, P)) | 0.8 (0.5 to 1.0) | no clear difference (about 0.8 times, range 0.5 to 1.0, includes 1) |
| type: Not a 501(c)(3) (vs 501(c)(3)) | 0.7 (0.6 to 0.9) | lower odds: about 1.4 times lower (range 1.1 to 1.8 times lower) |
| filing: Small: files Form 990-N (vs Files a full return (990, 990-EZ, group)) | 0.7 (0.5 to 1.0) | no clear difference (about 0.7 times, range 0.5 to 1.0, includes 1) |
| filing: Church, religious or government: not required to file (vs Files a full return (990, 990-EZ, group)) | 1.2 (0.8 to 1.8) | no clear difference (about 1.2 times, range 0.8 to 1.8, includes 1) |
| filing: Other: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.6 (0.4 to 0.8) | lower odds: about 1.8 times lower (range 1.2 to 2.6 times lower) |


**Primary, only active 501(c)(3) charities (type term dropped).** n = 179,418 organizations, 424 with Confirmed money, converged in 12 steps.

| Compared with the reference | Odds ratio (95% range) | In plain words |
|---|---|---|
| size: $1 to $9,999 up to $24,999 (vs $0 (code 0)) | 1.6 (0.9 to 3.0) | no clear difference (about 1.6 times, range 0.9 to 3.0, includes 1) |
| size: $25,000 to $99,999 (vs $0 (code 0)) | 1.2 (0.7 to 2.0) | no clear difference (about 1.2 times, range 0.7 to 2.0, includes 1) |
| size: $100,000 to $499,999 (vs $0 (code 0)) | 1.2 (0.7 to 2.1) | no clear difference (about 1.2 times, range 0.7 to 2.1, includes 1) |
| size: $500,000 to $999,999 (vs $0 (code 0)) | 1.5 (0.8 to 2.9) | no clear difference (about 1.5 times, range 0.8 to 2.9, includes 1) |
| size: $1 million to $4.99 million (vs $0 (code 0)) | 2.0 (1.1 to 3.6) | higher odds: about 2.0 times (range 1.1 to 3.6) |
| size: $5 million to $9.99 million (vs $0 (code 0)) | 3.7 (1.9 to 7.1) | higher odds: about 3.7 times (range 1.9 to 7.1) |
| size: $10 million to $49.99 million (vs $0 (code 0)) | 7.5 (4.2 to 13) | higher odds: about 7.5 times (range 4.2 to 13) |
| size: $50 million or more (vs $0 (code 0)) | 20 (11 to 36) | higher odds: about 20 times (range 11 to 36) |
| age: Ruled exempt before 1950 (vs 1990s) | 2.5 (1.7 to 3.8) | higher odds: about 2.5 times (range 1.7 to 3.8) |
| age: 1950s (vs 1990s) | 1.3 (0.7 to 2.4) | no clear difference (about 1.3 times, range 0.7 to 2.4, includes 1) |
| age: 1960s (vs 1990s) | 1.2 (0.8 to 1.9) | no clear difference (about 1.2 times, range 0.8 to 1.9, includes 1) |
| age: 1970s (vs 1990s) | 1.3 (0.9 to 1.9) | no clear difference (about 1.3 times, range 0.9 to 1.9, includes 1) |
| age: 1980s (vs 1990s) | 1.4 (0.9 to 2.0) | no clear difference (about 1.4 times, range 0.9 to 2.0, includes 1) |
| age: 2000s (vs 1990s) | 1.0 (0.7 to 1.4) | no clear difference (about 1.0 times, range 0.7 to 1.4, includes 1) |
| age: 2010s (vs 1990s) | 0.6 (0.4 to 0.8) | lower odds: about 1.7 times lower (range 1.2 to 2.4 times lower) |
| age: 2020 to 2026 (vs 1990s) | 0.2 (0.1 to 0.3) | lower odds: about 5.8 times lower (range 3.5 to 9.5 times lower) |
| field: Arts, culture, humanities (A) (vs Youth development and human services (O, P)) | 1.1 (0.7 to 1.8) | no clear difference (about 1.1 times, range 0.7 to 1.8, includes 1) |
| field: Education (B) (vs Youth development and human services (O, P)) | 1.5 (1.0 to 2.2) | higher odds: about 1.5 times (range 1.0 to 2.2) |
| field: Environment and animals (C, D) (vs Youth development and human services (O, P)) | 0.7 (0.3 to 1.4) | no clear difference (about 0.7 times, range 0.3 to 1.4, includes 1) |
| field: Health care (E) (vs Youth development and human services (O, P)) | 2.8 (1.8 to 4.3) | higher odds: about 2.8 times (range 1.8 to 4.3) |
| field: Mental health, health groups, medical research (F, G, H) (vs Youth development and human services (O, P)) | 1.0 (0.5 to 2.0) | no clear difference (about 1.0 times, range 0.5 to 2.0, includes 1) |
| field: Crime and legal, employment (I, J) (vs Youth development and human services (O, P)) | 1.7 (0.9 to 3.3) | no clear difference (about 1.7 times, range 0.9 to 3.3, includes 1) |
| field: Food, housing, public safety and disaster relief (K, L, M) (vs Youth development and human services (O, P)) | 0.8 (0.4 to 1.6) | no clear difference (about 0.8 times, range 0.4 to 1.6, includes 1) |
| field: Recreation and sports (N) (vs Youth development and human services (O, P)) | 1.8 (1.0 to 3.1) | higher odds: about 1.8 times (range 1.0 to 3.1) |
| field: Community improvement (S) (vs Youth development and human services (O, P)) | 1.7 (0.9 to 3.5) | no clear difference (about 1.7 times, range 0.9 to 3.5, includes 1) |
| field: Philanthropy and grantmaking (T) (vs Youth development and human services (O, P)) | 0.8 (0.4 to 1.5) | no clear difference (about 0.8 times, range 0.4 to 1.5, includes 1) |
| field: Religion-related (X) (vs Youth development and human services (O, P)) | 0.8 (0.5 to 1.4) | no clear difference (about 0.8 times, range 0.5 to 1.4, includes 1) |
| field: Other letters (Q, R, U, V, W, Y, Z) (vs Youth development and human services (O, P)) | 1.0 (0.5 to 1.7) | no clear difference (about 1.0 times, range 0.5 to 1.7, includes 1) |
| field: No NTEE code in the IRS file (vs Youth development and human services (O, P)) | 0.8 (0.5 to 1.2) | no clear difference (about 0.8 times, range 0.5 to 1.2, includes 1) |
| filing: Small: files Form 990-N (vs Files a full return (990, 990-EZ, group)) | 0.6 (0.4 to 1.0) | no clear difference (about 0.6 times, range 0.4 to 1.0, includes 1) |
| filing: Church, religious or government: not required to file (vs Files a full return (990, 990-EZ, group)) | 1.0 (0.6 to 1.7) | no clear difference (about 1.0 times, range 0.6 to 1.7, includes 1) |
| filing: Other: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.5 (0.3 to 0.8) | lower odds: about 2.0 times lower (range 1.2 to 3.4 times lower) |

Left out because no organization in it had Confirmed money: No usable ruling date (181 orgs).


## 6. Limits

- **"Confirmed" is not "all the money".** It is the 487 organizations where the name AND an address detail agree. Likely and "can't tell" matches are not counted. Recall is unknown: we know how many we found, not how many exist.
- **We used the Controller's "$500 and up" file** (about $500 and above, see docs/SOURCES.md and docs/DATA-NOTES.md). Organizations with only smaller amounts are not in our data at all.
- **Checked by AI reviewers, not by a person.** The fresh blind check on Dec 16 found 100 of 100 Confirmed matches right and 0 wrong, also judged by AI reviewers. Nobody at the Controller's office has checked these matches.
- **The people check removed 26 organizations whose names look like a person.** They are counted in the "every organization in the match output's Confirmed tier" row above, not in the main numbers.
- **Size is the IRS band from the latest return, not today's size.** The IRS file does not say what the band is for an organization with no return, so band 0 mixes real $0 and "no return". Band 0 is 61% of all organizations, and it should be read as "no money reported or no return".
- **Ruling year is when the IRS recognized the exemption, not when the group was founded.** Age is a rough idea.
- **Dollars are heavy-tailed.** One property of $1,528,861.15 (Commissions) is 38.4% of all Confirmed dollars, and the largest single organization holds 39% of them. Averages per organization move a lot if one property is added or removed. Use the median per Confirmed organization and the ranges, not the headline average.
- **Many groups are small.** A group with fewer than 5 Confirmed organizations is hidden. Groups with 5 to 20 have very wide ranges: do not rank them.
- **Many tests, one data set.** We show many groups (see the tables) and about 30 model terms per model. Some ranges that exclude 1 will be luck. We chose the size measure (income band) before looking at results; the asset-band model is shown as a check.
- **Association, not cause.** We did not test why larger or older organizations hold more money at the State.
- **Organizations only.** No private person is in any number here.

## 7. What a real study could test next

- Use the Controller's own full file (not only matches we could confirm) with a random sample of properties checked by hand, to estimate how many real owners we miss, for each size and field.
- Add the size of the property: do bigger organizations lose more money, or just more often? Our dollars-per-organization numbers are too noisy to say.
- Use the year each property was reported to the State and the year it was due, to test whether new organizations are rare on the list because of time or because they are different.
- Test the shared-name effect by sending a sample of look-alike names to a person for checking.
- Check whether organizations that stop filing a return (loss of status) are over-represented. That needs the IRS revocation list, which we did not use.

## Sources

See [SOURCES.md](SOURCES.md) (IRS field meanings, with quotes) and docs/SOURCES.md (Controller data).
