# Owed research download: codebook

**What this is.** A list of California nonprofits whose own name (and place) appears on money the State Controller says it is holding, with every number traceable to a public file. Made by Vedhanth Mellamputi, a high-school student, for Global FinTech 2026. For learning and checking only. Not financial or legal advice. Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.

**Organizations only.** No private person is in any file here. Every file passed a people check (no email, no phone number, no name that looks like a private person, no trustee / estate / "for the benefit of" wording). See "Rules" below.

## Files

| File | One row per | Rows | What it holds |
|---|---|---:|---|
| `confirmed.csv` | State property that Owed marks **Confirmed** (unpaid) | 782 | Cash the State lists: **$3,977,248.02**. This is the headline. |
| `groups.csv` | organization (EIN) that has at least one Confirmed or Likely property | 529 | Per-group totals for Confirmed and Likely. |
| `likely.csv` | State property that Owed marks **Likely** (unpaid) | 53 | **Probably** theirs, not sure. $228,480.99. **Never added into the headline.** Column `tier` says `likely` on every row. |
| `CODEBOOK.md` | | | This file. |
| `VALIDATION.md` | | | Every accuracy check, with ranges, who labelled, recall estimate, sensitivity. |
| `REPRODUCE.md` | | | Input files with sizes and hashes, commands, run key, two-run check. |
| `CITATION.cff` | | | How to cite. |
| `SHA256SUMS.txt` | | | SHA-256 of every other file here. Check with `shasum -a 256 -c SHA256SUMS.txt`. |

Format: UTF-8 CSV, comma separated, one header row, a field is in double quotes only when it has a comma, quote or line break (a quote inside is doubled). Lines end in `\n`. Empty means "not given" (never zero). Rows are sorted by EIN, then by State property ID.

## Dates and sources

| What | Source | Date |
|---|---|---|
| State property file | California State Controller, Unclaimed Property, "$500 and up" ZIP: <https://claimit.ca.gov/upd-property-records/04_From_500_To_Beyond.zip> (page: <https://sco.ca.gov/upd_download_property_records.html>) | State file dated **2026-12-16** (server `Last-Modified: Wed, 16 Dec 2026 10:09:54 GMT`), downloaded Dec 17, 2026 |
| Nonprofit list | IRS Exempt Organizations Business Master File, California: <https://www.irs.gov/pub/irs-soi/eo_ca.csv> | IRS file dated **2026-12-07** (server `Last-Modified: Mon, 07 Dec 2026 05:12:07 GMT`) |
| County of an IRS group | HUD ZIP-to-county file <https://apps.hud.gov/pub/chums/ZIP.txt> (used only for the `county` column) | downloaded Dec 17, 2026 |
| Property type labels | State Controller NAUPA II code list: <https://www.sco.ca.gov/Files-UPD/upd_naupa_II_codes_dormancy_periods.pdf> | opened Dec 17, 2026 |

**Scope limit that matters.** The State's "$500 and up" file only lists properties of about $500 and over. Properties under $500 are not in this data. So this is **not** all unclaimed money held for California nonprofits; it is the part in the "$500 and up" file that Owed could match. It also leaves out any property whose owner name Owed cannot match to an IRS nonprofit (see `VALIDATION.md` for how many real matches are missed).

## Columns: `confirmed.csv` and `likely.csv` (same columns)

| Column | Type | Meaning | Comes from |
|---|---|---|---|
| `state_property_id` | text (10 digits) | The Controller's own ID for the property. Look it up on the State's site. Keep it as text. | State file `PROPERTY_ID` |
| `owner_name_in_state_file` | text | The owner name **exactly as the State file writes it** (spaces tidied). | State file `OWNER_NAME` |
| `ein` | text (9 digits, leading zeros kept) | IRS Employer Identification Number of the matched organization. | IRS file `EIN` |
| `irs_org_name` | text | The organization's IRS `NAME`. | IRS file |
| `irs_alt_name` | text | IRS `SORT_NAME` (an alternate name), if any. Empty if none. | IRS file |
| `org_city` | text | The organization's IRS mailing city. | IRS file |
| `org_zip` | text (5 digits) | The organization's IRS ZIP. | IRS file |
| `county` | text | "<Name> County" from the ZIP code; empty where the HUD file has no county for that ZIP. | HUD ZIP file |
| `org_kind` | text | Plain group by IRS code, set by code: `pta`, `school_support`, `food`, `health`, `youth`, `faith`, `other`. A rough label only (for example `health` also holds many clinics and groups the IRS codes under health). | IRS NTEE code and name words |
| `property_type_code` | text | State property type code, e.g. `MS08`, `AC01`. | State file `PROPERTY_TYPE` (part before the colon) |
| `property_type_label` | text | Official label from the NAUPA II list (the State file's own text for the two-digit codes the list does not have). | NAUPA II list |
| `holder_name` | text | The company or office that reported the property to the State (bank, insurer, payer). Names as the State writes them (spaces tidied). If a holder name looked like a private person it is replaced by `(holder name withheld)` (see Rules). | State file `HOLDER_NAME` |
| `cash_usd` | decimal, dollars and cents | Cash the State lists for the property. **Empty** for shares and deposit-box contents (no cash amount; they add $0). | State file `CASH_REPORTED` (exact decimal cents) |
| `claim_status` | text | `none` (no claim recorded), `pending` (a claim has been filed and is not paid yet). Rows the State shows as `paid` are **left out** of every file (none in this run). | State file `NUMBER_OF_PAID_CLAIMS`, `NUMBER_OF_PENDING_CLAIMS` |
| `tier` | text | `confirmed` or `likely`. | Owed matcher |
| `name_score` | number 0–100 | How close the State owner name is to the IRS name (100 = same after tidying). | Owed matcher |
| `address_score` | number 0–100 | How close the addresses are. | Owed matcher |
| `match_reasons` | text | The plain reasons, joined with `; `, e.g. `Exact name match with IRS NAME; Same ZIP; Same city`. | Owed matcher |

## Columns: `groups.csv`

`ein`, `irs_org_name`, `irs_alt_name`, `org_city`, `org_zip`, `county`, `org_kind` as above, then:

| Column | Meaning |
|---|---|
| `confirmed_properties` | Number of Confirmed (unpaid) properties for this group. |
| `confirmed_cash_usd` | Their cash added in whole cents. `0.00` when the group has Confirmed properties but none with a cash amount. |
| `likely_properties` | Same for Likely. |
| `likely_cash_usd` | Same for Likely. |

493 groups have a Confirmed property; 487 of them have Confirmed cash above $0 (the 487 in the headline: "$3,977,248.02 for 487 groups"). The other 36 groups here have only Likely properties.

## What the tiers mean

- **Confirmed.** All of these are true: the State owner name equals the IRS name after approved cleanup (score 100) or an approved alternate-name / short-form match ("ASSN" to "ASSOCIATION"); the city matches; the ZIP or street agrees exactly; no contradicting ZIP, street or chapter / local-number conflict; the organization is the unique top candidate with at least a 10-point lead over the next one; and the owner is an organization. On this run `name_score` and `address_score` are 100 on every Confirmed row. Full rules: `docs/MATCHING-SPEC.md` in the repo. **Confirmed is the headline.**
- **Likely.** Close but not certain (for example the names are close and the city agrees). A different, weaker rule. **Never added into any headline.**
- **Can't tell.** Everything else. Not in these files (577 properties for 341 groups in this run).

## Rules every file follows

1. Organizations only. The matcher only considers State rows whose owner looks like an organization; the publisher then runs a people check on every group name and held back 21 groups (24 Confirmed properties, $50,914.15; 3 Likely) that failed or could not be shown safely. Held-back rows are not in any file here, which is why the matcher's own total ($4,028,162.17) is bigger than the published headline ($3,977,248.02): $3,977,248.02 + $50,914.15 = $4,028,162.17.
2. The CSV files get the same people check again, on **every** row and every text field (not a sample): email 0, phone 0, trustee / estate / FBO wording 0, private-person-looking name 0. The check is `pipeline/audit/people.mjs`; the builder `scripts/download/build.ts` refuses to write the files otherwise.
3. Holder names are companies. 69 rows have `(holder name withheld)` because the holder name passed our "looks like a private person" test (most are real companies the test cannot tell from a person, such as "Nixon Peabody LLP"; we withheld rather than guess). Their cash still counts.
4. Paid-out claims are never counted (none are in the files).
5. Every dollar is added in whole cents by code. The test `tests/pipeline/download/download.test.ts` adds `confirmed.csv` and `likely.csv` and requires the totals to equal `public-data/live/index.json` to the cent.
6. No street address of the owner, no phone, no email, no person.

## Known limits (read before you use the data)

- The match is made by names and places only. It can be wrong. `VALIDATION.md` shows how often, with ranges, and says that the labels were made by AI reviewers, not by a person.
- Confirmed is cautious on purpose, so it **misses** many real matches (`VALIDATION.md` has the recall estimate).
- One property is large: a single Commissions (`MS02`) property is $1,528,861.15, 38.4% of the headline. Use property counts and the median group ($1,450.00) beside any dollar total.
- "Unpaid" means the State's own file shows no paid claim at the file date. Money may be claimed after that date. Always check the State's site.
- The State and IRS files change often. This is a snapshot: State 2026-12-16, IRS 2026-12-07.
