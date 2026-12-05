# SOURCES — Owed (BUILD 4 ALL)
Nothing goes in the UI, the video or the Devpost page unless it is listed here with a link.

## Data
- State Controller, [Download Unclaimed Property Records](https://sco.ca.gov/upd_download_property_records.html). Opened Nov 26, 2026.
  Exact page text: “On this page, you can download all of the unclaimed property records in the Controller’s public database in .CSV format.”
  It lists five CSV downloads: properties reported at $0–$9.99, $10–$99.99, $100–$499.99, $500 and up, and all properties. The page says files update every Thursday and “Some of the files are very large,” but gives no individual file sizes or exact byte/MB/GB sizes. No file was downloaded. It invites outreach to people and businesses, gives no data-column list or usage terms, and says the Controller’s team does not provide technical support.
- IRS, [Exempt Organizations Business Master File Extract (EO BMF)](https://www.irs.gov/charities-non-profits/exempt-organizations-business-master-file-extract-eo-bmf). Opened Nov 26, 2026.
  Exact page text: “The files are available in comma separated value (CSV) format.” The page says the extract is cumulative, uses the most recent information the IRS has, is divided by state and region (based on filing address/headquarters), and is sorted by EIN. One file is available for each state, DC, and Puerto Rico, plus an international file. Posting date shown: Nov 10, 2026; record count shown: 1,984,891. The page itself does not state an update cadence.
- IRS, [EO BMF information sheet (January 2026 PDF)](https://www.irs.gov/pub/foia/ig/tege/eo-info.pdf). Opened Nov 26, 2026; 27 pages.
  Exact page text: “All exempt organization records on this file will contain the following data fields.” The sheet says EO information is extracted monthly; it describes the file as cumulative and CSV. Field names and meanings for parsing:

  | Field | Meaning |
  |---|---|
  | `EIN` | Employer Identification Number |
  | `NAME` | Primary Name of Organization |
  | `ICO` | In Care of Name |
  | `STREET` | Street Address |
  | `CITY` | City |
  | `STATE` | State |
  | `ZIP` | Zip Code |
  | `GROUP` | Group Exemption Number |
  | `SUBSECTION` | Subsection Code |
  | `AFFILIATION` | Affiliation Code |
  | `CLASSIFICATION` | Classification Code(s) |
  | `RULING` | Ruling Date |
  | `DEDUCTIBILITY` | Deductibility Code |
  | `FOUNDATION` | Foundation Code |
  | `ACTIVITY` | Activity Codes |
  | `ORGANIZATION` | Organization Code |
  | `STATUS` | Exempt Organization Status Code |
  | `TAX_PERIOD` | Tax Period |
  | `ASSET_CD` | Asset Code |
  | `INCOME_CD` | Income Code |
  | `FILING_REQ_CD` | Filing Requirement Code |
  | `PF_FILING_REQ_CD` | PF Filing Requirement Code |
  | `ACCT_PD` | Accounting Period |
  | `ASSET_AMT` | Asset Amount |
  | `INCOME_AMT` | Income Amount (includes a negative sign if negative) |
  | `REVENUE_AMT` | Form 990 Revenue Amount (includes a negative sign if negative) |
  | `NTEE_CD` | National Taxonomy of Exempt Entities (NTEE) Code |
  | `SORT_NAME` | Sort Name (Secondary Name Line) |

  The sheet defines `ICO` as the person (officer, director, etc.) to whose attention correspondence should be directed. It describes `SORT_NAME` as another business name, trade name, chapter name, or local number for a subordinate organization. It includes definitions and code tables for several coded fields; retain the raw codes when parsing.
- Where people claim: the Controller’s [ClaimIt search](https://claimit.ca.gov/). Opened Nov 26, 2026, but the page exposed only an iframe shell in the available page reader, so its search fields/results could not be inspected or quoted.
- Controller, [Claim Filing Instructions](https://www.sco.ca.gov/upd_claim_property_filing_instruction.html). Opened Nov 26, 2026. Exact excerpt: “If the Business name is listed in our database or on our website” (13 words). This confirms business/nonprofit names can be listed for claiming; it does not document downloadable database columns.
- Controller, [Unclaimed Property Law and Regulations (February 2026 PDF)](https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf). Opened Nov 26, 2026. Exact excerpt: “property reported to, and received by, the Controller pursuant to this chapter in the name of a state agency” (16 words). It reproduces the current law allowing qualifying state/local agency property (including school districts and community college districts) to be transferred directly without a claim. It does not establish the scope or implementation date of the old “since 2020” statement.

**Organization owner fields in the Controller’s public records:** Unknown from the Controller pages opened. The download page does not document columns. ClaimIt could not be inspected beyond its iframe shell. The claim instructions show that business/nonprofit names may appear in the claiming system, but that does not establish whether the downloadable records expose an owner-type or organization-name field.

## Facts for the story (confirm the wording on the original page before any goes public)
- Patch, [CA Has $15B In Unclaimed Property: How To Get What You're Owed](https://patch.com/california/across-ca/ca-has-15-billion-unclaimed-property-could-some-it-be-yours). Opened Nov 26, 2026; posted Mar 18 and updated Mar 19, 2026. Exact excerpt from Controller Malia Cohen’s statement: “more than $15 billion in unclaimed property, representing over 84 million individual properties” (12 words). The Controller’s quoted full statement says the properties are waiting to be returned to nearly 39 million Californians. OUR numbers come from our own count of the file, with the file's date. Never present someone else's total as ours.
- CBS News California Investigates, [California is holding $15 billion in unclaimed property](https://www.cbsnews.com/news/california-unclaimed-property-state-owes-charities-money/). Opened Nov 26, 2026; story reports on the state’s unclaimed-property database. Exact sentence: “Many organizations had no idea the money was sitting in the state's unclaimed property system — and they're not alone.” The article’s analysis found at least $95,000 for California food banks, at least $1.3 million for children's hospitals, and more than $46,000 for Make-A-Wish. These are the outlet’s findings, not ours.
- New York, FingerLakes1, [New York finds $10.8 million in unclaimed funds that may belong to nonprofits](https://www.fingerlakes1.com/2026/11/23/new-york-finds-10-8-million-in-unclaimed-funds-that-may-belong-to-nonprofits/). Opened Nov 26, 2026; dated Nov 23, 2026. Exact sentence: “New York is sending letters to more than 4,000 charities and nonprofits that may have money waiting for them.” The article says state officials identified about $10.8 million, with amounts from $20 to $792,000.
- Government transfers: the previously listed [Controller government-claim instructions URL](https://www.sco.ca.gov/upd_claim_filinginstr_government.html) was opened Nov 26, 2026 and says: “The page you requested is not found.” Do not use it to support the 2020 claim. The current [Claim Filing Instructions](https://www.sco.ca.gov/upd_claim_property_filing_instruction.html) links to instructions for government agencies and says they also explain automatic transfers. The February 2026 [law and regulations PDF](https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf) confirms state/local agency property (including school districts and community college districts) may be transferred without a claim. The pages opened here do not substantiate the original “since 2020” timing. Owed’s decision to leave school districts out remains a product scope choice, not a verified claim about timing.

## Look-alike checks
- Devpost (logged-in browser, Nov 24–25): "unclaimed property", "unclaimed money schools nonprofits owed",
  "nonprofit unclaimed" → finders for people only: Unclaimed.ai, Kinnest Caregiver, Homing, Unclaimed@USC.
- Name check (Nov 25): no Devpost project called "Owed" in the first results.

## The event
- BUILD 4 ALL rules, dates, judging: https://build4all.devpost.com (live page, Nov 24, logged-in browser)
