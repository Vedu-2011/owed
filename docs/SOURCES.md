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

## Claiming (used by docs/CLAIM.md and /claim; added by claude-b, opened Dec 5, 2026)
- State Controller, [ClaimIt — How to claim, step 1: search](https://claimit.ca.gov/app/claim/how-to-search). Opened Dec 5, 2026 (live).
  Exact page text: “Type your name or business name in the first field and click SEARCH.” Add the city or ZIP to narrow results; click CLAIM next to each property.
- State Controller, [ClaimIt — How to claim, step 2: submit](https://claimit.ca.gov/app/claim/how-to-submit). Opened Dec 5, 2026 (live).
  Exact page text: “select claim type “Business” and enter the business' information.” The claimant's current mailing address is where the funds are mailed; e-signature, then SUBMIT creates a claim number.
- State Controller, [ClaimIt — How to claim, step 3: documents](https://claimit.ca.gov/app/claim/how-to-complete). Opened Dec 5, 2026 (live).
  Exact page text: “The items required will be listed on the claim form attachment.” Documents can be uploaded on ClaimIt or mailed.
- State Controller, [ClaimIt — How to claim, step 4: status](https://claimit.ca.gov/app/claim/how-to-track). Opened Dec 5, 2026 (live).
  Exact page text: “Enter your claim number at any time via our Status Page to receive the most recent status.”
- State Controller, [ClaimIt — FAQ: claiming property](https://claimit.ca.gov/app/faq-claim). Opened Dec 5, 2026 (live).
  Exact page text: “No, there is no time limit for filing a claim.” Also says: no blank paper claim form (claims go through the website); law allows up to 180 days after a complete claim; business claims generally within 180 days, simple owner cash claims 30–60 days; payment by mailed check, no direct deposit; a power of attorney cannot replace the claimant's signature except medical cases; report an address change right away.
- State Controller, [ClaimIt — Investigators](https://claimit.ca.gov/app/investigator). Opened Dec 5, 2026 (live).
  Exact page text: “Searching and claiming property through the State Controller’s Office’s website is always free”. Investigators may not charge more than 10% of the value returned.
- State Controller, [ClaimIt — FAQ: investigators](https://claimit.ca.gov/app/faq-investigators). Opened Dec 5, 2026 (live).
  Exact page text: “If the total value of the cash properties is $10,000 or more, the claimant’s signature must be notarized.” (Stated for claims filed by investigators; securities and safe deposit boxes always need a notary. Conflicts with the older business guide's $1,000 — see docs/CLAIM.md.)
- State Controller, [Claim Filing Instructions](https://www.sco.ca.gov/upd_claim_property_filing_instruction.html). Re-opened Dec 5, 2026 (live, in a browser).
  Exact page text: “If a paper claim is required, you will be given instructions on how to complete that process.” Its search link now goes to ClaimIt.
- State Controller, [Filing Instructions For A Business](https://www.sco.ca.gov/upd_claim_filinginstr_business.html). Live page blocked by a bot check on Dec 5, 2026; read the [Internet Archive copy of May 12, 2026](https://web.archive.org/web/20260512055758/https://www.sco.ca.gov/upd_claim_filinginstr_business.html).
  Exact page text: “companies can have the same name”. The Tax ID / FEIN is the State's main way to identify an owner, but holders sometimes did not send it.
- State Controller, [Business Claim Filing Instructions PDF (REV 1/11/2018)](https://www.sco.ca.gov/Files-UPD/guide_claim_business.pdf). On Dec 5, 2026 the live link returned the State's “page not found” page; read the [Internet Archive copy of Dec 3, 2025](https://web.archive.org/web/20251203060624/https://www.sco.ca.gov/Files-UPD/guide_claim_business.pdf). 5 pages; may be out of date.
  Exact page text: “signed by an individual with signatory authority for the business”. Lists ID, proof of officer status or delegated authority, proof of FEIN (not tax returns, W-9 or SS-4), proof of current and reported address, merger and suspension papers.
- The February 2026 [law and regulations PDF](https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf) listed above was re-opened Dec 5, 2026 for Code of Civil Procedure §1540: (a) only an owner may file, on the Controller's form, verified; (b) decision within 180 days; (c) no interest; (d) a chartering nonprofit may be the owner of a dissolved group's property when its charter or bylaws say so.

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

## Added for Global FinTech 2026 (gf4, Dec 17, 2026). Quotes are 15 words or fewer. Read by gf1's research or its helper unless noted.
- Global FinTech Innovation Challenge 2026, [overview](https://global-fintech-2026.devpost.com/) and [rules](https://global-fintech-2026.devpost.com/rules). Opened Dec 17, 2026 (normal browser tab; a plain fetch gets a 403). Quote: “Technical complexity alone does not determine project quality.” Also: “AI-assisted development is permitted. Participants must disclose significant AI assistance”.
- Global FinTech, [dates](https://global-fintech-2026.devpost.com/details/dates). Opened Dec 17, 2026. Quote: “Winners Announced December 30 at 12:00PM PST”.
- State Controller, [Unclaimed Property Law and Regulations PDF, Feb 2026](https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf), CCP §1582. Opened Dec 17, 2026. Quote: “not in excess of 10 percent of the recovered property”. Also: “requires the owner to pay a fee or compensation prior to approval of the claim”. (leginfo.legislature.ca.gov blocks robots, so it was not used.)
- State Controller, [Unclaimed Property brochure](https://www.sco.ca.gov/Files-EO/ucp_brochure.pdf). Opened Dec 17, 2026. Quote: “you may directly claim your property free of charge.”
- State Controller, [Investigator Handbook](https://www.sco.ca.gov/Files-UPD/guide_investigator_handbook.pdf). Opened Dec 17, 2026. Quote: “Investigators may not represent themselves as employees or representatives of the SCO.” The 10% cap does not apply to county probated estates.
- State Controller, [NAUPA II codes and dormancy periods PDF](https://www.sco.ca.gov/Files-UPD/upd_naupa_II_codes_dormancy_periods.pdf). Opened Dec 17, 2026. Quote: “the National Association of Unclaimed Property Administrators (NAUPA) standard codes used by California.”
- FTC, [How to handle unexpected calls about unclaimed funds](https://consumer.ftc.gov/consumer-alerts/2026/03/how-handle-unexpected-calls-about-unclaimed-funds), Mar 30, 2026. Opened Dec 17, 2026 (fetch tool). Quote: “an upfront "processing" fee to release the funds, that's a scam.”
- Nonprofit Finance Fund, [2025 survey executive summary](https://nff.org/wp-content/uploads/NFF-2025-Survey-Executive-Summary-1.pdf). Opened Dec 17, 2026. Quote: “Over half (52%) of respondents reported having 3 months or less of cash on hand”.
- NAUPA, [FY2025 report](https://unclaimed.org/wp-content/uploads/NAUPA-FY-25-Report.pdf). Opened Dec 17, 2026. Quote: “4,252,648,747 (July 1, 2024 - June 30, 2025)” (states returned, FY2025).
- Candid, [very small nonprofits](https://candid.org/blogs/data-insights-very-small-nonprofits-make-up-majority-us-nonprofits/). Opened Dec 17, 2026 (fetch tool). Quote: “nearly 60% of U.S. nonprofits are very small.”
- Look-alike, [zaydmulani09/ca-unclaimed-nonprofits](https://github.com/zaydmulani09/ca-unclaimed-nonprofits), created Nov 16, 2026, checked with `gh api` Dec 17, 2026. Data and write-up only, no app. Never claim Owed is first. README read again Dec 23, 2026: “Name matches and ZIP or city matches”, 5,055 groups, $14,223,357, State file dated 2026-11-04, properties of $100 or more. In its own random sample of 150 matches, 48% agree with the IRS street address or PO box.
- New York Attorney General and Comptroller, [press release](https://ag.ny.gov/press-release/2026/attorney-general-james-and-comptroller-dinapoli-encourage-charities-and), Nov 23, 2026. Opened Dec 23, 2026. Quote: “identified more than 4,000 charities and nonprofit organizations that may be entitled to approximately $10.8 million in unclaimed funds.”
- NOT VERIFIED (do not use until opened in a browser): the Controller's fraud-alert page and press releases (403); the National Council of Nonprofits "92% under $1M" and Urban Institute "57%" figures; Oklahoma's finder-fee rule; Texas §74.507.
- State Controller, [Unclaimed Property Law and Regulations PDF, Feb 2026](https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf), CCP §1582, what a finder must disclose. Opened Dec 23, 2026. Quote: “includes a disclosure of the nature and value of the property, that the Controller is in possession of the property, and the address where the owner can directly claim the property from the Controller”.
- Same PDF, CCP §1531(b), the State's own notice. Opened Dec 23, 2026. Quote: “the Controller shall mail a notice to each person having an address listed in the report who appears to be entitled to property of the value of fifty dollars ($50) or more”. So never write "nobody tells them". The [Controller's brochure](https://www.sco.ca.gov/Files-EO/ucp_brochure.pdf) says the notice goes to the “owner’s last known address” or an updated one, and lists “uncashed checks” and accounts with “no activity” for three years.
- Same PDF, CCP §1582(a)(1)(A), p. 43, deals made too early. Opened Dec 23, 2026. Quote: “between the date a report is filed under subdivision (d) of Section 1530 and the date the property is paid or delivered under Section 1532”. Such an agreement “is invalid”, whatever the fee.
- IRS, [Exempt Organizations Business Master File page](https://www.irs.gov/charities-non-profits/exempt-organizations-business-master-file-extract-eo-bmf). Opened Dec 23, 2026. It gives 12/08/2026 as the posting date, so write "posted Dec 8, 2026". The data files keep Dec 7, 2026 as the list's date.
