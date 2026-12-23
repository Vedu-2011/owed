# Can Owed work in other states? A scan of all 50 states and DC

Checked Dec 23, 2026. Research only: no app code changed, nothing deployed, $0 spent.

**Short answer.** I found a free, no-login statewide file with owners' names, addresses and amounts in three states: **California** and **Oklahoma**, which Owed already covers, and **Wisconsin**, which it doesn't. Most other states only have a search box, or make you ask, register or pay.

| Answer | How many | Which |
|---|---|---|
| Free download | 3 | CA, OK, WI |
| Free, but only part of it | 2 | MO (new owners each year, listed by county), MT (safe deposit boxes only) |
| By request, registration or fee | 22 | AK, AR, CO, FL, GA, IA, ME, MD, MA, MI, NV, NJ, NY, ND, OH, OR, PA, RI, TX, WA, WV, WY |
| No bulk file found | 20 | AL, AZ, CT, DE, DC, HI, ID, IL, KS, LA, MN, MS, NE, NM, NC, SC, SD, TN, UT, VA |
| Site blocked my check | 4 | IN, KY, NH, VT |

"No bulk file found" means I didn't find one, not that none exists. AL, AZ, IL, KS and UT do say no outright. The "by request" group is mixed: FL, MI, PA and WA are weak leads, where I never saw an actual list being offered. RI's law requires a written copy of names and addresses on request, maybe of new names only.

## A line for "what's next" (the planner decides)

> I looked for owner lists in all 50 states and DC; four states' sites blocked my check. Besides California and Oklahoma, Wisconsin is the only one where I found a free statewide file with names, addresses and amounts. I ran part of it through Owed's matching code as a test. Nobody has checked the matches yet, and the file stops at property reported in 2023, so Wisconsin isn't on the site.

Don't say "works in any state", "50 states" as coverage, or give a Wisconsin dollar total.

## Top 3 to add next

| | Wisconsin | New York | North Dakota |
|---|---|---|---|
| How to get it | Direct download | Free short form, then an emailed link | Email the state; a charge may apply |
| Format | Excel, 66 MB | Zipped delimited text | Excel |
| Owner name + street address | Yes, seen in the file | Name and last known address, says the state | Name and last known address, says the state |
| Dollar amounts | Yes | No | No |
| How fresh | Extract dated Dec 10, 2025; report years through 2023 | Quarterly | Made when you ask |
| Sampled? | **Yes** | No | No |
| Work to add | Small to medium | Medium | Medium |

**Why only one was sampled.** New York's form needs a person's name, company and email. North Dakota needs an email from a person. I didn't send anyone's details, so what those files hold is the state's description, not something I saw.

### 1. Wisconsin: probed

File: <https://www.revenue.wi.gov/Documents/HeirFinderCD.xlsx>

I read about 21 MB of the 66 MB file: three of its twelve data sheets, 151,447 of about 736,429 owner rows. The whole file covers report years 1970 to 2023 only. The sample covers report years 1970 to 2004 and 2023, so it is **not a random sample**.

A small script first put the columns into California's layout (joined the name parts, blanked odd ZIPs), and a placeholder stood in for the county file. Owed's own code then ran with no changes.

| What I checked | Result |
|---|---|
| Street address filled in | 141,354 of 151,447 rows (93%) |
| Five-digit ZIP | 111,934 of 151,447 rows (74%); 59% on the oldest sheet, 97% on the 2023 sheet |
| Amounts | Every one reads as a number; 799 are $0 |
| Repeated Property IDs | 151,447 rows are 142,842 properties; repeats look like co-owners, each row showing the same amount |
| Owed's loader | Pass: 6,181 organization rows, 0 missing IDs, 0 unreadable amounts |
| Owed's matcher, against 39,403 Wisconsin nonprofits from the IRS | Pass: 12 rows Confirmed (11 groups), 2 Likely, 4,328 Can't tell |

So the name and address fields do feed the matcher. **Nobody has checked those 12 matches.** They show the pipeline runs, not that it is right in Wisconsin, and they can't be scaled up to a state total. About 0.2% of organization rows were Confirmed. For a rough idea only, Oklahoma's matcher confirmed about 0.4% (339 of 94,160 organization properties, before the people check).

Work to add it:
- An input adapter like Oklahoma's (`pipeline/load/oklahoma.ts`, 140 lines), plus reading Excel sheets and joining the split name columns. Organization names sit in `LastName`.
- Claim state must be "unknown", as in Oklahoma, because the file has no claim column.
- The real HUD county file, since the test filled in no counties.
- Count each Property ID's amount once. Adding up rows would overcount.
- A new hand check of matches, a people check on every published row, and a `/wi` page.

Watch out for:
- The server date says Dec 2026, but the data is from Dec 2025 and has no 2024 or 2025 report years. Some of this money has probably been claimed since. Ask the state for a newer file first.
- The file is offered for locators, and the site footer says "All Rights Reserved". I saw no reuse limit on the two pages I read, but ask before publishing.

### 2. New York: not probed

Form: <https://www.osc.ny.gov/unclaimed-funds/resources/owner-name-file-request-form>

The state says the file has the owner's name, last known address, the kind of property, and who reported it and when. It leaves out amounts, accounts under $20 and pre-1985 book records. The adapter should be simple, but Owed's pages, sorting and totals are built around dollars, so it needs a "money is here, amount not published" version of them. The file is probably large; the size isn't stated.

### 3. North Dakota: not probed

Page: <https://unclaimedproperty.nd.gov/app/finder-info>

The state's rule says "An electronic list of owners must be provided upon request." It gives name, last known address, holder, last activity date and property type, with no amounts. It needs the same no-dollars pages as New York, so do New York first. Ask about the charge before ordering.

**Next in line:** Maryland ($4.00 and a letter, columns not stated), Alaska (free list of $100 and up by email, columns not stated), Iowa (rule says anyone may ask, up to $20), Texas (dataset by email request; columns, price and date not stated). Georgia has a full weekly file, but only for registered, background-checked representatives. Oregon sells a list, but its rule (seen in a search excerpt) bars publishing details that aren't on the state's site, which rules it out for Owed.

## All 51

"-" means the state doesn't say, or there is no file to describe.

| State | Answer | Format and size | Updated | Claim status shown? | Official page |
|---|---|---|---|---|---|
| Alabama | No bulk file found | - | - | - | <https://admincode.legislature.state.al.us/api/chapter/892-2-1> |
| Alaska | By request or fee | - | Periodically (no schedule stated) | - | <https://unclaimedproperty.alaska.gov/> |
| Arizona | No bulk file found | - | - | - | <https://azdor.gov/unclaimed-property/owners-file-claim/heir-finder-information> |
| Arkansas | By request or fee | Zipped PDF | Annual | - | <https://app.ar.tylertech.com/rosterdl/index.php?agency=auditor_unclprop> |
| California | **Free download** | CSV in ZIP; 3,360,368,628 bytes for everything, 169,320,600 for $500 and up | Weekly (page: "The files will be updated every Thursday.") | yes | <https://www.sco.ca.gov/upd_download_property_records.html> |
| Colorado | By request or fee | Excel on compact disk | Annual (January) | - | <https://unclaimedproperty.colorado.gov/app/finder-info> |
| Connecticut | No bulk file found | - | - | - | <https://ctbiglist.gov/app/finder-info> |
| Delaware | No bulk file found | - | - | - | <https://delcode.delaware.gov/title12/c011/sc02/index.shtml> |
| District of Columbia | No bulk file found | - | - | - | <https://cfo.dc.gov/page/unclaimed-property-frequently-asked-questions> |
| Florida | By request or fee | - | - | - | <https://www.flsenate.gov/Laws/Statutes/2026/717.1400> |
| Georgia | By request or fee | Delimited text; Over 1 GB | Weekly | - | <https://dor.georgia.gov/claimant-designated-representative-faqs> |
| Hawaii | No bulk file found | - | - | - | <https://budget.hawaii.gov/finance/unclaimedproperty/annual-notice/> |
| Idaho | No bulk file found | - | - | - | <https://legislature.idaho.gov/statutesrules/idstat/title14/t14ch5/sect14-5-403/> |
| Illinois | No bulk file found | - | - | - | <https://illinoistreasurer.gov/home/individuals/unclaimed-property/faq-unclaimed-property-finder-application/> |
| Indiana | Site blocked my check; no bulk file found | - | - | - | <https://www.indianaunclaimed.gov/app/faq-general> |
| Iowa | By request or fee | not stated (rule: "a format to be determined by the treasurer") | reproduced at least annually (per rule) | - | <https://www.legis.iowa.gov/docs/iac/chapter/01-21-2026.781.9.pdf> |
| Kansas | No bulk file found | - | - | - | <https://missingmoney.ks.gov/app/faq-claim> |
| Kentucky | Site blocked my check; no bulk file found | - | - | - | <https://treasury.ky.gov/unclaimedproperty/Pages/Unclaimed-Property-FAQs.aspx> |
| Louisiana | No bulk file found | - | - | - | <https://unclaimedproperty.la.gov/app/faq-general> |
| Maine | By request or fee | PDF | twice a year: "The list is updated by the 15th of each January and July." | - | <https://www.maineunclaimedproperty.gov/app/ucp-law> |
| Maryland | By request or fee | not stated (sent to an email address as a download) | - | - | <https://www.claimitmd.gov/app/faq-general> |
| Massachusetts | By request or fee | not stated (rule: "a format to be determined by the Treasurer") | by report year, not earlier than 24 months after receipt | - | <https://www.mass.gov/doc/960-cmr-4-procedures-for-the-administration-of-abandoned-property/download> |
| Michigan | By request or fee | "an electronic searchable format" (per statute) | - | - | <https://www.legislature.mi.gov/documents/mcl/pdf/mcl-act-29-of-1995.pdf> |
| Minnesota | No bulk file found | - | for counties: every six months on written request; for legislators: yearly | - | <https://www.revisor.mn.gov/statutes/cite/345/full> |
| Mississippi | No bulk file found | - | - | no status shown for a file; the search database removes names once a claim is filed | <https://treasury.ms.gov/for-citizens/unclaimed-property/> |
| Missouri | Free, partial only | web page lists by county (inferred from search results; no download file seen) | yearly | - | <https://treasurer.mo.gov/UCP/Unclaimed-Property-Account-Owner-Lists-by-County.aspx> |
| Montana | Free, partial only | XLSX; 72,908 bytes (HEAD) | - | - | <https://revenue.mt.gov/unclaimed-property/claims> |
| Nebraska | No bulk file found | - | - | - | <https://nebraskalostcash.nebraska.gov/> |
| Nevada | By request or fee | PDF on CD-R, by mail | twice a year (January and July) | - | <https://www.nevadatreasurer.gov/uploadedFiles/treasurernvgov/content/Unclaimed_Property/UPInvestigatorPolicies.pdf> |
| New Hampshire | Site blocked my check; no bulk file found | - | - | - | <https://www.treasury.nh.gov/residents/unclaimed-property> |
| New Jersey | By request or fee | - | - | not stated (only name and address may be released) | <https://www.nj.gov/treasury/unclaimed-property/PublicFAQs.shtml> |
| New Mexico | No bulk file found | - | - | - | <https://www.tax.newmexico.gov/individuals/what-is-unclaimed-property/search-unclaimed-property/> |
| New York | By request or fee | zipped delimited .txt, by secure FTP link sent by email | quarterly | - | <https://www.osc.ny.gov/unclaimed-funds/resources/owner-name-file-request-form> |
| North Carolina | No bulk file found | - | lists go to court clerks once a year (by August 31) | - | <https://www.nccash.gov/property-finder-information> |
| North Dakota | By request or fee | Excel | made on request: "as of the date the list is requested" | - | <https://unclaimedproperty.nd.gov/app/finder-info> |
| Ohio | By request or fee | compressed file (page recommends WinRAR or 7-zip, per search excerpt) | monthly, first day of the month (per search excerpt) | - | <https://com.ohio.gov/divisions-and-programs/unclaimed-funds/finder/registered-finder/registered-finder> |
| Oklahoma | **Free download** | CSV (two files); Regular 472,620,888 bytes; Insurance 103,037,905 bytes (HEAD) | annually | no column for it | <https://yourmoney.ok.gov/app/Oklahoma-Unclaimed-Property-Data-Portal> |
| Oregon | By request or fee | - | - | - | <https://unclaimed.oregon.gov/app/licensed-finders> |
| Pennsylvania | By request or fee | - | - | - | <https://www.patreasury.gov/pdf/unclaimed-property/UnclaimedProperty-Law.pdf> |
| Rhode Island | By request or fee | printed publication, written copy by phone request; also on a website (per the law) | advertised twice a year (per the law) | - | <https://webserver.rilegislature.gov/Statutes/TITLE33/33-21.1/33-21.1-18.htm> |
| South Carolina | No bulk file found | - | - | - | <https://treasurer.sc.gov/what-we-do/for-citizens/unclaimed-property-program/> |
| South Dakota | No bulk file found | - | - | - | <https://cash.sd.gov/> |
| Tennessee | No bulk file found | - | - | - | <https://treasury.tn.gov/Unclaimed-Property/About-Unclaimed-Property/Third-Party-Locators> |
| Texas | By request or fee | - | - | - | <https://data.texas.gov/api/views/3un9-h9it.json> |
| Utah | No bulk file found | - | - | - | <https://mycash.utah.gov/docs/grama-response-mycash.pdf> |
| Vermont | Site blocked my check; no bulk file found | - | - | - | <https://legislature.vermont.gov/statutes/fullchapter/27/018> |
| Virginia | No bulk file found | - | - | - | <https://www.vamoneysearch.gov/app/faq-claim> |
| Washington | By request or fee | - | - | - | <https://ucp.dor.wa.gov/app/asset-locator> |
| West Virginia | By request or fee | - | quarterly | - | <https://wvtreasury.gov/Transparency/FOIA-Request> |
| Wisconsin | **Free download** | XLSX; 66,193,276 bytes; about 736,429 owner rows (fewer properties), report years 1970 to 2023 | not stated (the only copy seen is from Dec 2025) | no column for it | <https://www.revenue.wi.gov/Pages/UnclaimedProperty/home.aspx> |
| Wyoming | By request or fee | Searchable database accessible through Excel, sent on an encrypted DVD | January and July each year | - | <https://statetreasurer.wyo.gov/asset-finders/> |

## How I checked, and what I'm less sure of

- I used each state's own site, its laws, or the vendor site it links to. I didn't get around any block or CAPTCHA, submit a form, send an email or pay.
- Many state sites are JavaScript apps. I read their text from the site's own public script, not from a rendered page.
- **Nevada and Ohio** details come from search excerpts of official pages I couldn't open. So do Oregon's fee and publishing rule, and parts of a few other rows, as their notes say.
- **California's** download page blocks scripts, so I didn't re-read it today. The five ZIP links answered.
- **Indiana, Kentucky, New Hampshire and Vermont** blocked my check. Searches limited to their official sites found no bulk file either, but someone should look in a normal browser. Rhode Island's Treasury page (treasury.ri.gov) blocked me too, and a names-and-addresses PDF was posted there in 2015, so check that one as well.
- The Wisconsin samples and the notes behind this table are on the Mac mini, outside git: `~/Hackathons/_data/owed/states-probe/`. They contain real owners' names, so don't commit them.

## Details by state

**Alabama** (no bulk file found)
- Terms: General open-records requests are for Alabama residents, up to $20.00 per hour with a $20.00 minimum; the rule excludes the unclaimed property database.
- On the page: "Information on the Treasurer's Office unclaimed property database is not available for public purchase or preview."
- Notes: Explicit no in Rule 892-2-1-.06(3), effective Feb 3, 2015. The copy read is a 2015 code supplement; later amendments were not confirmed. Search on the state site only.
- Pages: <https://admincode.legislature.state.al.us/api/chapter/892-2-1> , <https://treasury.alabama.gov/open-records-request/>

**Alaska** (by request or fee)
- Fields: Full field list not stated; the page mentions a PSN (property number) and a dollar amount listed for each owner
- Terms: Free. Request must give name, business name, address, phone and an acknowledgement of the Act's provisions on fee finder contracts and fees.
- On the page: "Periodically, the State of Alaska compiles a list of unclaimed property with a value of $100 or more. The list is available at no charge and may be requested by sending an email to ucproperty@alaska.gov"
- Notes: Page text was read from the site's own public script bundle (the site is a JavaScript app and no browser was used), not from a rendered page. The text sits under 'LIST FOR FEE FINDERS'; its exact page URL was not confirmed, so the site home is cited. No request was sent, so format and whether non-finders get it are unknown.
- Pages: <https://unclaimedproperty.alaska.gov/>

**Arizona** (no bulk file found)
- Terms: Page says A.R.S. 44-315 requires confidentiality of owner listings except as stated on the page.
- On the page: "At this time no other list (hard copy or electronic) is published or available."
- Notes: Explicit no. The state points people to the name search on missingmoney.com.
- Pages: <https://azdor.gov/unclaimed-property/owners-file-claim/heir-finder-information> , <https://azdor.gov/unclaimed-property/owners-file-claim/heir-finder>

**Arkansas** (by request or fee)
- File: <https://app.ar.tylertech.com/rosterdl/index.php?agency=auditor_unclprop>
- Last updated: 4/30/2026
- Fields: Property owner name, address, city, state, zip code, holder's name, property type code description, report received date, remaining cash, remaining securities cash, remaining tangible proceeds, property ID
- Terms: $250 fee; download link expires after 48 hours; the purchaser is responsible for any manipulation of the data.
- On the page: "The cost to purchase the Finder File is $250."
- Notes: Paid file, not purchased. The order page is on the state's vendor domain (tylertech.com), linked from the Auditor's site. Not the full database: only properties more than 24 months old and over $25. It is a PDF, not a data file.
- Pages: <https://app.ar.tylertech.com/rosterdl/index.php?agency=auditor_unclprop> , <https://auditor.ar.gov/search-for-property/> , <https://portal.arkansas.gov/service/unclaimed-properties-finder-file/>

**California** (free download)
- File: <https://claimit.ca.gov/upd-property-records/00_All_Records.zip>
- Last updated: Wed, 23 Dec 2026 (HTTP Last-Modified, all five files)
- Fields: PROPERTY_ID, PROPERTY_TYPE, CASH_REPORTED, SHARES_REPORTED, NAME_OF_SECURITIES_REPORTED, NO_OF_OWNERS, OWNER_NAME, OWNER_STREET_1-3, OWNER_CITY, OWNER_STATE, OWNER_ZIP, OWNER_COUNTRY_CODE, CURRENT_CASH_BALANCE, NUMBER_OF_PENDING_CLAIMS, NUMBER_OF_PAID_CLAIMS, HOLDER_NAME, HOLDER_STREET_1-3, HOLDER_CITY, HOLDER_STATE, HOLDER_ZIP, CUSIP
- Terms: No usage terms recorded when the project read the page on Nov 26, 2026; not re-read today.
- On the page: "download all of the unclaimed property records in the Controller's public database in .CSV format"
- Notes: Already live in Owed. opened is false because the download page returned a 403 bot wall to curl on Dec 23, 2026 and was not retried. The quote and weekly cadence come from official-domain search results that day; the project's docs/SOURCES.md records the page being opened on Nov 26, 2026. HEAD requests to all five ZIPs worked on Dec 23. The page says Thursday, but the files' Last-Modified is a Wednesday (10:12 GMT). Fields and claim counts come from the project's docs/DATA-NOTES.md header of the $500-and-up file (Dec 5 download); other bands not checked.
- Pages: <https://www.sco.ca.gov/upd_download_property_records.html> , <https://claimit.ca.gov/upd-property-records/00_All_Records.zip> , <https://claimit.ca.gov/upd-property-records/04_From_500_To_Beyond.zip>

**Colorado** (by request or fee)
- Last updated: Page last updated 6/13/2025; list date not stated
- Fields: Owner's name, last known city/state, institution that remitted the funds, property type, year reported, range of amount (all shown as "Over $250"); plus an Estates of Deceased Owners list
- Terms: $305.00 by cashier's check or money order.
- On the page: "The State of Colorado has one list available that includes the items below, and is $305.00, which includes shipping."
- Notes: Page text was read from the site's own public script bundle (the site is a JavaScript app and no browser was used), not from a rendered page. Not the full database: amounts under $500 are removed and only properties older than 24 months are listed. No street address and no exact amounts. The Excel format was seen in a search result for the same page. treasury.colorado.gov returned 403 and was not read.
- Pages: <https://unclaimedproperty.colorado.gov/app/finder-info>

**Connecticut** (no bulk file found)
- Terms: Owner personal information is exempt from the Freedom of Information Act from July 1, 2026.
- On the page: "Personal information of owners contained in the records of the Treasurer, including those derived from holder reports and records not published on the searchable list required under this section, shall be exempt from disclosure under the Freedom of Information Act"
- Notes: Page text was read from the site's own public script bundle (the site is a JavaScript app and no browser was used), not from a rendered page. The finder page offers no list. The quote is from Public Act 26-94, section 5, effective July 1, 2026: it closes the public-records route for owner data beyond the searchable list.
- Pages: <https://ctbiglist.gov/app/finder-info> , <https://portal.ct.gov/ott/unclaimed-property/find-your-name> , <https://www.cga.ct.gov/2026/act/pa/pdf/2026PA-00094-R00SB-00488-PA.pdf>

**Delaware** (no bulk file found)
- Terms: Exact amounts are confidential under the same law.
- On the page: "the State Escheator shall maintain a public record of all names and last-known address identifiers of the person or persons appearing to be entitled to property"
- Notes: The law requires a public record of names, but no downloadable list or way to order one was found; the quote shows the law, not a file. An older state FAQ seen only as a search snippet mentions a static list from the most recent publication; that page is now 404.
- Pages: <https://delcode.delaware.gov/title12/c011/sc02/index.shtml> , <https://unclaimedproperty.delaware.gov/>

**District of Columbia** (no bulk file found)
- On the page: "A growing interest in unclaimed property has created an industry of 'property finders' who charge for their services. However, the District provides this service free of charge."
- Notes: No bulk owner file found; the quote only shows how the FAQ treats finders. The finder page (unclaimedproperty.dc.gov/app/finder-info) was seen only as a search snippet. A tangible-assets inventory list exists on cfo.dc.gov (seen in search, not opened).
- Pages: <https://cfo.dc.gov/page/unclaimed-property-frequently-asked-questions>

**Florida** (by request or fee)
- Terms: Registration limited to Florida-licensed private investigators, CPAs and attorneys, with a yearly minimum of paid claims to stay registered. Social Security numbers and property identifiers are confidential.
- On the page: "obtain information regarding abandoned property dollar amounts and numbers of reported shares of stock held by the department"
- Notes: Weak on-request: no page describes a bulk file. Registered locators get dollar amounts through a login, and the portal says "data information access was intentionally designed to be a manual process". Only the login page was viewed. Section 717.117 also lets any person request report information that is not confidential.
- Pages: <https://www.flsenate.gov/Laws/Statutes/2026/717.1400> , <https://www.flsenate.gov/Laws/Statutes/2026/717.117> , <https://portal.claimyourcashfl.gov/ControlServlet?ActionForm=GotoLocatorLogin>

**Georgia** (by request or fee)
- Fields: Property ID, name and last known address of all apparent owners, owner relationship(s), dollar amounts available to be claimed, date of last activity, year reported, holder's name, property type description, number/name/CUSIP of unliquidated securities
- Terms: Registration with background checks and a $1,200 registration fee.
- On the page: "The downloadable database file (in delimited text format) is over 1GB in size and may take a significant amount of time to download. Currently, the database file is updated once a week."
- Notes: A real full data file, but only for registered claimant designated representatives; access is emailed after approval. The general FAQ also says finders have to purchase the list but gives no price there.
- Pages: <https://dor.georgia.gov/claimant-designated-representative-faqs> , <https://dor.georgia.gov/claimant-designated-representative> , <https://dor.georgia.gov/media/31231/download> , <https://dor.georgia.gov/unclaimed-property-faq>

**Hawaii** (no bulk file found)
- On the page: "the names of persons appearing to be owners of abandoned property are available at the State of Hawaiʻi, Department of Budget & Finance, Unclaimed Property Program website search."
- Notes: The 2026 annual notice is one page pointing to the search and lists no names. The search app itself (unclaimedproperty.ehawaii.gov) kept redirecting curl and was not read.
- Pages: <https://budget.hawaii.gov/finance/unclaimedproperty/annual-notice/> , <https://budget.hawaii.gov/finance/unclaimedproperty/owner-information/faq/>

**Idaho** (no bulk file found)
- Terms: Section 14-5-1402 makes the administrator's records confidential except as the chapter provides.
- On the page: "The record shall be available for public review on the state treasurer's website."
- Notes: The law calls for a searchable website record of names and last known addresses. No bulk file or list for order was found.
- Pages: <https://legislature.idaho.gov/statutesrules/idstat/title14/t14ch5/sect14-5-403/> , <https://legislature.idaho.gov/statutesrules/idstat/Title14/T14CH5/SECT14-5-503/> , <https://legislature.idaho.gov/wp-content/uploads/statutesrules/idstat/Title14/T14CH5.pdf>

**Illinois** (no bulk file found)
- Terms: Public-records requests refused: "requests for database records or property lists will be denied." (finder FAQ, citing Article 14 of the Revised Uniform Unclaimed Property Act)
- On the page: "The Treasurer does not provide bulk data files, database exports, or API access to unclaimed property records."
- Notes: Explicit official no, also for licensed finders. Search box only.
- Pages: <https://illinoistreasurer.gov/home/individuals/unclaimed-property/faq-unclaimed-property-finder-application/> , <https://illinoistreasurer.gov/FOIA/>

**Indiana** (site blocked my check; no bulk file found)
- Notes: indianaunclaimed.gov returned HTTP 403 to plain curl on the FAQ, claim FAQ and forms pages; not retried. The statute and administrative-code URLs returned only a JavaScript shell, so their text was seen only in search results. Three official-domain searches surfaced a name search (indianaunclaimed.gov) and no bulk file, but no page saying yes or no.
- Pages: <https://www.indianaunclaimed.gov/app/faq-general> , <https://iga.in.gov/ic/2026/Title_32/Article_34/Chapter_1.5.pdf> , <https://faqs.in.gov/hc/en-us/articles/115005230368-How-do-I-search-for-unclaimed-property>

**Iowa** (by request or fee)
- Fields: not stated for the copy; Iowa Code 556.24A makes owner name and last known address public record
- Terms: "The treasurer may assess a fee of $20 per copy." Iowa Code 556.24A: other identifying information is "a confidential record" released only in the treasurer's discretion.
- On the page: "Certain publicly releasable information about owners shall be reproduced at least annually in a format to be determined by the treasurer and shall be provided to anyone requesting the information."
- Notes: Iowa Administrative Code rule 781-9.23(4), chapter version dated 01-21-2026. Open to anyone, not only locators. The rule does not say which fields, or that the copy covers every owner. The Treasurer's own website text does not mention this list, so ask to confirm it is still offered. PDF text extracted with line breaks removed in the quote.
- Pages: <https://www.legis.iowa.gov/docs/iac/chapter/01-21-2026.781.9.pdf> , <https://www.legis.iowa.gov/docs/ico/chapter/556.pdf> , <https://www.greatiowatreasurehunt.gov/app/faq-general>

**Kansas** (no bulk file found)
- On the page: "For privacy and security reasons, we do not provide or sell our database of unclaimed property owners."
- Notes: Explicit official no, under the FAQ question "Can I obtain a list of Unclaimed Property owners?". Page is a JavaScript app; I read its text from the site's own public page script (plain curl), not in a rendered browser.
- Pages: <https://missingmoney.ks.gov/app/faq-claim>

**Kentucky** (site blocked my check; no bulk file found)
- Terms: 2018 Ky. Acts ch. 163, sec. 78: "Records of the administrator and the administrator's agent related to the administration of this chapter" are confidential, except as otherwise provided
- Notes: treasury.ky.gov returned HTTP 403 to plain curl; not retried. Two official-domain searches showed only a free name search through missingmoney.com and no bulk file. I did read the 2018 act that created KRS 393A: it requires a searchable public website of owner names and makes other administrator records confidential, but it does not say whether a list can be bought or requested. Codified text not checked.
- Pages: <https://treasury.ky.gov/unclaimedproperty/Pages/Unclaimed-Property-FAQs.aspx> , <https://apps.legislature.ky.gov/law/acts/18RS/documents/0163.pdf>

**Louisiana** (no bulk file found)
- Terms: R.S. 44:4(60) exempts from public records "the specific monetary value and name of the company that remitted assets", except as provided by R.S. 9:161
- On the page: "Need assistance in obtaining information through the Public Records Act (La.R.S. 44:1)?"
- Notes: No bulk file mentioned anywhere found. The quote is from the Treasury's general records-request form, which does not mention an owner list, so this is not marked on-request. R.S. 9:161 has the state send each legislator a list of owner names, addresses and amounts, and print names in newspapers; neither is a public download. Unclaimed property site: Page is a JavaScript app; I read its text from the site's own public page script (plain curl), not in a rendered browser.
- Pages: <https://unclaimedproperty.la.gov/app/faq-general> , <https://www.treasury.la.gov/records-request> , <https://www.legis.la.gov/legis/Law.aspx?d=106720> , <https://www.legis.la.gov/Legis/LawPrint.aspx?d=99718>

**Maine** (by request or fee)
- Fields: owner name(s) and last known address; property ID; year reported; description; holder name; relationship code; cash value and share count only for report years before 1996
- Terms: $75, payment first, copy of Maine private investigator license required. Values "remain confidential" for report year 1996 or later.
- On the page: "The list is available in PDF format at a cost of $75.00 which also includes S&H."
- Notes: Restricted: "You must be a Maine licensed private investigator". Not a full list: only items reported at least two years ago worth $1,000 or more, or with stock or mutual fund shares. The page cites older law (33 MRSA 1971), so parts may be dated. Page is a JavaScript app; I read its text from the site's own public page script (plain curl), not in a rendered browser.
- Pages: <https://www.maineunclaimedproperty.gov/app/ucp-law> , <https://legislature.maine.gov/statutes/33/title33ch45.pdf>

**Maryland** (by request or fee)
- Fields: not stated beyond "list of owners"
- Terms: Letter of request with an email address, plus $4.00 by money order or business check, mailed to the Unclaimed Property Division in Baltimore. No reuse limits stated.
- On the page: "You may purchase a downloaded list of owners for a fee of $4.00 with a letter of request."
- Notes: Cheapest and least restricted paid list of this group: no license or registration mentioned, under the FAQ "Do you provide an unclaimed property list to the public?". File type, columns and whether it is the full list are not stated. The Comptroller FAQ URL redirects to claimitmd.gov. Page is a JavaScript app; I read its text from the site's own public page script (plain curl), not in a rendered browser.
- Pages: <https://www.claimitmd.gov/app/faq-general> , <https://www.marylandcomptroller.gov/unclaimed-property/faqs.html>

**Massachusetts** (by request or fee)
- Fields: not stated beyond "owner information"
- Terms: Heir finder registration, bond "of not less than $10,000", $75 per report year by certified check or money order
- On the page: "shall be provided to any registered heir finder for a fee of $75.00 per report year."
- Notes: 960 CMR 4.06(8). Restricted to registered heir finders, who must also post a performance bond of at least $10,000. Sold one report year at a time, and only 24 months after the state receives it. The regulation copy on mass.gov is undated, and the live heir-finder page shows sections 1-5 of the rule but not the fee section, so confirm the sale is still offered. Heir-finder page: Page is a JavaScript app; I read its text from the site's own public page script (plain curl), not in a rendered browser.
- Pages: <https://www.mass.gov/doc/960-cmr-4-procedures-for-the-administration-of-abandoned-property/download> , <https://www.findmassmoney.gov/app/heir-finders>

**Michigan** (by request or fee)
- Fields: may include: apparent owner name; last known address; relationship code; type and amount of property and cash value
- Terms: Locator registration fee $1,200, renewed every 4 years. A locator "shall not distribute that information to other locators or any other person, other than the apparent owner, for compensation."
- On the page: "The administrator may sell or otherwise provide unclaimed property account information to a locator"
- Notes: MCL 567.256a, compiled laws complete through PA 114 of 2026. Restricted and partial: registered locators only, accounts worth $10,000 or more, unclaimed at least 24 months. The law says "may"; the Treasury site text I read does not mention a file, so actual availability is unconfirmed.
- Pages: <https://www.legislature.mi.gov/documents/mcl/pdf/mcl-act-29-of-1995.pdf> , <https://unclaimedproperty.michigan.gov/app/faq-claim>

**Minnesota** (no bulk file found)
- On the page: "the commissioner shall provide to the county a list in electronic form of all persons appearing to be owners of abandoned property whose last known address is located in the county."
- Notes: No public bulk file found. The quote (Minn. Stat. 345.42 subd. 1a) shows electronic lists exist, but only for counties and legislators who ask. The Commerce Department takes general public-data requests; nothing found says an owner list is available that way. Its data-practices page showed a human-verification wall and was not pursued. Unclaimed property site: Page is a JavaScript app; I read its text from the site's own public page script (plain curl), not in a rendered browser.
- Pages: <https://www.revisor.mn.gov/statutes/cite/345/full> , <https://unclaimedproperty.mn.gov/app/faq-general> , <https://mn.gov/commerce/industries/unclaimed-property/>

**Mississippi** (no bulk file found)
- On the page: "Once you have submitted a claim online or through the mail, it is imported into our system for processing. At that point, the name is removed from the database listing while the claim is being evaluated."
- Notes: Only a name search was found; no page says yes or no to a bulk list. The quote is about the search database, not a file. Current text of Miss. Code 89-12 was not found on an official site.
- Pages: <https://treasury.ms.gov/for-citizens/unclaimed-property/> , <https://treasury.ms.gov/for-citizens/unclaimed-property/learn/> , <https://ms.findyourunclaimedproperty.com/app/faq-general>

**Missouri** (free, partial only)
- File: <https://treasurer.mo.gov/UCP/Unclaimed-Property-Account-Owner-Lists-by-County.aspx>
- Fields: owner name; last known address; city (from search results). Amount and holder not seen
- Terms: No reuse terms seen. RSMo 447.560: the record of names and last known addresses "shall be available for public inspection at all reasonable business hours"; other holder-report information is not public.
- On the page: "each year the Treasurer's Office is required to publish a list of names and last known addresses of new Unclaimed Property account owners"
- Notes: Lead confirmed: free lists for 115 entries (114 counties plus St. Louis City). Partial because they cover NEW account owners only, one county at a time, with no amounts mentioned. The county links are page postbacks, not file links, and no file format is stated; they appear to open web-page lists. The county index was read once by WebFetch. The site sits behind an Imperva/Incapsula cookie check: plain curl got only a 302 and the results and FAQ pages looped on redirects, so I did not open a county list and saw one only in official-domain search results.
- Pages: <https://treasurer.mo.gov/UCP/Unclaimed-Property-Account-Owner-Lists-by-County.aspx> , <https://treasurer.mo.gov/UCP/Account-Owner-List-Results.aspx?Name=St+Louis> , <https://revisor.mo.gov/main/OneSection.aspx?section=447.541> , <https://revisor.mo.gov/main/OneSection.aspx?section=447.560>

**Montana** (free, partial only)
- File: <https://revenuefiles.mt.gov/files/Unclaimed-Property/Claims/Safe-Deposit-Box-Summary.xlsx>
- Last updated: 2026-08-05 (HTTP Last-Modified; not a date printed on the page)
- Fields: owners and safe deposit box contents (page description; file not opened, so exact columns unknown)
- Terms: MCA 70-9-820: personal information from holder reports, "except for the personal information published pursuant to 70-9-810, are confidential and are not public records"
- On the page: "See our Unclaimed Safe Deposit Box Summary Spreadsheet (XLSX) listing owners and contents held in safekeeping under 70-9-804, MCA"
- Notes: Safe deposit boxes ONLY. No bulk file of cash property found; cash is search-only (TransAction Portal). For Owed's purpose this is effectively none-found. No list-by-request page found.
- Pages: <https://revenue.mt.gov/unclaimed-property/claims> , <https://leg.mt.gov/bills/mca/title_0700/chapter_0090/part_0080/section_0100/0700-0090-0080-0100.html> , <https://leg.mt.gov/bills/mca/title_0700/chapter_0090/part_0080/section_0200/0700-0090-0080-0200.html>

**Nebraska** (no bulk file found)
- Terms: Neb. Rev. Stat. 69-1317: record is open for public inspection in business hours, but not to paid locators, and last-known address, SSN and birth date are confidential: "last-known address of an owner shall be treated as confidential"
- On the page: "The record shall not be subject to public inspection or available for copying, reproduction, or scrutiny by commercial or professional locators of property presumed abandoned who charge any service."
- Notes: Quote shows the legal limit, not an official statement that no file exists. No bulk file or request page found in 2 searches, the treasurer home page, or the claim site's script.
- Pages: <https://nebraskalostcash.nebraska.gov/> , <https://treasurer.nebraska.gov/> , <https://nebraskalegislature.gov/laws/statutes.php?statute=69-1317>

**Nevada** (by request or fee)
- Fields: owner names and addresses as reported by holder, property ID numbers, dates, cash values, property description, holder name (per search excerpt)
- Terms: Written request with government ID and $25 check or money order; only property worth $5,000+ held by the State over 24 months (per search excerpt). NRS 120A.145 limits disclosure of confidential information unless "necessary to locate the owner of unclaimed or abandoned property"
- On the page: "in .pdf format on a CD-R disc, will be mailed upon receipt of proof of valid government issued identification"
- Notes: nevadatreasurer.gov answers automated access with a CAPTCHA page, so both PDFs were NOT read; details and quote come from official-domain search excerpts. The policy is undated, may be outdated. No finder list found in the script of the newer nvup.gov site. Statute page was opened.
- Pages: <https://www.nevadatreasurer.gov/uploadedFiles/treasurernvgov/content/Unclaimed_Property/UPInvestigatorPolicies.pdf> , <https://www.nevadatreasurer.gov/uploadedFiles/treasurernvgov/content/Unclaimed_Property/Heir%20Finder%20FAQ's%202.2022.pdf> , <https://www.leg.state.nv.us/nrs/nrs-120a.html>

**New Hampshire** (site blocked my check; no bulk file found)
- Terms: RSA 471-C:20: identifying information in reports and claims "is a confidential record and shall be made available for public examination or copying only in the discretion of the treasurer or the treasurer's designee"
- On the page: "Access Denied You don't have permission to access"
- Notes: Treasury site returned 403 to automated access, and newhampshire-findyourunclaimedproperty.com (named in a 2023 state filing) did not connect. The statute page was opened, but does not say whether a file exists. Two official-domain searches found no bulk file.
- Pages: <https://www.treasury.nh.gov/residents/unclaimed-property> , <https://gc.nh.gov/rsa/html/XLVI/471-C/471-C-mrg.htm>

**New Jersey** (by request or fee)
- Fields: owner name and reported address only
- Terms: Formal Open Public Records Act (OPRA) request. "per State Statute (N.J.S.A. 46:30B-76.1) the UPA is only permitted to release the name and reported address of property owners"
- On the page: "Any data requests must be submitted through the Open Public Records Act (OPRA)."
- Notes: Answers the FAQ "How do I acquire a list of all the unclaimed property the Unclaimed Property Administration (UPA) is currently holding?" No amounts or holders. Format, fee and turnaround not stated. No proof that a full list is actually granted.
- Pages: <https://www.nj.gov/treasury/unclaimed-property/PublicFAQs.shtml>

**New Mexico** (no bulk file found)
- Terms: Attorney General's public-records guide, Example 51, about a business asking for this exact database: "the applicable state statute prohibits use of a state agency's computerized database for solicitation or advertisement when the database contains the name, address or telephone number of any person unless such use is otherwise specifically authorized by law"; possible criminal penalties
- On the page: "To search for unclaimed property in New Mexico visit https://nmclaims.unclaimedproperty.com/en/"
- Notes: Search box only; the official Locators page mentions no list. A general public records request route exists, but no page offers this list. The guide is an older edition, so the law may have changed.
- Pages: <https://www.tax.newmexico.gov/individuals/what-is-unclaimed-property/search-unclaimed-property/> , <https://www.tax.newmexico.gov/individuals/what-is-unclaimed-property/locators/> , <https://nmclaims.unclaimedproperty.com/en/> , <https://www.cfb.nm.gov/wp-content/uploads/2021/06/AGO20IPRA20Guide.pdf>

**New York** (by request or fee)
- Fields: owner name, last-known address, nature of the property, when and by whom it was reported. No dollar amounts.
- Terms: No reuse limits stated on these pages. "State and federal law prohibit the disclosure of amounts or the taxpayer identification (social security) number associated with an unclaimed funds item."
- On the page: "Complete the form below to submit a request to download the list. After we receive your request, we'll email you a link to our secure FTP site and provide instructions to download a zipped delimited .txt file."
- Notes: Closest to a free download in this batch after OK: short form (name, company and email required; phone optional), no fee or license mentioned, "You can retrieve the file as often as you like." Form not submitted, so size and exact columns are unknown. Leaves out items with no owner name or address, foreign addresses, accounts under $20, and older pre-1985 book records.
- Pages: <https://www.osc.ny.gov/unclaimed-funds/resources/owner-name-file-request-form> , <https://www.osc.ny.gov/unclaimed-funds/resources/location-service-providers>

**North Carolina** (no bulk file found)
- Terms: G.S. 116B-62(f): lists of owners held by the Treasurer "may be confidential until 12 months after the list to the clerks of superior court" is distributed; property values are not required in any list
- On the page: "the lists are available for inspection at the offices of the respective clerks of superior court"
- Notes: No online bulk file or list request page found. Lists can be inspected in person at county court clerks, and cover only that year's new reports. The nccash.gov finder form asks for a claim ID, and its finder download lists registered finders, not owners.
- Pages: <https://www.nccash.gov/property-finder-information> , <https://www.nccash.gov/faqs/general-frequently-asked-questions> , <https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_116B/GS_116B-62.html>

**North Dakota** (by request or fee)
- Fields: apparent owner's name, last known address, holder name, date of last recorded activity, type of property. No amounts.
- Terms: Charges may apply (N.D.C.C. 44-04-18). Value "is an exempt record under N.D.C.C. 44-04-18.25 and will not be provided." Fee-charging heirfinders not exempt under 43-30-02 need a private investigator license.
- On the page: "A list of apparent owners of unclaimed property may be requested from the Unclaimed Property Division (Division). This list is provided electronically in an Excel format."
- Notes: Page is a JavaScript app; its text was read from the site's own public script (what the browser renders), not a rendered page. Request by email to unclaimed@nd.gov (not sent). N.D. Admin. Code 85-03-03-04 backs it: "An electronic list of owners must be provided upon request."
- Pages: <https://unclaimedproperty.nd.gov/app/finder-info> , <https://ndlegis.gov/information/acdata/pdf/85-03-03.pdf>

**Ohio** (by request or fee)
- Fields: partly known from search excerpt: Holder Name (first column), Description (with property type code), Relationship_Code (last column)
- Terms: The page is for finders registered with the state, and needs an OH/ID login. ORC 169.16 requires a certificate of registration to locate funds for a fee.
- On the page: "This page is for finders currently registered with the state of Ohio and those who want to renew their registration."
- Notes: The com.ohio.gov finder page returned 404 to curl though it is in search results, so it was NOT read; file details and quote come from official-domain search excerpts and the quote may be paraphrased. Both statute pages were opened: ORC 169.06(C) requires "an alphabetical list of owners" with last known addresses for items of $10 or more, available at the director's office in business hours. An October 2025 bill analysis would remove that list; not confirmed whether it passed.
- Pages: <https://com.ohio.gov/divisions-and-programs/unclaimed-funds/finder/registered-finder/registered-finder> , <https://codes.ohio.gov/ohio-revised-code/section-169.06> , <https://codes.ohio.gov/ohio-revised-code/section-169.16>

**Oklahoma** (free download)
- File: <https://yourmoney.ok.gov/upd-property-records/RegularFinderFile_20261029.csv> ; <https://yourmoney.ok.gov/upd-property-records/InsuranceFinderFile_20261029.csv>
- Last updated: 10/28/2026 (page, both files); HTTP Last-Modified 2026-10-29
- Fields: PropertyID, type, owner relationship, OwnerName, three address lines, city, state, ZIP, RemainingCash, dates, ReportYear, holder name and address, shares (docs/DATA-NOTES.md)
- Terms: No terms of use or reuse limits on the portal page. SB 999 (enrolled text): "After a period of twelve (12) months has elapsed, the record shall be available for public inspection during normal business hours."
- On the page: "the Oklahoma Unclaimed Property Division is making unclaimed property records available to the public in a downloadable file."
- Notes: Already live in Owed. The page warns of "a file larger than 2 GB", but the two files total about 576 MB by HEAD. File names carry a date, so links will change at the next update. The page calls them Regular Holder File and Insurance Holder File.
- Pages: <https://yourmoney.ok.gov/app/Oklahoma-Unclaimed-Property-Data-Portal> , <https://www.oklegislature.gov/cf_pdf/2025-26%20ENR/SB/SB999%20ENR.PDF>

**Oregon** (by request or fee)
- Fields: "may contain some or all of": owner's name and co-owners, last known address, property amount (actual, estimated or combination), type of property, OST reference numbers
- Terms: Paid: minimum $150. Per the rule (search excerpt): "No Person who purchases a Finder's List of Unclaimed and Escheat Property from the Treasurer may publicly publish any detail from the lists that is not available on the Treasurer's unclaimed property website."
- On the page: "Finders List Order and pay for lists of unclaimed property held by Treasury."
- Notes: Page is a JavaScript app; its text was read from the site's own public script (what the browser renders), not a rendered page. Payment gateway page and ORS 98.050 were opened directly. The administrative rules site showed a CAPTCHA page, so the $150 fee and the publishing ban come from official-domain search excerpts. The rule excerpt says any person may ask, while the finders page says to check licensing before buying. The publishing ban matters for a public site like Owed.
- Pages: <https://unclaimed.oregon.gov/app/licensed-finders> , <https://www.oregon.gov/treasury/electronic-payment-gateway/pages/default.aspx> , <https://www.oregonlegislature.gov/bills_laws/ors/ors098.html> , <https://secure.sos.state.or.us/oard/view.action?ruleNumber=170-140-0120>

**Pennsylvania** (by request or fee)
- Fields: Statute 1301.11(f): owner names, items of property, last known addresses (if any). Amount and holder not mentioned.
- Terms: Copying is at a fee set by the State Treasurer; the listing opens only after the notice period in section 1301.12.
- On the page: "make the listing available for examination, inspection or copying at fees to be determined by the State Treasurer"
- Notes: The evidence is the law text hosted by Treasury (72 P.S. 1301.11(f)), not a service page. No order form, price or file format found, and no download on the finder page text, which covers finder registration only. The copy of the law is undated. Not checked: whether Treasury fills such requests today.
- Pages: <https://www.patreasury.gov/pdf/unclaimed-property/UnclaimedProperty-Law.pdf> , <https://www.searchandclaimpa.gov/app/finders>

**Rhode Island** (by request or fee)
- Fields: names and last known addresses (per the law)
- Terms: Finder agreements may not be made until 24 months after the State receives the property (findrimoney.gov finder text).
- On the page: "List a phone number citizens can call to request a written copy of the unclaimed property publication"
- Notes: The quote is from R.I. Gen. Laws 33-21.1-18. The list covers people 'listed in the report', so it may be new names only. A 2015 Treasury reply on its data portal said the latest names PDF was on the Treasury's Unclaimed Property page; I found no current copy, because treasury.ri.gov returned 403. The same portal shows a 2015 request for a fuller list being turned down in the format asked for.
- Pages: <https://webserver.rilegislature.gov/Statutes/TITLE33/33-21.1/33-21.1-18.htm> , <https://www.findrimoney.gov/> , <https://data.treasury.ri.gov/dataset/?organization=unclaimed-p&tags=Unclaimed+Property> , <https://data.treasury.ri.gov/dataset/2015-05-07-apra-response-for-list-of-unclaimed-property>

**South Carolina** (no bulk file found)
- Terms: State law (Title 27, Chapter 18) makes the administrator's record of names and last known addresses open to inspection: "The record must be available for public inspection at all reasonable business hours."
- On the page: "It only takes a minute to find out if we are holding money for you."
- Notes: Only a search tool found. The law gives a right to inspect, but no page offers a file or copy. The Treasurer's separate Outstanding Checks Database is a different program.
- Pages: <https://treasurer.sc.gov/what-we-do/for-citizens/unclaimed-property-program/> , <https://www.scstatehouse.gov/code/t27c018.php> , <https://treasurer.sc.gov/about-us/transparency/foia-requests/>

**South Dakota** (no bulk file found)
- Terms: SDCL 43-41B-24, on the administrator's record of names and last known addresses: "The record must be available for public inspection at all reasonable business hours."
- On the page: "Use a first name, last name or both to begin your search."
- Notes: Only a search tool found. The law gives a right to inspect, but no page offers a file or copy.
- Pages: <https://cash.sd.gov/> , <https://sdtreasurer.gov/unclaimed-property/> , <https://sdlegislature.gov/api/Statutes/43-41B-24.html>

**Tennessee** (no bulk file found)
- Terms: Locators must be licensed private investigators; fee limit is 10% or $50, whichever is greater. Rules on reusing the owner list: not stated.
- On the page: "You may also search our database online ."
- Notes: The state's detailed locator page describes no list or file. The current text of T.C.A. 66-29-178 (confidential information) was not found on a state site, so whether a list can be requested is unknown.
- Pages: <https://treasury.tn.gov/Unclaimed-Property/About-Unclaimed-Property/Third-Party-Locators> , <https://treasury.tn.gov/Unclaimed-Property/Claim-Unclaimed-Property/Find-Your-Missing-Money>

**Texas** (by request or fee)
- Last updated: Portal listing last modified 2021-11-12 (created 2017-11-14); date of the data itself not stated
- Terms: License field on the portal says "SEE_TERMS_OF_USE". The request must give name, company, mailing address, phone and private investigator license number "(if applicable)".
- On the page: "To access the Texas Unclaimed Property dataset, please send a request to up.dbrequests@cpa.texas.gov."
- Notes: Lead confirmed from the portal's own metadata record. The portal entry has no columns and only points to the email. Price not stated. The Comptroller's dataset page (search snippet only; site returned 403) names Unclaimed Property as a secured dataset on its SIFT login system; the SIFT login page's snippet did not list it. claimittexas.gov links to this same portal entry.
- Pages: <https://data.texas.gov/api/views/3un9-h9it.json> , <https://data.texas.gov/Government-and-Taxes/Texas-Unclaimed-Property-Listing/3un9-h9it> , <https://comptroller.texas.gov/transparency/open-data/search-datasets/>

**Utah** (no bulk file found)
- Terms: mycash.utah.gov fee finder FAQ: "We do not give or sell a list of individuals or properties that will be used for commercial purposes." The division's records-request letter says dollar amounts are private.
- On the page: "We don't keep existing records in the form of lists you requested."
- Notes: Strong 'no': the state posts a sample letter turning down list requests. The letter is undated and names an earlier Treasurer. The FAQ text was read in the site's page code because the page needs JavaScript. treasurer.utah.gov/updata has a map of the data by area, not an owner list.
- Pages: <https://mycash.utah.gov/docs/grama-response-mycash.pdf> , <https://mycash.utah.gov/> , <https://le.utah.gov/xcode/Title67/Chapter4A/C67-4a-S1402_2017050920170509.html>

**Vermont** (site blocked my check; no bulk file found)
- Terms: 27 V.S.A. 1612(c): the Administrator may "deny requests for lists of apparent owners in any format for 24 months after the date the property is paid or delivered to the Administrator".
- On the page: "shall maintain a website or database accessible by the public and electronically searchable"
- Notes: vermonttreasurer.gov returned 403 (CloudFront 'Request blocked') and missingmoney.vermont.gov did not connect. 'opened' refers to the statute page only. The law suggests lists may be requested for property held over 24 months, but no official page offering one was found.
- Pages: <https://legislature.vermont.gov/statutes/fullchapter/27/018>

**Virginia** (no bulk file found)
- Terms: Va. Code 55.1-2538: information or records given to the division "shall be confidential except as is otherwise necessary in the proper administration of this chapter".
- On the page: "The easiest way is to search our online database."
- Notes: Only a search tool found. The FAQ text was read in the site's page code because the page needs JavaScript.
- Pages: <https://www.vamoneysearch.gov/app/faq-claim> , <https://trs.virginia.gov/Unclaimed-Property> , <https://law.lis.virginia.gov/vacodefull/title55.1/chapter25/>

**Washington** (by request or fee)
- Terms: Not for commercial use: Law RCW 42.56.070 "prohibits the department from giving or selling our unclaimed property owner list for commercial purposes." A signed Declaration of Non-Commercial Purpose is required for list requests; copy and custom-list charges may apply.
- On the page: "You must submit the following form and describe the purpose of your request:"
- Notes: Doubt: the list-request form covers lists of individuals and taxpayers in general and does not name unclaimed property. The department decides case by case, so a list is possible, not promised. The asset-locator text was read in the site's page code because the page needs JavaScript.
- Pages: <https://ucp.dor.wa.gov/app/asset-locator> , <https://dor.wa.gov/contact/public-records> , <https://dor.wa.gov/sites/default/files/2022-02/ComPurpIndividuals.pdf>

**West Virginia** (by request or fee)
- Fields: Owner name, city and state. No street address, amount or holder mentioned.
- Terms: Written FOIA request needed. The page adds that "unclaimed property records are available for inspections and copying only by the owner or his/her personal representative."
- On the page: "For general requests for unclaimed property records, the State Treasurer’s Office will provide a link with the unclaimed property owner name, city and state."
- Notes: The link itself is not published. No street address, so name + address matching would be weak. Link appears to be free; the 2022 FOIA policy lists a $10 CD-ROM option. File format not stated.
- Pages: <https://wvtreasury.gov/Transparency/FOIA-Request> , <https://wvtreasury.gov/Portals/wvtreasury/content/Legal/FOIA/WVSTO%20FOIA%20Policy%20-%2006.08.2022.pdf>

**Wisconsin** (free download)
- File: <https://www.revenue.wi.gov/Documents/HeirFinderCD.xlsx>
- Last updated: The workbook was saved Dec 15, 2025 and its first sheet is named WI_Heir_Finder_Extract_20251210. The web server date is Dec 22, 2026, but the data is about a year old.
- Fields: Year, Property ID, LastName, FirstName, MI, Address 1, Address 2, City, State, Zip, Amount, Property Type, Holder, Submitted Date
- Terms: No reuse limit seen on the two pages read; the site footer says all rights reserved. Wis. Stat. 177.1402 keeps claimant and holder reports confidential; 177.1403(2) lets the state publish owner names and addresses online.
- On the page: "An electronic copy of available assets for locators can be found on our Unclaimed Property homepage under Other Information and Resources ."
- Notes: Homepage link: '2025 Available Assets for Locators'. No login. Sampled; see the probe below. The FAQ describes the file as being for locators and says locators need no license or registration.
- Pages: <https://www.revenue.wi.gov/Pages/UnclaimedProperty/home.aspx> , <https://www.revenue.wi.gov/Pages/FAQS/ucp-heir-finders.aspx>

**Wyoming** (by request or fee)
- Fields: If available: owner name(s), last known address, holder name, property type, report year, property amount
- Terms: Costs $1,000 per list, and updates are bought again. The paid list covers property more than 24 months old. Reuse limits: not stated.
- On the page: "That list is available as a searchable database accessible through Excel and can be purchased for $1,000.00."
- Notes: A second list (all property valued at $50 or more) can only be inspected at the Cheyenne office. Allow about 3-4 weeks for delivery.
- Pages: <https://statetreasurer.wyo.gov/asset-finders/>
