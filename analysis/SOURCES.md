# Sources for the "Who is left behind?" analysis

Rule: field meanings come ONLY from the IRS's own documentation, quoted below. Nothing here is from memory.

## The IRS documentation

- **Title:** "EXEMPT ORGANIZATIONS BUSINESS MASTER FILE EXTRACT (EO BMF)", the November 2023 edition.
- **URL:** https://www.irs.gov/pub/irs-soi/eo-info.pdf
- **Fetched:** Thu Dec 17, 2026 (the server reported the file as last modified Fri, 09 Feb 2024).
- **sha256 of the PDF we read:** `c9b037fdf8597a9394fff299113b5fd906f4f84a074c76ec1f92d5a629748f93`
- The text was pulled out of the PDF with pdf-parse; line numbers below are lines of that text (kept at `~/Hackathons/_data/owed/gf/gf3/irs-doc/eo-info.txt`, not committed).

Quotes (exact words from the document, line numbers in that text):

| Field we use | What the IRS says | Line |
|---|---|---|
| RULING (age) | "This is the month and year (YYYYMM) on a ruling or determination letter recognizing the organization's exempt status." | 115 |
| ASSET_CD | "Asset Codes relate to the book value amount of assets shown on the most recent Form 990 series return filed by the organization." | 203 |
| INCOME_CD | "Income Codes relate to the amount of income shown on the most recent Form 990 series return filed by the organization." | 207 |
| Band meanings | 0 = 0 · 1 = 1 to 9,999 · 2 = 10,000 to 24,999 · 3 = 25,000 to 99,999 · 4 = 100,000 to 499,999 · 5 = 500,000 to 999,999 · 6 = 1,000,000 to 4,999,999 · 7 = 5,000,000 to 9,999,999 · 8 = 10,000,000 to 49,999,999 · 9 = 50,000,000 to greater ("ASSET CODE/INCOME CODE TABLE") | 212-222 |
| FILING_REQ_CD | "This indicates the primary return(s) the organization is required to file." 01 = 990 (all other) or 990EZ · 02 = "Required to file Form 990-N - Income less than $50,000 per year" · 03 = group return · 04 = 990-BL · 06 = "Not required to file (church)" · 07 = "Government 501(c)(1)" · 13 = "Not required to file (religious organization)" · 14 = "Not required to file (instrumentalities of states or political subdivisions)" · 00 = "Not required to file (all other)" | 224-236 |
| SUBSECTION | "Subsection Codes are the codes shown under section 501(c) of the Internal Revenue Code of 1986, which define the category under which an organization may be exempt." Code table: "TABLE OF EO SUBSECTION AND CLASSIFICATION CODES" | 108-112, 268 |
| NTEE_CD | "The National Taxonomy of Exempt Entities (NTEE) Code is a four-digit code used to classify an exempt organization in terms of its primary exempt activity." The first letter is the major group (table in the document). | 698-701 |
| STATUS | 01 Unconditional Exemption · 02 Conditional Exemption · 12 Trust described in section 4947(a)(2) · 25 Organization terminating its private foundation status | 185-190 |
| Who is NOT in the file | "What data isn't available in this dataset? Self-declared organizations; Churches and other organizations that are not required under the Code to file an application and that have not filed an application for recognition of exemption; Split interest trusts" | 193-199 |

**What the IRS does NOT say:** what ASSET_CD and INCOME_CD are for an organization that has filed no Form 990 series return (for example 990-N filers, who do not report income). Band 0 therefore mixes real "$0" with "no return on file". We say this wherever band 0 is used and we do not read band 0 as "poor".

## The data files

| What | Date | Where | sha256 |
|---|---|---|---|
| IRS EO BMF for California (205,183 organizations), cleaned by the Owed pipeline | file dated 2026-12-07 | `~/Hackathons/_data/owed/gf/gf2/run-dec16/parquet/irs_ca_orgs.parquet` | `34139549a73700323af3ada654f01739dbc5f760adc19220b0de2187cd34f1ff` |
| The same IRS file, raw CSV (only used to find address changes) | 2026-12-07 | `.../run-dec16/raw/eo_ca.csv` | `69543ad800c718db67bc168ccdb8209d8972efd7186fc821279eb1c771975e56` |
| The earlier IRS file, raw CSV (address-change test) | Nov 2026 | `~/Hackathons/_data/owed/raw/eo_ca.csv` | `52150fcd43fa8755e102ce9e8619a7875ff0ee1c961c328291e46212db048677` |
| Match output (tiers, only used for the sensitivity rows and the near-miss test) | Controller file 2026-12-16 | `.../run-dec16/match/matches.parquet` | `910ed82ae1fbcddba5ba8dd2cbbab348cb691577bcefc36af4484f558fd3f885` |
| Organizations with Confirmed money (the "Confirmed" group, 487) | Controller file 2026-12-16 | `public-data/live/orgs/*.json`, orgs with `totalConfirmed > 0` | (the published files; count in left-behind.json) |

The plain CSV is not read directly for the main numbers: a few rows have line breaks inside a field and a plain reader splits them. The pipeline's parquet is the source of truth for the IRS columns.

The Controller's side (what is in the "$500 and up" file, how Confirmed is defined, how often it is right) is in `docs/SOURCES.md` and `docs/DATA-NOTES.md`.

## Methods references

- Wilson score interval: Wilson, E. B. (1927), "Probable inference, the law of succession, and statistical inference", *Journal of the American Statistical Association* 22, 209-212. Checked in `tests/analysis/` against scipy's Wilson interval.
- Rate ratio interval: Katz et al. (1978) log method (Biometrics 34, 469-474).
- Logistic regression by Newton steps (IRLS) with Wald intervals; checked against a closed-form 2x2 table and against scipy in `tests/analysis/`.
- Bootstrap percentile interval: Efron and Tibshirani, *An Introduction to the Bootstrap* (1993).
