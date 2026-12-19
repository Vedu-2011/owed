# Where is the money? California nonprofits with Confirmed money, by county

*Owed, Global FinTech. For learning and checking only. Not financial or legal advice. Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.*

*Made by an AI builder (Claude Code) and checked by an AI reviewer. No person has reviewed the statistics.*

## Findings

1. **Rural and urban counties, raw:** 0.29% of organizations in nonmetro (rural) counties have Confirmed money, against 0.23% in metro (urban) counties. Rural divided by urban = 1.26 (range 0.78 to 2.05): no clear difference.
2. **After allowing for size:** big organizations are far more likely to have money at the State (see analysis/REPORT.md), and 3.7% of urban organizations have $5 million or more in income against 2.3% of rural ones. If every income band had the statewide rate, rural counties would have 11.5 organizations with Confirmed money; they have 17 (observed / expected 1.47, range 0.86 to 2.36: no clear difference from what size predicts). Urban counties: 422 against 438.7 expected (0.96, range 0.87 to 1.06).
3. **Counties differ, but most are too small to rank.** Among counties with at least 20 Confirmed organizations, the highest share is San Francisco at 0.50% (0.36% to 0.71%) and the lowest is Orange at 0.17% (0.12% to 0.25%). 27 of the 59 rows are hidden (1 to 4 Confirmed organizations, or hidden so one cannot be worked back out) and 13 have none at all, so a county ranking would mostly be noise.

## Data

- **All California organizations:** the IRS Exempt Organizations Business Master File for California, file dated 2026-12-07: 205,183 organizations. 188,744 have a county; it comes from Owed's own step that looks up each 5-digit ZIP in HUD's ZIP-to-county list (docs/ORGS-NOTES.md). The other 16,439 have a ZIP that spans more than one county, or one the list does not place in California, so Owed leaves the county blank rather than guess. They are shown as "No county on file" and left out of the rural and urban comparison.
- **Organizations with Confirmed money:** the organizations Owed publishes with Confirmed money above $0, State Controller file dated 2026-12-16. Same set as analysis/REPORT.md.
- **Rural or urban:** USDA ERS Rural-Urban Continuum Codes 2023 (https://www.ers.usda.gov/data-products/rural-urban-continuum-codes). Codes 1 to 3 = metro (urban); 4 to 9 = nonmetro (rural). California has 58 counties; 21 are nonmetro. File SHA-256 ec455ee2a8bc5fc8…
- **Unit:** one organization (one EIN), placed in the county of its IRS mailing address. That is not always where it works.

## Method

- **Share:** organizations with Confirmed money divided by all organizations in the group, with the Wilson 95% score interval.
- **Dollars per organization:** Confirmed dollars divided by ALL organizations in the group (zeros included), bootstrap 95% range (2,000 resamples, seed 20261218). Median per Confirmed organization too.
- **Rural vs urban:** rate ratio with the log (Katz) interval, then the size-adjusted check: observed / expected, where expected uses the statewide share of each IRS income band (indirect standardization), Byar 95% range.
- **Small cells:** groups with 1 to 4 Confirmed organizations are hidden; if only one in a table is hidden, the next smallest is hidden too. Zero is shown.
- **Reproduce:** `npx tsx analysis/county/run.ts`. Same files in, same JSON and report out.

## Results

† = one organization holds more than half of that group's Confirmed dollars, or the group has fewer than 20 Confirmed organizations. Read that dollar range as unreliable.

### Metro (urban) vs nonmetro (rural) counties, USDA ERS 2023
| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---:|---:|---|---|---:|
| Metro counties (codes 1 to 3) | 182,911 | 422 | 0.23% (0.21% to 0.25%) | $19.86 ($9.24 to $39.85) | $1,468 |
| Nonmetro counties (codes 4 to 9) | 5,833 | 17 | 0.29% (0.18% to 0.47%) | $4.34 ($1.90 to $7.05) † | $1,163 |
| No county on file | 16,439 | 48 | 0.29% (0.22% to 0.39%) | $19.38 ($6.54 to $38.33) | $1,500 |

### By Rural-Urban Continuum Code (1 = biggest metro, 9 = most rural)
| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---:|---:|---|---|---:|
| Code 1 | 153,076 | 358 | 0.23% (0.21% to 0.26%) | $22.73 ($10.14 to $44.62) | $1,491 |
| Code 2 | 25,218 | 56 | 0.22% (0.17% to 0.29%) | $5.15 ($3.38 to $7.37) | $1,322 |
| Code 3 | 4,617 | 8 | 0.17% (0.09% to 0.34%) | $5.17 ($0.90 to $12.18) † | $1,347 |
| Code 4 | 2,582 | 9 | 0.35% (0.18% to 0.66%) | $6.36 ($1.87 to $12.49) † | $1,445 |
| Code 5 | 945 | 0 | 0.00% (0.00% to 0.40%) | $0 | - |
| Code 6 | 758 | hidden | hidden | hidden | hidden |
| Code 7 | 915 | hidden | hidden | hidden | hidden |
| Code 8 | 423 | hidden | hidden | hidden | hidden |
| Code 9 | 210 | hidden | hidden | hidden | hidden |
| No county on file | 16,439 | 48 | 0.29% (0.22% to 0.39%) | $19.38 ($6.55 to $40.64) | $1,500 |

### By county (where the IRS address is)
| Group | Area | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |
|---|---|---:|---:|---|---|---:|
| Alameda | Urban (1) | 10,173 | 34 | 0.33% (0.24% to 0.47%) | $38.26 ($9.83 to $87.15) | $1,489 |
| Alpine | Rural (8) | 15 | 0 | 0.00% (0.00% to 20.39%) | $0 | - |
| Amador | Rural (6) | 248 | 0 | 0.00% (0.00% to 1.53%) | $0 | - |
| Butte | Urban (3) | 1,132 | hidden | hidden | hidden | hidden |
| Calaveras | Rural (6) | 303 | 0 | 0.00% (0.00% to 1.25%) | $0 | - |
| Colusa | Rural (6) | 115 | hidden | hidden | hidden | hidden |
| Contra Costa | Urban (1) | 6,142 | 10 | 0.16% (0.09% to 0.30%) | $4.27 ($0.95 to $9.72) † | $1,063 |
| Del Norte | Rural (7) | 157 | 0 | 0.00% (0.00% to 2.39%) | $0 | - |
| El Dorado | Urban (1) | 1,124 | hidden | hidden | hidden | hidden |
| Fresno | Urban (1) | 3,345 | hidden | hidden | hidden | hidden |
| Glenn | Rural (6) | 28 | 0 | 0.00% (0.00% to 12.06%) | $0 | - |
| Humboldt | Rural (5) | 945 | 0 | 0.00% (0.00% to 0.40%) | $0 | - |
| Imperial | Urban (3) | 447 | hidden | hidden | hidden | hidden |
| Inyo | Rural (6) | 64 | 0 | 0.00% (0.00% to 5.66%) | $0 | - |
| Kern | Urban (2) | 2,609 | hidden | hidden | hidden | hidden |
| Kings | Urban (3) | 363 | hidden | hidden | hidden | hidden |
| Lake | Rural (4) | 403 | hidden | hidden | hidden | hidden |
| Lassen | Rural (7) | 167 | 0 | 0.00% (0.00% to 2.25%) | $0 | - |
| Los Angeles | Urban (1) | 49,593 | 127 | 0.26% (0.22% to 0.30%) | $15.54 ($10.10 to $22.65) | $1,532 |
| Madera | Urban (1) | 568 | hidden | hidden | hidden | hidden |
| Marin | Urban (1) | 2,423 | 5 | 0.21% (0.09% to 0.48%) | $5.67 ($0.33 to $13.14) † | $1,250 |
| Mariposa | Rural (8) | 126 | hidden | hidden | hidden | hidden |
| Mendocino | Rural (4) | 740 | 7 | 0.95% (0.46% to 1.94%) | $18.38 ($4.23 to $37.99) † | $1,445 |
| Merced | Urban (2) | 820 | hidden | hidden | hidden | hidden |
| Modoc | Rural (8) | 92 | 0 | 0.00% (0.00% to 4.01%) | $0 | - |
| Mono | Rural (7) | 136 | hidden | hidden | hidden | hidden |
| Monterey | Urban (2) | 2,006 | 6 | 0.30% (0.14% to 0.65%) | $5.09 ($0.55 to $12.86) † | $670 |
| Napa | Urban (3) | 763 | hidden | hidden | hidden | hidden |
| Nevada | Rural (4) | 776 | 0 | 0.00% (0.00% to 0.49%) | $0 | - |
| Orange | Urban (1) | 15,818 | 27 | 0.17% (0.12% to 0.25%) | $6.06 ($2.78 to $10.32) | $1,552 |
| Placer | Urban (1) | 2,036 | hidden | hidden | hidden | hidden |
| Plumas | Rural (9) | 210 | hidden | hidden | hidden | hidden |
| Riverside | Urban (1) | 8,862 | 14 | 0.16% (0.09% to 0.27%) | $6.75 ($2.48 to $12.16) † | $2,096 |
| Sacramento | Urban (1) | 9,046 | 15 | 0.17% (0.10% to 0.27%) | $4.73 ($1.79 to $8.44) † | $1,500 |
| San Benito | Urban (1) | 241 | hidden | hidden | hidden | hidden |
| San Bernardino | Urban (1) | 6,797 | 16 | 0.24% (0.14% to 0.38%) | $6.54 ($1.82 to $13.59) † | $1,396 |
| San Diego | Urban (1) | 14,592 | 39 | 0.27% (0.20% to 0.37%) | $11.59 ($3.79 to $22.69) | $1,000 |
| San Francisco | Urban (1) | 6,342 | 32 | 0.50% (0.36% to 0.71%) | $21.00 ($8.24 to $38.11) | $1,184 |
| San Joaquin | Urban (2) | 2,868 | 8 | 0.28% (0.14% to 0.55%) | $8.01 ($2.76 to $14.40) † | $3,357 |
| San Luis Obispo | Urban (2) | 1,609 | hidden | hidden | hidden | hidden |
| San Mateo | Urban (1) | 3,927 | 8 | 0.20% (0.10% to 0.40%) | $19.18 ($0.77 to $49.75) † | $737 |
| Santa Barbara | Urban (2) | 2,422 | 11 | 0.45% (0.25% to 0.81%) | $9.85 ($3.13 to $19.09) † | $1,002 |
| Santa Clara | Urban (1) | 10,897 | 21 | 0.19% (0.13% to 0.29%) | $149.06 ($3.49 to $437.32) † | $2,265 |
| Santa Cruz | Urban (2) | 1,373 | hidden | hidden | hidden | hidden |
| Shasta | Urban (3) | 1,122 | hidden | hidden | hidden | hidden |
| Sierra | Rural (8) | 48 | hidden | hidden | hidden | hidden |
| Siskiyou | Rural (7) | 455 | hidden | hidden | hidden | hidden |
| Solano | Urban (2) | 2,107 | hidden | hidden | hidden | hidden |
| Sonoma | Urban (2) | 3,086 | 5 | 0.16% (0.07% to 0.38%) | $4.36 ($0.64 to $9.85) † | $1,980 |
| Stanislaus | Urban (2) | 1,593 | hidden | hidden | hidden | hidden |
| Sutter | Urban (3) | 434 | 0 | 0.00% (0.00% to 0.88%) | $0 | - |
| Tehama | Rural (4) | 286 | hidden | hidden | hidden | hidden |
| Trinity | Rural (8) | 142 | 0 | 0.00% (0.00% to 2.63%) | $0 | - |
| Tulare | Urban (2) | 1,419 | hidden | hidden | hidden | hidden |
| Tuolumne | Rural (4) | 377 | 0 | 0.00% (0.00% to 1.01%) | $0 | - |
| Ventura | Urban (2) | 3,306 | 6 | 0.18% (0.08% to 0.40%) | $3.74 ($1.15 to $7.03) † | $2,162 |
| Yolo | Urban (1) | 1,150 | hidden | hidden | hidden | hidden |
| Yuba | Urban (3) | 356 | hidden | hidden | hidden | hidden |
| No county on file | - | 16,439 | 48 | 0.29% (0.22% to 0.39%) | $19.38 ($6.51 to $39.59) | $1,500 |

## Limits

- The county is where the IRS mailing address is. A charity can mail from a city office and work in a rural county.
- Owed only sees properties of about $500 and up, and only names it can Confirm. Groups with odd names or old addresses are missed more, and that may not be the same in every county.
- Organizations whose ZIP spans two or more counties have no county here and are left out of rural vs urban. Rural ZIPs often span counties, so rural counties may be undercounted, and the rural numbers are small (see the table).
- Rural and urban is one federal list (metro vs nonmetro). Other lists draw the line differently.
- This shows where the money is, not why. It is an association, not proof.
