# Who is left behind? California nonprofits with money at the State

*Owed, Global FinTech round 3. For learning and checking only. Not financial or legal advice. Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.*

*Made by an AI builder (Claude Code) and checked by AI reviewers. No person has reviewed the statistics.*

## The three strongest findings

1. **Big organizations are far more likely to have money at the State.** 6.1% of California organizations with $50 million or more in income have Confirmed money, against 0.11% of those in income band 0 (no income reported on the latest return: mostly small Form 990-N filers and churches, not only true $0 filers). Compared with every California organization (0.24%), the biggest band is about 26 times as likely, and about 56 times as likely as band 0. After adjusting for age, field, type and filing, the odds are 22 times those of band 0 (range 13 to 37). Part of this is mechanical: our data holds only properties of about $500 and up, and larger organizations receive more payments that can clear $500.
2. **Very old organizations are more likely, and brand-new ones are rarely on the list.** Ruled exempt before 1950: 0.59%; ruled exempt 2020 to 2026: 0.04%. After adjusting, only the two ends clearly differ from the 1990s: before 1950 about 1.97 times the odds, the 2020s about 0.18 times, and the 2010s about 0.61 times. The 1950s to 1980s and the 2000s show no clear difference. Time is a likely reason for the new ones: money has to be sent, go unclaimed and be reported to the State first. It is an association, not proof.
3. **Health care stands out among our 14 field groups.** 1.27% of health care organizations (NTEE letter E) have Confirmed money, the highest of the 14 groups, and the odds stay 3.0 times higher (range 1.95 to 4.6) after adjusting for size and age. Dollars per organization in health care are dominated by a single organization (71% of its Confirmed dollars), so read the dollar column for it as very uncertain.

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
- **Small cells:** groups with 1 to 4 Confirmed organizations are hidden; if only one in a table is hidden, the next smallest is hidden too. Zero is shown. Groups too small to show were merged (the few organizations with no usable ruling date are counted in the 1950s group; two tiny tax-exempt types are in "Other subsection codes"). Model terms for groups with fewer than 5 Confirmed organizations are left out. This is a courtesy, not secrecy: the Confirmed organizations themselves are public on the Owed site.
- **Reproduce:** `npx tsx analysis/run.ts` (Node v26.3.0, DuckDB v2.0.1 (Cyanoptera) 8d78114e90, seed 20261218). Same files in, same JSON and same report out. Input hashes are in left-behind.json.

## 4. Results

Overall: **487 of 205,183** California organizations in the IRS file have Confirmed money, 0.24% (0.22% to 0.26%). About 1 in 421.

† = one organization holds more than half of that group's Confirmed dollars, or the group has fewer than 20 Confirmed organizations. Read that dollar range as unreliable.

### By income band (IRS INCOME_CD, latest return)
Code 0 means $0 on the latest return. The IRS doc does not say what the code is for an organization with no return on file, so code 0 mixes the two. See the filing table.
| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---:|---:|---|---|---:|
| 0: $0 | 124,621 | 135 | 0.11% (0.09% to 0.13%) | $17.03 ($3.14 to $43.49) † | $1,237 |
| 1: $1 to $9,999 | 6,395 | 8 | 0.13% (0.06% to 0.25%) | $4.42 ($0.69 to $10.18) † | $1,467 |
| 2: $10,000 to $24,999 | 3,809 | 5 | 0.13% (0.06% to 0.31%) | $1.77 ($0.14 to $4.30) † | $651 |
| 3: $25,000 to $99,999 | 17,650 | 31 | 0.18% (0.12% to 0.25%) | $6.36 ($2.62 to $11.42) | $1,306 |
| 4: $100,000 to $499,999 | 26,657 | 62 | 0.23% (0.18% to 0.30%) | $6.62 ($2.94 to $12.35) | $1,102 |
| 5: $500,000 to $999,999 | 7,616 | 21 | 0.28% (0.18% to 0.42%) | $7.89 ($3.18 to $14.40) | $1,751 |
| 6: $1 million to $4.99 million | 11,079 | 52 | 0.47% (0.36% to 0.61%) | $13.49 ($5.58 to $27.20) | $1,015 |
| 7: $5 million to $9.99 million | 2,692 | 27 | 1.00% (0.69% to 1.46%) | $21.40 ($12.41 to $31.52) | $1,500 |
| 8: $10 million to $49.99 million | 3,330 | 65 | 1.95% (1.53% to 2.48%) | $91.63 ($51.97 to $137.75) | $1,964 |
| 9: $50 million or more | 1,334 | 81 | 6.07% (4.91% to 7.48%) | $718.63 ($409.50 to $1,136.72) | $3,122 |

### By asset band (IRS ASSET_CD, latest return)
Same caveat for code 0.
| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---:|---:|---|---|---:|
| 0: $0 | 123,001 | 130 | 0.11% (0.09% to 0.13%) | $17.18 ($3.13 to $43.66) † | $1,172 |
| 1: $1 to $9,999 | 10,852 | 7 | 0.06% (0.03% to 0.13%) | $3.60 ($0.39 to $8.16) † | $1,965 |
| 2: $10,000 to $24,999 | 5,761 | 11 | 0.19% (0.11% to 0.34%) | $4.29 ($1.37 to $7.78) † | $1,125 |
| 3: $25,000 to $99,999 | 15,585 | 29 | 0.19% (0.13% to 0.27%) | $5.11 ($2.14 to $8.46) | $1,033 |
| 4: $100,000 to $499,999 | 20,067 | 50 | 0.25% (0.19% to 0.33%) | $4.23 ($2.80 to $5.86) | $1,158 |
| 5: $500,000 to $999,999 | 7,254 | 26 | 0.36% (0.24% to 0.52%) | $10.65 ($3.85 to $21.59) | $1,357 |
| 6: $1 million to $4.99 million | 12,383 | 48 | 0.39% (0.29% to 0.51%) | $12.27 ($4.99 to $25.92) | $1,059 |
| 7: $5 million to $9.99 million | 3,463 | 32 | 0.92% (0.66% to 1.30%) | $45.41 ($15.90 to $90.72) | $1,508 |
| 8: $10 million to $49.99 million | 4,519 | 60 | 1.33% (1.03% to 1.71%) | $56.35 ($33.92 to $85.57) | $1,909 |
| 9: $50 million or more | 2,298 | 94 | 4.09% (3.35% to 4.98%) | $433.04 ($248.75 to $674.41) | $2,872 |

### By ruling year (IRS RULING, the year the IRS recognized the exemption)
This is when the IRS ruled, not when the group was founded. Older rulings are not the same as older organizations that kept operating.
| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---:|---:|---|---|---:|
| Ruled exempt before 1950 | 10,598 | 62 | 0.59% (0.46% to 0.75%) | $36.07 ($15.35 to $68.20) | $1,773 |
| 1950s, or no usable ruling date | 3,825 | 20 | 0.52% (0.34% to 0.81%) | $50.92 ($18.16 to $90.72) | $4,192 |
| 1960s | 9,652 | 33 | 0.34% (0.24% to 0.48%) | $15.55 ($6.89 to $25.59) | $2,002 |
| 1970s | 10,462 | 57 | 0.54% (0.42% to 0.71%) | $30.78 ($15.45 to $51.61) | $1,510 |
| 1980s | 11,884 | 59 | 0.50% (0.39% to 0.64%) | $31.61 ($10.33 to $69.77) | $1,380 |
| 1990s | 18,690 | 70 | 0.37% (0.30% to 0.47%) | $96.79 ($7.97 to $270.00) † | $1,213 |
| 2000s | 26,538 | 80 | 0.30% (0.24% to 0.37%) | $14.05 ($7.22 to $23.11) | $1,432 |
| 2010s | 45,902 | 79 | 0.17% (0.14% to 0.21%) | $5.29 ($3.09 to $8.28) | $1,125 |
| 2020 to 2026 | 67,632 | 27 | 0.04% (0.03% to 0.06%) | $1.89 ($0.56 to $4.35) † | $1,046 |

### By field (IRS NTEE code, first letter; our 14 groups)
NTEE is the IRS's own classification of the main activity. A large share of organizations have no NTEE code.
| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---:|---:|---|---|---:|
| Arts, culture, humanities (A) | 14,955 | 25 | 0.17% (0.11% to 0.25%) | $4.60 ($1.68 to $8.90) | $1,038 |
| Education (B) | 20,474 | 68 | 0.33% (0.26% to 0.42%) | $21.29 ($9.99 to $36.84) | $1,721 |
| Environment and animals (C, D) | 8,469 | 10 | 0.12% (0.06% to 0.22%) | $2.30 ($0.84 to $4.08) † | $1,570 |
| Health care (E) | 4,558 | 58 | 1.27% (0.99% to 1.64%) | $477.85 ($76.68 to $1,217.91) † | $3,023 |
| Mental health, health groups, medical research (F, G, H) | 5,650 | 12 | 0.21% (0.12% to 0.37%) | $21.14 ($2.38 to $53.26) † | $1,683 |
| Crime and legal, employment (I, J) | 3,608 | 15 | 0.42% (0.25% to 0.68%) | $9.86 ($3.66 to $17.91) † | $1,532 |
| Food, housing, public safety and disaster relief (K, L, M) | 7,182 | 14 | 0.19% (0.12% to 0.33%) | $6.63 ($1.63 to $15.30) † | $1,481 |
| Recreation and sports (N) | 11,784 | 19 | 0.16% (0.10% to 0.25%) | $4.11 ($1.44 to $8.12) † | $1,128 |
| Youth development and human services (O, P) | 22,774 | 40 | 0.18% (0.13% to 0.24%) | $4.42 ($2.42 to $6.98) | $1,506 |
| Community improvement (S) | 7,031 | 16 | 0.23% (0.14% to 0.37%) | $8.72 ($2.34 to $18.77) † | $1,331 |
| Philanthropy and grantmaking (T) | 11,088 | 17 | 0.15% (0.10% to 0.25%) | $3.50 ($1.12 to $7.15) † | $970 |
| Religion-related (X) | 25,438 | 32 | 0.13% (0.09% to 0.18%) | $4.27 ($1.71 to $8.29) | $1,208 |
| Other letters (Q, R, U, V, W, Y, Z) | 12,486 | 16 | 0.13% (0.08% to 0.21%) | $7.98 ($1.43 to $19.73) † | $1,593 |
| No NTEE code in the IRS file | 49,686 | 145 | 0.29% (0.25% to 0.34%) | $12.38 ($8.12 to $17.54) | $1,226 |

### By tax-exempt type (IRS SUBSECTION)
| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---:|---:|---|---|---:|
| 501(c)(10) Domestic fraternal society | 745 | 0 | 0.00% (0.00% to 0.51%) | $0 | - |
| 501(c)(12) Benevolent life insurance, mutual ditch | 758 | hidden | hidden | hidden | hidden |
| 501(c)(1) Government instrumentality | 39 | 0 | 0.00% (0.00% to 8.97%) | $0 | - |
| 501(c)(3) Charitable, educational, religious and similar | 179,787 | 424 | 0.24% (0.21% to 0.26%) | $20.94 ($9.92 to $40.61) | $1,491 |
| 501(c)(4) Civic league, social welfare | 5,609 | 13 | 0.23% (0.14% to 0.40%) | $3.89 ($1.61 to $6.64) † | $1,472 |
| 501(c)(5) Labor, agricultural | 4,150 | 12 | 0.29% (0.17% to 0.50%) | $20.70 ($3.87 to $47.48) † | $1,739 |
| 501(c)(6) Business league, chamber of commerce | 5,339 | 24 | 0.45% (0.30% to 0.67%) | $15.77 ($4.71 to $32.13) | $1,000 |
| 501(c)(7) Social and recreational club | 4,027 | 5 | 0.12% (0.05% to 0.29%) | $2.20 ($0.31 to $5.06) † | $1,293 |
| 501(c)(9) Voluntary employees' beneficiary association | 491 | 0 | 0.00% (0.00% to 0.78%) | $0 | - |
| Other subsection codes | 4,238 | hidden | hidden | hidden | hidden |

### By filing requirement (IRS FILING_REQ_CD; our 4 groups)
| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---:|---:|---|---|---:|
| Files a full return (990, 990-EZ, group) | 56,351 | 306 | 0.54% (0.49% to 0.61%) | $29.07 ($20.46 to $39.78) | $1,500 |
| Small: files Form 990-N | 100,000 | 85 | 0.08% (0.07% to 0.11%) | $3.69 ($1.78 to $6.26) | $1,044 |
| Church, religious or government: not required to file | 34,394 | 74 | 0.22% (0.17% to 0.27%) | $55.12 ($6.61 to $147.64) † | $1,784 |
| Other: not required to file | 14,438 | 22 | 0.15% (0.10% to 0.23%) | $5.18 ($2.12 to $9.08) | $1,955 |

The income-band table above has 10 rows. The few organizations with no usable ruling date (369 of them) are counted in the 1950s group, because a group that small would be hidden.

### The model: what is still true after adjusting for the other things?

**Primary: Confirmed ~ income band + ruling decade + field + type + filing.** n = 205,183 organizations, 487 with Confirmed money, converged in 12 steps.

| Compared with the reference | Odds ratio (95% range) | In plain words |
|---|---|---|
| size: $1 to $24,999 (vs $0 (code 0)) | 1.56 (0.86 to 2.8) | no clear difference (about 1.56 times, range 0.86 to 2.8, includes 1) |
| size: $25,000 to $99,999 (vs $0 (code 0)) | 1.21 (0.73 to 2.0) | no clear difference (about 1.21 times, range 0.73 to 2.0, includes 1) |
| size: $100,000 to $499,999 (vs $0 (code 0)) | 1.39 (0.84 to 2.3) | no clear difference (about 1.39 times, range 0.84 to 2.3, includes 1) |
| size: $500,000 to $999,999 (vs $0 (code 0)) | 1.58 (0.85 to 2.9) | no clear difference (about 1.58 times, range 0.85 to 2.9, includes 1) |
| size: $1 million to $4.99 million (vs $0 (code 0)) | 2.5 (1.46 to 4.3) | higher odds: about 2.5 times (range 1.46 to 4.3) |
| size: $5 million to $9.99 million (vs $0 (code 0)) | 4.8 (2.6 to 8.7) | higher odds: about 4.8 times (range 2.6 to 8.7) |
| size: $10 million to $49.99 million (vs $0 (code 0)) | 8.5 (5.0 to 14) | higher odds: about 8.5 times (range 5.0 to 14) |
| size: $50 million or more (vs $0 (code 0)) | 22 (13 to 37) | higher odds: about 22 times (range 13 to 37) |
| age: Ruled exempt before 1950 (vs 1990s) | 1.97 (1.36 to 2.8) | higher odds: about 1.97 times (range 1.36 to 2.8) |
| age: 1950s, or no usable ruling date (vs 1990s) | 1.18 (0.71 to 1.99) | no clear difference (about 1.18 times, range 0.71 to 1.99, includes 1) |
| age: 1960s (vs 1990s) | 0.97 (0.63 to 1.49) | no clear difference (about 0.97 times, range 0.63 to 1.49, includes 1) |
| age: 1970s (vs 1990s) | 1.31 (0.91 to 1.88) | no clear difference (about 1.31 times, range 0.91 to 1.88, includes 1) |
| age: 1980s (vs 1990s) | 1.28 (0.90 to 1.84) | no clear difference (about 1.28 times, range 0.90 to 1.84, includes 1) |
| age: 2000s (vs 1990s) | 0.91 (0.65 to 1.27) | no clear difference (about 0.91 times, range 0.65 to 1.27, includes 1) |
| age: 2010s (vs 1990s) | 0.61 (0.43 to 0.85) | lower odds: about 1/1.65 of the odds (range 1/1.17 to 1/2.3) |
| age: 2020 to 2026 (vs 1990s) | 0.18 (0.11 to 0.29) | lower odds: about 1/5.5 of the odds (range 1/3.4 to 1/8.7) |
| field: Arts, culture, humanities (A) (vs Youth development and human services (O, P)) | 1.10 (0.67 to 1.83) | no clear difference (about 1.10 times, range 0.67 to 1.83, includes 1) |
| field: Education (B) (vs Youth development and human services (O, P)) | 1.51 (1.02 to 2.3) | higher odds: about 1.51 times (range 1.02 to 2.3) |
| field: Environment and animals (C, D) (vs Youth development and human services (O, P)) | 0.73 (0.36 to 1.47) | no clear difference (about 0.73 times, range 0.36 to 1.47, includes 1) |
| field: Health care (E) (vs Youth development and human services (O, P)) | 3.0 (1.95 to 4.6) | higher odds: about 3.0 times (range 1.94 to 4.6) |
| field: Mental health, health groups, medical research (F, G, H) (vs Youth development and human services (O, P)) | 1.10 (0.57 to 2.1) | no clear difference (about 1.10 times, range 0.57 to 2.1, includes 1) |
| field: Crime and legal, employment (I, J) (vs Youth development and human services (O, P)) | 1.94 (1.06 to 3.5) | higher odds: about 1.94 times (range 1.06 to 3.5) |
| field: Food, housing, public safety and disaster relief (K, L, M) (vs Youth development and human services (O, P)) | 0.91 (0.49 to 1.69) | no clear difference (about 0.91 times, range 0.49 to 1.69, includes 1) |
| field: Recreation and sports (N) (vs Youth development and human services (O, P)) | 1.54 (0.88 to 2.7) | no clear difference (about 1.54 times, range 0.88 to 2.7, includes 1) |
| field: Community improvement (S) (vs Youth development and human services (O, P)) | 1.64 (0.90 to 3.0) | no clear difference (about 1.64 times, range 0.90 to 3.0, includes 1) |
| field: Philanthropy and grantmaking (T) (vs Youth development and human services (O, P)) | 0.77 (0.41 to 1.44) | no clear difference (about 0.77 times, range 0.41 to 1.44, includes 1) |
| field: Religion-related (X) (vs Youth development and human services (O, P)) | 0.83 (0.48 to 1.41) | no clear difference (about 0.83 times, range 0.48 to 1.41, includes 1) |
| field: Other letters (Q, R, U, V, W, Y, Z) (vs Youth development and human services (O, P)) | 0.77 (0.43 to 1.39) | no clear difference (about 0.77 times, range 0.43 to 1.39, includes 1) |
| field: No NTEE code in the IRS file (vs Youth development and human services (O, P)) | 0.90 (0.59 to 1.37) | no clear difference (about 0.90 times, range 0.59 to 1.37, includes 1) |
| type: Not a 501(c)(3) (vs 501(c)(3)) | 0.75 (0.55 to 1.03) | no clear difference (about 0.75 times, range 0.55 to 1.03, includes 1) |
| filing: Small: files Form 990-N (vs Files a full return (990, 990-EZ, group)) | 0.63 (0.39 to 1.03) | no clear difference (about 0.63 times, range 0.39 to 1.03, includes 1) |
| filing: Church, religious or government: not required to file (vs Files a full return (990, 990-EZ, group)) | 1.07 (0.65 to 1.77) | no clear difference (about 1.07 times, range 0.65 to 1.77, includes 1) |
| filing: Other: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.51 (0.30 to 0.84) | lower odds: about 1/1.98 of the odds (range 1/1.18 to 1/3.3) |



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

If moving hid organizations from us, the "changed" group would have a LOWER rate. It has a higher one: rate ratio 1.94 (1.30 to 2.90). After adjusting for size, age and field the odds ratio is 0.93 (0.61 to 1.42), which is no clear difference. **So this test did not find that moves hide matches, but it cannot rule out a moderate effect** (the adjusted range is wide, and the raw "higher rate" is partly because changed addresses are more common among bigger organizations). It is a weak test: only 5,533 organizations changed address, an address change in the IRS file is not the same as a move since the Controller's record was written, and the 1,279 newest organizations cannot be tested.

**Test 2: does another organization share the exact name?**

| Name | Orgs | With Confirmed money | Share (95% range) |
|---|---:|---:|---|
| Unique in the IRS file | 183,222 | 461 | 0.25% (0.23% to 0.28%) |
| Shared with at least one other org | 21,961 | 26 | 0.12% (0.08% to 0.17%) |

Organizations that share a name are less likely to be Confirmed: rate ratio 0.47 (0.32 to 0.70); adjusted odds ratio 0.35 (0.23 to 0.55). They are 10.7% of all organizations. This fits the match refusing to guess between look-alike names, but a different mix of organizations (chapters, PTAs, churches) could also explain part of it. Their true rate may be higher than we can see.

**Test 3: an upper bound.** Add every organization with an exact name match whose address conflicts (street, ZIP or city) and nothing else is wrong. That is 245 more organizations on top of the 513 in the match output's Confirmed tier (which includes the people-check organizations the site withholds), never verified. The count would go from 487 to 758 (0.37% of all organizations), and the size pattern would stay: see the "upper bound" model below.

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
| size: $1 to $24,999 (vs $0 (code 0)) | 1.18 (0.69 to 2.0) | no clear difference (about 1.18 times, range 0.69 to 2.0, includes 1) |
| size: $25,000 to $99,999 (vs $0 (code 0)) | 1.41 (0.86 to 2.3) | no clear difference (about 1.41 times, range 0.86 to 2.3, includes 1) |
| size: $100,000 to $499,999 (vs $0 (code 0)) | 1.73 (1.09 to 2.7) | higher odds: about 1.73 times (range 1.09 to 2.7) |
| size: $500,000 to $999,999 (vs $0 (code 0)) | 2.4 (1.38 to 4.0) | higher odds: about 2.4 times (range 1.38 to 4.0) |
| size: $1 million to $4.99 million (vs $0 (code 0)) | 2.5 (1.52 to 4.0) | higher odds: about 2.5 times (range 1.52 to 4.0) |
| size: $5 million to $9.99 million (vs $0 (code 0)) | 5.4 (3.2 to 9.2) | higher odds: about 5.4 times (range 3.2 to 9.2) |
| size: $10 million to $49.99 million (vs $0 (code 0)) | 7.2 (4.4 to 12) | higher odds: about 7.2 times (range 4.4 to 12) |
| size: $50 million or more (vs $0 (code 0)) | 19 (12 to 30) | higher odds: about 19 times (range 12 to 30) |
| age: Ruled exempt before 1950 (vs 1990s) | 2.1 (1.46 to 3.1) | higher odds: about 2.1 times (range 1.46 to 3.1) |
| age: 1950s, or no usable ruling date (vs 1990s) | 1.25 (0.75 to 2.1) | no clear difference (about 1.25 times, range 0.75 to 2.1, includes 1) |
| age: 1960s (vs 1990s) | 1.00 (0.65 to 1.54) | no clear difference (about 1.00 times, range 0.65 to 1.54, includes 1) |
| age: 1970s (vs 1990s) | 1.38 (0.96 to 1.98) | no clear difference (about 1.38 times, range 0.96 to 1.98, includes 1) |
| age: 1980s (vs 1990s) | 1.31 (0.91 to 1.87) | no clear difference (about 1.31 times, range 0.91 to 1.87, includes 1) |
| age: 2000s (vs 1990s) | 0.92 (0.66 to 1.28) | no clear difference (about 0.92 times, range 0.66 to 1.28, includes 1) |
| age: 2010s (vs 1990s) | 0.64 (0.46 to 0.90) | lower odds: about 1/1.56 of the odds (range 1/1.11 to 1/2.2) |
| age: 2020 to 2026 (vs 1990s) | 0.20 (0.12 to 0.31) | lower odds: about 1/5.1 of the odds (range 1/3.2 to 1/8.2) |
| field: Arts, culture, humanities (A) (vs Youth development and human services (O, P)) | 0.98 (0.59 to 1.62) | no clear difference (about 0.98 times, range 0.59 to 1.62, includes 1) |
| field: Education (B) (vs Youth development and human services (O, P)) | 1.44 (0.97 to 2.1) | no clear difference (about 1.44 times, range 0.97 to 2.1, includes 1) |
| field: Environment and animals (C, D) (vs Youth development and human services (O, P)) | 0.66 (0.33 to 1.32) | no clear difference (about 0.66 times, range 0.33 to 1.32, includes 1) |
| field: Health care (E) (vs Youth development and human services (O, P)) | 3.2 (2.1 to 4.8) | higher odds: about 3.2 times (range 2.1 to 4.8) |
| field: Mental health, health groups, medical research (F, G, H) (vs Youth development and human services (O, P)) | 1.14 (0.59 to 2.2) | no clear difference (about 1.14 times, range 0.59 to 2.2, includes 1) |
| field: Crime and legal, employment (I, J) (vs Youth development and human services (O, P)) | 1.97 (1.08 to 3.6) | higher odds: about 1.97 times (range 1.08 to 3.6) |
| field: Food, housing, public safety and disaster relief (K, L, M) (vs Youth development and human services (O, P)) | 0.70 (0.38 to 1.29) | no clear difference (about 0.70 times, range 0.38 to 1.29, includes 1) |
| field: Recreation and sports (N) (vs Youth development and human services (O, P)) | 1.48 (0.85 to 2.6) | no clear difference (about 1.48 times, range 0.85 to 2.6, includes 1) |
| field: Community improvement (S) (vs Youth development and human services (O, P)) | 1.41 (0.78 to 2.6) | no clear difference (about 1.41 times, range 0.78 to 2.6, includes 1) |
| field: Philanthropy and grantmaking (T) (vs Youth development and human services (O, P)) | 0.71 (0.38 to 1.33) | no clear difference (about 0.71 times, range 0.38 to 1.33, includes 1) |
| field: Religion-related (X) (vs Youth development and human services (O, P)) | 0.77 (0.45 to 1.30) | no clear difference (about 0.77 times, range 0.45 to 1.30, includes 1) |
| field: Other letters (Q, R, U, V, W, Y, Z) (vs Youth development and human services (O, P)) | 0.73 (0.41 to 1.32) | no clear difference (about 0.73 times, range 0.41 to 1.32, includes 1) |
| field: No NTEE code in the IRS file (vs Youth development and human services (O, P)) | 0.83 (0.55 to 1.26) | no clear difference (about 0.83 times, range 0.55 to 1.26, includes 1) |
| type: Not a 501(c)(3) (vs 501(c)(3)) | 0.73 (0.53 to 1.00) | no clear difference (about 0.73 times, range 0.53 to 1.00, includes 1) |
| filing: Small: files Form 990-N (vs Files a full return (990, 990-EZ, group)) | 0.71 (0.47 to 1.08) | no clear difference (about 0.71 times, range 0.47 to 1.08, includes 1) |
| filing: Church, religious or government: not required to file (vs Files a full return (990, 990-EZ, group)) | 1.18 (0.76 to 1.85) | no clear difference (about 1.18 times, range 0.76 to 1.85, includes 1) |
| filing: Other: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.44 (0.26 to 0.72) | lower odds: about 1/2.3 of the odds (range 1/1.40 to 1/3.8) |



**Primary + IRS address changed (only organizations in both IRS files).** n = 203,904 organizations, 487 with Confirmed money, converged in 12 steps.

| Compared with the reference | Odds ratio (95% range) | In plain words |
|---|---|---|
| size: $1 to $24,999 (vs $0 (code 0)) | 1.56 (0.86 to 2.8) | no clear difference (about 1.56 times, range 0.86 to 2.8, includes 1) |
| size: $25,000 to $99,999 (vs $0 (code 0)) | 1.20 (0.72 to 2.00) | no clear difference (about 1.20 times, range 0.72 to 2.00, includes 1) |
| size: $100,000 to $499,999 (vs $0 (code 0)) | 1.38 (0.83 to 2.3) | no clear difference (about 1.38 times, range 0.83 to 2.3, includes 1) |
| size: $500,000 to $999,999 (vs $0 (code 0)) | 1.58 (0.85 to 2.9) | no clear difference (about 1.58 times, range 0.85 to 2.9, includes 1) |
| size: $1 million to $4.99 million (vs $0 (code 0)) | 2.5 (1.46 to 4.3) | higher odds: about 2.5 times (range 1.46 to 4.3) |
| size: $5 million to $9.99 million (vs $0 (code 0)) | 4.8 (2.6 to 8.7) | higher odds: about 4.8 times (range 2.6 to 8.7) |
| size: $10 million to $49.99 million (vs $0 (code 0)) | 8.5 (5.0 to 14) | higher odds: about 8.5 times (range 5.0 to 14) |
| size: $50 million or more (vs $0 (code 0)) | 22 (13 to 38) | higher odds: about 22 times (range 13 to 38) |
| age: Ruled exempt before 1950 (vs 1990s) | 1.96 (1.35 to 2.8) | higher odds: about 1.96 times (range 1.35 to 2.8) |
| age: 1950s, or no usable ruling date (vs 1990s) | 1.18 (0.70 to 1.98) | no clear difference (about 1.18 times, range 0.70 to 1.98, includes 1) |
| age: 1960s (vs 1990s) | 0.96 (0.63 to 1.49) | no clear difference (about 0.97 times, range 0.63 to 1.49, includes 1) |
| age: 1970s (vs 1990s) | 1.30 (0.90 to 1.88) | no clear difference (about 1.30 times, range 0.90 to 1.88, includes 1) |
| age: 1980s (vs 1990s) | 1.30 (0.90 to 1.86) | no clear difference (about 1.30 times, range 0.90 to 1.86, includes 1) |
| age: 2000s (vs 1990s) | 0.91 (0.65 to 1.27) | no clear difference (about 0.91 times, range 0.65 to 1.27, includes 1) |
| age: 2010s (vs 1990s) | 0.61 (0.43 to 0.85) | lower odds: about 1/1.64 of the odds (range 1/1.17 to 1/2.3) |
| age: 2020 to 2026 (vs 1990s) | 0.19 (0.12 to 0.30) | lower odds: about 1/5.4 of the odds (range 1/3.4 to 1/8.6) |
| field: Arts, culture, humanities (A) (vs Youth development and human services (O, P)) | 1.10 (0.67 to 1.83) | no clear difference (about 1.10 times, range 0.67 to 1.83, includes 1) |
| field: Education (B) (vs Youth development and human services (O, P)) | 1.51 (1.01 to 2.2) | higher odds: about 1.51 times (range 1.01 to 2.2) |
| field: Environment and animals (C, D) (vs Youth development and human services (O, P)) | 0.73 (0.36 to 1.47) | no clear difference (about 0.73 times, range 0.36 to 1.47, includes 1) |
| field: Health care (E) (vs Youth development and human services (O, P)) | 3.0 (1.97 to 4.6) | higher odds: about 3.0 times (range 1.97 to 4.6) |
| field: Mental health, health groups, medical research (F, G, H) (vs Youth development and human services (O, P)) | 1.11 (0.58 to 2.1) | no clear difference (about 1.11 times, range 0.58 to 2.1, includes 1) |
| field: Crime and legal, employment (I, J) (vs Youth development and human services (O, P)) | 1.95 (1.07 to 3.6) | higher odds: about 1.95 times (range 1.07 to 3.6) |
| field: Food, housing, public safety and disaster relief (K, L, M) (vs Youth development and human services (O, P)) | 0.91 (0.49 to 1.69) | no clear difference (about 0.91 times, range 0.49 to 1.69, includes 1) |
| field: Recreation and sports (N) (vs Youth development and human services (O, P)) | 1.54 (0.88 to 2.7) | no clear difference (about 1.54 times, range 0.88 to 2.7, includes 1) |
| field: Community improvement (S) (vs Youth development and human services (O, P)) | 1.64 (0.90 to 3.0) | no clear difference (about 1.64 times, range 0.90 to 3.0, includes 1) |
| field: Philanthropy and grantmaking (T) (vs Youth development and human services (O, P)) | 0.77 (0.41 to 1.44) | no clear difference (about 0.77 times, range 0.41 to 1.44, includes 1) |
| field: Religion-related (X) (vs Youth development and human services (O, P)) | 0.83 (0.48 to 1.42) | no clear difference (about 0.83 times, range 0.48 to 1.42, includes 1) |
| field: Other letters (Q, R, U, V, W, Y, Z) (vs Youth development and human services (O, P)) | 0.78 (0.43 to 1.40) | no clear difference (about 0.78 times, range 0.43 to 1.40, includes 1) |
| field: No NTEE code in the IRS file (vs Youth development and human services (O, P)) | 0.90 (0.59 to 1.37) | no clear difference (about 0.90 times, range 0.59 to 1.37, includes 1) |
| type: Not a 501(c)(3) (vs 501(c)(3)) | 0.76 (0.55 to 1.04) | no clear difference (about 0.76 times, range 0.55 to 1.04, includes 1) |
| filing: Small: files Form 990-N (vs Files a full return (990, 990-EZ, group)) | 0.63 (0.39 to 1.02) | no clear difference (about 0.63 times, range 0.39 to 1.02, includes 1) |
| filing: Church, religious or government: not required to file (vs Files a full return (990, 990-EZ, group)) | 1.07 (0.65 to 1.76) | no clear difference (about 1.07 times, range 0.65 to 1.76, includes 1) |
| filing: Other: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.51 (0.30 to 0.85) | lower odds: about 1/1.97 of the odds (range 1/1.18 to 1/3.3) |
| moved: IRS address changed between the Nov and Dec files (vs address did not change) | 0.93 (0.61 to 1.42) | no clear difference (about 0.93 times, range 0.61 to 1.42, includes 1) |



**Primary + name shared with another organization.** n = 205,183 organizations, 487 with Confirmed money, converged in 12 steps.

| Compared with the reference | Odds ratio (95% range) | In plain words |
|---|---|---|
| size: $1 to $24,999 (vs $0 (code 0)) | 1.42 (0.78 to 2.6) | no clear difference (about 1.42 times, range 0.78 to 2.6, includes 1) |
| size: $25,000 to $99,999 (vs $0 (code 0)) | 1.17 (0.70 to 1.95) | no clear difference (about 1.17 times, range 0.70 to 1.95, includes 1) |
| size: $100,000 to $499,999 (vs $0 (code 0)) | 1.30 (0.77 to 2.2) | no clear difference (about 1.30 times, range 0.77 to 2.2, includes 1) |
| size: $500,000 to $999,999 (vs $0 (code 0)) | 1.41 (0.76 to 2.6) | no clear difference (about 1.41 times, range 0.76 to 2.6, includes 1) |
| size: $1 million to $4.99 million (vs $0 (code 0)) | 2.2 (1.27 to 3.8) | higher odds: about 2.2 times (range 1.27 to 3.8) |
| size: $5 million to $9.99 million (vs $0 (code 0)) | 4.2 (2.3 to 7.6) | higher odds: about 4.2 times (range 2.3 to 7.6) |
| size: $10 million to $49.99 million (vs $0 (code 0)) | 7.2 (4.2 to 12) | higher odds: about 7.2 times (range 4.2 to 12) |
| size: $50 million or more (vs $0 (code 0)) | 18 (10 to 31) | higher odds: about 18 times (range 10 to 31) |
| age: Ruled exempt before 1950 (vs 1990s) | 2.5 (1.71 to 3.7) | higher odds: about 2.5 times (range 1.71 to 3.7) |
| age: 1950s, or no usable ruling date (vs 1990s) | 1.30 (0.78 to 2.2) | no clear difference (about 1.30 times, range 0.78 to 2.2, includes 1) |
| age: 1960s (vs 1990s) | 1.10 (0.71 to 1.69) | no clear difference (about 1.10 times, range 0.71 to 1.69, includes 1) |
| age: 1970s (vs 1990s) | 1.35 (0.94 to 1.95) | no clear difference (about 1.35 times, range 0.94 to 1.95, includes 1) |
| age: 1980s (vs 1990s) | 1.29 (0.90 to 1.85) | no clear difference (about 1.29 times, range 0.90 to 1.85, includes 1) |
| age: 2000s (vs 1990s) | 0.92 (0.66 to 1.29) | no clear difference (about 0.92 times, range 0.66 to 1.29, includes 1) |
| age: 2010s (vs 1990s) | 0.59 (0.42 to 0.83) | lower odds: about 1/1.70 of the odds (range 1/1.21 to 1/2.4) |
| age: 2020 to 2026 (vs 1990s) | 0.17 (0.10 to 0.27) | lower odds: about 1/5.9 of the odds (range 1/3.7 to 1/9.5) |
| field: Arts, culture, humanities (A) (vs Youth development and human services (O, P)) | 1.08 (0.65 to 1.80) | no clear difference (about 1.08 times, range 0.65 to 1.80, includes 1) |
| field: Education (B) (vs Youth development and human services (O, P)) | 1.55 (1.04 to 2.3) | higher odds: about 1.55 times (range 1.04 to 2.3) |
| field: Environment and animals (C, D) (vs Youth development and human services (O, P)) | 0.73 (0.36 to 1.47) | no clear difference (about 0.73 times, range 0.36 to 1.47, includes 1) |
| field: Health care (E) (vs Youth development and human services (O, P)) | 3.1 (2.0 to 4.7) | higher odds: about 3.1 times (range 2.0 to 4.7) |
| field: Mental health, health groups, medical research (F, G, H) (vs Youth development and human services (O, P)) | 1.11 (0.58 to 2.1) | no clear difference (about 1.11 times, range 0.58 to 2.1, includes 1) |
| field: Crime and legal, employment (I, J) (vs Youth development and human services (O, P)) | 2.0 (1.11 to 3.7) | higher odds: about 2.0 times (range 1.11 to 3.7) |
| field: Food, housing, public safety and disaster relief (K, L, M) (vs Youth development and human services (O, P)) | 0.94 (0.51 to 1.74) | no clear difference (about 0.94 times, range 0.51 to 1.74, includes 1) |
| field: Recreation and sports (N) (vs Youth development and human services (O, P)) | 1.54 (0.88 to 2.7) | no clear difference (about 1.54 times, range 0.88 to 2.7, includes 1) |
| field: Community improvement (S) (vs Youth development and human services (O, P)) | 1.63 (0.89 to 3.0) | no clear difference (about 1.63 times, range 0.89 to 3.0, includes 1) |
| field: Philanthropy and grantmaking (T) (vs Youth development and human services (O, P)) | 0.81 (0.43 to 1.52) | no clear difference (about 0.81 times, range 0.43 to 1.52, includes 1) |
| field: Religion-related (X) (vs Youth development and human services (O, P)) | 0.90 (0.53 to 1.53) | no clear difference (about 0.90 times, range 0.53 to 1.53, includes 1) |
| field: Other letters (Q, R, U, V, W, Y, Z) (vs Youth development and human services (O, P)) | 0.79 (0.44 to 1.43) | no clear difference (about 0.79 times, range 0.44 to 1.43, includes 1) |
| field: No NTEE code in the IRS file (vs Youth development and human services (O, P)) | 1.04 (0.68 to 1.58) | no clear difference (about 1.04 times, range 0.68 to 1.58, includes 1) |
| type: Not a 501(c)(3) (vs 501(c)(3)) | 0.80 (0.58 to 1.11) | no clear difference (about 0.80 times, range 0.58 to 1.11, includes 1) |
| filing: Small: files Form 990-N (vs Files a full return (990, 990-EZ, group)) | 0.66 (0.40 to 1.08) | no clear difference (about 0.66 times, range 0.40 to 1.08, includes 1) |
| filing: Church, religious or government: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.91 (0.55 to 1.52) | no clear difference (about 0.91 times, range 0.55 to 1.52, includes 1) |
| filing: Other: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.48 (0.29 to 0.81) | lower odds: about 1/2.1 of the odds (range 1/1.24 to 1/3.4) |
| dup: Shares its exact name with another California organization (vs name is unique in the IRS file) | 0.35 (0.23 to 0.55) | lower odds: about 1/2.8 of the odds (range 1/1.83 to 1/4.4) |



**Primary, outcome = upper-bound set.** n = 205,183 organizations, 758 with Confirmed money, converged in 12 steps.

| Compared with the reference | Odds ratio (95% range) | In plain words |
|---|---|---|
| size: $1 to $24,999 (vs $0 (code 0)) | 2.2 (1.47 to 3.4) | higher odds: about 2.2 times (range 1.47 to 3.4) |
| size: $25,000 to $99,999 (vs $0 (code 0)) | 1.46 (0.99 to 2.2) | no clear difference (about 1.46 times, range 0.99 to 2.2, includes 1) |
| size: $100,000 to $499,999 (vs $0 (code 0)) | 1.70 (1.15 to 2.5) | higher odds: about 1.70 times (range 1.15 to 2.5) |
| size: $500,000 to $999,999 (vs $0 (code 0)) | 2.5 (1.61 to 4.0) | higher odds: about 2.5 times (range 1.61 to 4.0) |
| size: $1 million to $4.99 million (vs $0 (code 0)) | 3.0 (1.98 to 4.6) | higher odds: about 3.0 times (range 1.98 to 4.6) |
| size: $5 million to $9.99 million (vs $0 (code 0)) | 5.9 (3.7 to 9.4) | higher odds: about 5.9 times (range 3.7 to 9.4) |
| size: $10 million to $49.99 million (vs $0 (code 0)) | 10 (6.7 to 15) | higher odds: about 10 times (range 6.7 to 15) |
| size: $50 million or more (vs $0 (code 0)) | 26 (17 to 40) | higher odds: about 26 times (range 17 to 40) |
| age: Ruled exempt before 1950 (vs 1990s) | 1.49 (1.08 to 2.0) | higher odds: about 1.49 times (range 1.08 to 2.0) |
| age: 1950s, or no usable ruling date (vs 1990s) | 1.24 (0.82 to 1.86) | no clear difference (about 1.24 times, range 0.82 to 1.86, includes 1) |
| age: 1960s (vs 1990s) | 0.98 (0.69 to 1.38) | no clear difference (about 0.98 times, range 0.69 to 1.38, includes 1) |
| age: 1970s (vs 1990s) | 1.27 (0.95 to 1.70) | no clear difference (about 1.27 times, range 0.95 to 1.70, includes 1) |
| age: 1980s (vs 1990s) | 1.37 (1.03 to 1.81) | higher odds: about 1.37 times (range 1.03 to 1.81) |
| age: 2000s (vs 1990s) | 0.85 (0.65 to 1.11) | no clear difference (about 0.85 times, range 0.65 to 1.11, includes 1) |
| age: 2010s (vs 1990s) | 0.61 (0.47 to 0.79) | lower odds: about 1/1.65 of the odds (range 1/1.27 to 1/2.1) |
| age: 2020 to 2026 (vs 1990s) | 0.17 (0.12 to 0.25) | lower odds: about 1/5.7 of the odds (range 1/3.9 to 1/8.3) |
| field: Arts, culture, humanities (A) (vs Youth development and human services (O, P)) | 1.03 (0.70 to 1.51) | no clear difference (about 1.03 times, range 0.70 to 1.51, includes 1) |
| field: Education (B) (vs Youth development and human services (O, P)) | 1.22 (0.89 to 1.66) | no clear difference (about 1.22 times, range 0.89 to 1.66, includes 1) |
| field: Environment and animals (C, D) (vs Youth development and human services (O, P)) | 0.80 (0.48 to 1.32) | no clear difference (about 0.80 times, range 0.48 to 1.32, includes 1) |
| field: Health care (E) (vs Youth development and human services (O, P)) | 2.2 (1.57 to 3.1) | higher odds: about 2.2 times (range 1.57 to 3.1) |
| field: Mental health, health groups, medical research (F, G, H) (vs Youth development and human services (O, P)) | 1.21 (0.75 to 1.93) | no clear difference (about 1.21 times, range 0.75 to 1.93, includes 1) |
| field: Crime and legal, employment (I, J) (vs Youth development and human services (O, P)) | 1.35 (0.81 to 2.3) | no clear difference (about 1.35 times, range 0.81 to 2.3, includes 1) |
| field: Food, housing, public safety and disaster relief (K, L, M) (vs Youth development and human services (O, P)) | 0.98 (0.63 to 1.52) | no clear difference (about 0.98 times, range 0.63 to 1.52, includes 1) |
| field: Recreation and sports (N) (vs Youth development and human services (O, P)) | 1.33 (0.86 to 2.1) | no clear difference (about 1.33 times, range 0.86 to 2.1, includes 1) |
| field: Community improvement (S) (vs Youth development and human services (O, P)) | 1.40 (0.87 to 2.3) | no clear difference (about 1.40 times, range 0.87 to 2.3, includes 1) |
| field: Philanthropy and grantmaking (T) (vs Youth development and human services (O, P)) | 0.78 (0.49 to 1.24) | no clear difference (about 0.78 times, range 0.49 to 1.24, includes 1) |
| field: Religion-related (X) (vs Youth development and human services (O, P)) | 0.75 (0.49 to 1.14) | no clear difference (about 0.75 times, range 0.49 to 1.14, includes 1) |
| field: Other letters (Q, R, U, V, W, Y, Z) (vs Youth development and human services (O, P)) | 0.79 (0.51 to 1.22) | no clear difference (about 0.79 times, range 0.51 to 1.22, includes 1) |
| field: No NTEE code in the IRS file (vs Youth development and human services (O, P)) | 0.75 (0.54 to 1.04) | no clear difference (about 0.75 times, range 0.54 to 1.04, includes 1) |
| type: Not a 501(c)(3) (vs 501(c)(3)) | 0.73 (0.56 to 0.95) | lower odds: about 1/1.38 of the odds (range 1/1.06 to 1/1.79) |
| filing: Small: files Form 990-N (vs Files a full return (990, 990-EZ, group)) | 0.72 (0.49 to 1.05) | no clear difference (about 0.72 times, range 0.49 to 1.05, includes 1) |
| filing: Church, religious or government: not required to file (vs Files a full return (990, 990-EZ, group)) | 1.18 (0.80 to 1.75) | no clear difference (about 1.18 times, range 0.80 to 1.75, includes 1) |
| filing: Other: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.56 (0.39 to 0.82) | lower odds: about 1/1.78 of the odds (range 1/1.22 to 1/2.6) |



**Primary, only active 501(c)(3) charities (type term dropped).** n = 179,599 organizations, 424 with Confirmed money, converged in 12 steps.

| Compared with the reference | Odds ratio (95% range) | In plain words |
|---|---|---|
| size: $1 to $24,999 (vs $0 (code 0)) | 1.65 (0.90 to 3.0) | no clear difference (about 1.65 times, range 0.90 to 3.0, includes 1) |
| size: $25,000 to $99,999 (vs $0 (code 0)) | 1.15 (0.67 to 1.97) | no clear difference (about 1.15 times, range 0.67 to 1.97, includes 1) |
| size: $100,000 to $499,999 (vs $0 (code 0)) | 1.21 (0.70 to 2.1) | no clear difference (about 1.21 times, range 0.70 to 2.1, includes 1) |
| size: $500,000 to $999,999 (vs $0 (code 0)) | 1.48 (0.77 to 2.9) | no clear difference (about 1.48 times, range 0.77 to 2.9, includes 1) |
| size: $1 million to $4.99 million (vs $0 (code 0)) | 1.98 (1.11 to 3.6) | higher odds: about 1.98 times (range 1.11 to 3.6) |
| size: $5 million to $9.99 million (vs $0 (code 0)) | 3.7 (1.89 to 7.1) | higher odds: about 3.7 times (range 1.89 to 7.1) |
| size: $10 million to $49.99 million (vs $0 (code 0)) | 7.5 (4.2 to 13) | higher odds: about 7.5 times (range 4.2 to 13) |
| size: $50 million or more (vs $0 (code 0)) | 20 (11 to 36) | higher odds: about 20 times (range 11 to 36) |
| age: Ruled exempt before 1950 (vs 1990s) | 2.5 (1.68 to 3.8) | higher odds: about 2.5 times (range 1.68 to 3.8) |
| age: 1950s, or no usable ruling date (vs 1990s) | 1.24 (0.68 to 2.3) | no clear difference (about 1.24 times, range 0.68 to 2.3, includes 1) |
| age: 1960s (vs 1990s) | 1.21 (0.76 to 1.90) | no clear difference (about 1.21 times, range 0.76 to 1.90, includes 1) |
| age: 1970s (vs 1990s) | 1.29 (0.86 to 1.95) | no clear difference (about 1.29 times, range 0.86 to 1.95, includes 1) |
| age: 1980s (vs 1990s) | 1.39 (0.94 to 2.0) | no clear difference (about 1.39 times, range 0.94 to 2.0, includes 1) |
| age: 2000s (vs 1990s) | 0.96 (0.67 to 1.36) | no clear difference (about 0.96 times, range 0.67 to 1.36, includes 1) |
| age: 2010s (vs 1990s) | 0.59 (0.41 to 0.85) | lower odds: about 1/1.70 of the odds (range 1/1.18 to 1/2.4) |
| age: 2020 to 2026 (vs 1990s) | 0.17 (0.11 to 0.28) | lower odds: about 1/5.8 of the odds (range 1/3.5 to 1/9.5) |
| field: Arts, culture, humanities (A) (vs Youth development and human services (O, P)) | 1.10 (0.66 to 1.83) | no clear difference (about 1.10 times, range 0.66 to 1.83, includes 1) |
| field: Education (B) (vs Youth development and human services (O, P)) | 1.51 (1.01 to 2.2) | higher odds: about 1.51 times (range 1.01 to 2.2) |
| field: Environment and animals (C, D) (vs Youth development and human services (O, P)) | 0.67 (0.32 to 1.39) | no clear difference (about 0.67 times, range 0.32 to 1.39, includes 1) |
| field: Health care (E) (vs Youth development and human services (O, P)) | 2.8 (1.82 to 4.3) | higher odds: about 2.8 times (range 1.82 to 4.3) |
| field: Mental health, health groups, medical research (F, G, H) (vs Youth development and human services (O, P)) | 1.03 (0.52 to 2.0) | no clear difference (about 1.03 times, range 0.52 to 2.0, includes 1) |
| field: Crime and legal, employment (I, J) (vs Youth development and human services (O, P)) | 1.70 (0.86 to 3.3) | no clear difference (about 1.70 times, range 0.86 to 3.3, includes 1) |
| field: Food, housing, public safety and disaster relief (K, L, M) (vs Youth development and human services (O, P)) | 0.83 (0.43 to 1.60) | no clear difference (about 0.83 times, range 0.43 to 1.60, includes 1) |
| field: Recreation and sports (N) (vs Youth development and human services (O, P)) | 1.80 (1.03 to 3.1) | higher odds: about 1.80 times (range 1.03 to 3.1) |
| field: Community improvement (S) (vs Youth development and human services (O, P)) | 1.72 (0.85 to 3.5) | no clear difference (about 1.72 times, range 0.85 to 3.5, includes 1) |
| field: Philanthropy and grantmaking (T) (vs Youth development and human services (O, P)) | 0.78 (0.41 to 1.47) | no clear difference (about 0.78 times, range 0.41 to 1.47, includes 1) |
| field: Religion-related (X) (vs Youth development and human services (O, P)) | 0.82 (0.47 to 1.41) | no clear difference (about 0.82 times, range 0.47 to 1.41, includes 1) |
| field: Other letters (Q, R, U, V, W, Y, Z) (vs Youth development and human services (O, P)) | 0.95 (0.53 to 1.71) | no clear difference (about 0.95 times, range 0.53 to 1.71, includes 1) |
| field: No NTEE code in the IRS file (vs Youth development and human services (O, P)) | 0.80 (0.51 to 1.24) | no clear difference (about 0.80 times, range 0.51 to 1.24, includes 1) |
| filing: Small: files Form 990-N (vs Files a full return (990, 990-EZ, group)) | 0.61 (0.36 to 1.02) | no clear difference (about 0.61 times, range 0.36 to 1.02, includes 1) |
| filing: Church, religious or government: not required to file (vs Files a full return (990, 990-EZ, group)) | 1.01 (0.59 to 1.72) | no clear difference (about 1.01 times, range 0.59 to 1.72, includes 1) |
| filing: Other: not required to file (vs Files a full return (990, 990-EZ, group)) | 0.50 (0.29 to 0.84) | lower odds: about 1/2.0 of the odds (range 1/1.18 to 1/3.4) |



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
