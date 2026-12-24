# State Controller data notes

The [California State Controller download page](https://sco.ca.gov/upd_download_property_records.html) links to the [$500-and-up ZIP](https://claimit.ca.gov/upd-property-records/04_From_500_To_Beyond.zip). This run used that band alone. The server returned `Last-Modified: Wed, 02 Dec 2026 10:12:59 GMT`. Use **2026-12-02** as the snapshot date. The download finished Dec 5, 2026 at 2:48:52 p.m. PST.

The ZIP is 167,609,055 bytes, with SHA-256 `37e90f4d90c6611bec08daa06db660aefd6a9879b3f0f2409075195df2fb3eb7`. Its four CSV parts total 1,030,443,251 bytes.

| CSV part | Bytes | DuckDB owner rows | `wc -l` minus its header |
|---|---:|---:|---:|
| `From_500_To_Beyond_1_of_4.csv` | 279,586,634 | 999,997 | 1,000,000 |
| `From_500_To_Beyond_2_of_4.csv` | 259,725,656 | 1,000,000 | 1,000,000 |
| `From_500_To_Beyond_3_of_4.csv` | 260,861,709 | 999,987 | 1,000,000 |
| `From_500_To_Beyond_4_of_4.csv` | 230,269,252 | 898,908 | 898,908 |
| **Total** | **1,030,443,251** | **3,898,892** | **3,898,908** |

A separate strict CSV reader agreed with DuckDB and found 25 fields on every row. Quoted CSV fields contain 16 embedded line breaks, which `wc -l` counts as separate physical lines.

## Header and mapping

All four CSVs have this exact header, also saved privately at `$DATA_DIR/codex-b/header.txt`.

```csv
"PROPERTY_ID","PROPERTY_TYPE","CASH_REPORTED","SHARES_REPORTED","NAME_OF_SECURITIES_REPORTED","NO_OF_OWNERS","OWNER_NAME","OWNER_STREET_1","OWNER_STREET_2","OWNER_STREET_3","OWNER_CITY","OWNER_STATE","OWNER_ZIP","OWNER_COUNTRY_CODE","CURRENT_CASH_BALANCE","NUMBER_OF_PENDING_CLAIMS","NUMBER_OF_PAID_CLAIMS","HOLDER_NAME","HOLDER_STREET_1","HOLDER_STREET_2","HOLDER_STREET_3","HOLDER_CITY","HOLDER_STATE","HOLDER_ZIP","CUSIP"
```

| Property field | Source and rule |
|---|---|
| `id` | `PROPERTY_ID`, a string. The same ID can appear on more than one owner row. |
| `ownerName` | `OWNER_NAME` after whitespace cleanup and removal of explicit care-of or attention text (`c/o`, `care of`, `attn`, `att`, `attention`, `fao`). Owners that name a trustee or other representative (trustee, executor, guardian, agent, custodian, `FBO`, `estate of`, `dba`, and similar) are left out entirely, because a private person may sit behind the name. |
| `ownerStreet` | First usable numbered delivery address or PO box from `OWNER_STREET_1` through `OWNER_STREET_3`. Only the first line of each field is read, and text after `c/o`, `care of`, `attn`, `fao` or a leading `%` is cut. Missing or unrecognized forms become `null`. Extra address lines may contain people’s names. |
| `ownerCity` | `OWNER_CITY`, or `null` when blank or screened out. |
| `ownerZip` | `OWNER_ZIP` preserved as text when ZIP-shaped and the country field is blank or indicates the U.S. Otherwise `null`. Leading zeros stay. |
| `amount` | `CASH_REPORTED` in dollars as exact decimal cents. Blank, invalid, or zero cash on a recognized shares, securities, or safe-deposit record becomes `null`. Positive cash stays even on a record with shares. If the owner rows of one property ID disagree on cash, or only some of them have readable cash, `amount` is `null` on every row of that property (the Dec 2 file has none). |
| `type`, `holder` | `PROPERTY_TYPE`, `HOLDER_NAME`. Empty or screened values become empty strings per the contract. Holder care-of and attention text is removed. |
| `reportedOn` | `null`. The file has no report date per property. |
| `claimState` | `NUMBER_OF_PAID_CLAIMS` and `NUMBER_OF_PENDING_CLAIMS`. Positive paid count takes precedence, followed by positive pending. Two zeros become `none`. Insufficient values become `unknown`. |

The export has no claim event date. Pending and paid counts describe a snapshot. A missing property in the next snapshot could reflect a claim, a correction, or a change in reporting band. See [the Thursday plan](../pipeline/watch/README.md).

`OWNER_STATE` exists in the raw export. The current Property contract has no field for it. Country is used only to screen ZIPs. The securities name, share count, owner count, holder address and CUSIP stay out of Parquet. The share count is used to recognize noncash records. Raw data stays on the MacBook.

## Counts and reported cash

| Owner rows | Rows | Sum of `CASH_REPORTED` across rows |
|---|---:|---:|
| All | 3,898,892 | $9,356,671,120.25 |
| Organization-looking | 283,627 | $864,581,265.07 |
| Excluded, including person-looking and ambiguous rows | 3,615,265 | $8,492,089,855.18 |

The row sums include repeated cash on shared properties. Use the distinct property totals when quoting dollars.

| Distinct property IDs | IDs | `CASH_REPORTED` counted once per property |
|---|---:|---:|
| All | 3,364,790 | $7,696,134,910.23 |
| At least one organization-looking owner row | 282,353 | $858,473,524.94 |
| No organization-looking owner rows | 3,082,437 | $6,837,661,385.29 |

485,081 IDs appeared on multiple rows. Cash reported, current cash balance and both claim counts agreed across all rows sharing an ID. Of the organization-looking IDs, 18,771 also had excluded owner rows. These IDs are counted once in the group with an organization-looking row. 982 IDs had more than one candidate organization name. Keep those candidate rows through IRS matching and count each property ID once when adding up money. The exact sum of the separate `CURRENT_CASH_BALANCE` field was $9,549,857,915.35 across all distinct IDs. The loader uses the reported-cash field for the Property contract and for the cash breakdown above.

The first pass looks for whole words or phrases such as `FOUNDATION`, `FNDN`, `ASSOCIATION`, `ASSN`, `ASSOC`, `PTA`, `PTSA`, `PTO`, `BOOSTER(S)`, `MINISTRY`, `SOCIETY`, `NONPROFIT`, `COOPERATIVE`, `COUNCIL`, `COMMITTEE`, `GUILD`, `SYNAGOGUE`, `MOSQUE`, `UNIVERSITY`, `COLLEGE`, `HOSPITAL`, `FOOD BANK`, and recognizable `CHURCH` and `SCHOOL` phrases. It also accepts suffixes such as `INC`, `CORP`, `LLC`, `LLP`, `LTD`, `COMPANY` and `CO`. An ambiguous leading care-of entry is dropped. The candidate pool includes businesses and can miss charities without recognizable words. IRS matching and the matching gates come before publication or any charity total.

A readback of the local Parquet counted 283,627 rows and 282,353 distinct IDs. Among the rows, 35,438 had missing street values, 19,843 had missing city values, and 10,531 had missing ZIP values; 6,919 had no amount. The output had no blank owner names, no `@`, no phone-shaped text, no line breaks and no explicit care-of or attention markers in the checked text fields, and none of the representative words in an owner name.

### Loader refresh, Dec 10 2026 (review round 2 fixes)

The Parquet was rebuilt from the same Dec 2 snapshot (no new download) after the review fixes: disputed cash is withheld, trustee and representative owners are screened out, street lines keep only the street, owner and holder names stop at a line break or a trailing `%`, and phones are checked after whitespace is tidied (also with `/`, spaced dashes and spaced parentheses). The day-1 file was copied to `_coord/_to_delete/2026-12-10/` first. Every difference from the day-1 numbers (the handoff said 3,898,892 owner rows and 284,440 organization-looking rows):

| Number | Day 1 | Now | Why |
|---|---:|---:|---|
| Owner rows read | 3,898,892 | 3,898,892 | Same file. |
| Organization-looking rows | 284,440 | 283,627 | 839 day-1 rows left out, 26 came back under a shorter name after a care-of cut. Net minus 813. |
| Of the 839: representative words in the name | | 807 | `DBA`/`D/B/A` 214, `TR`/`TRS` 225, `AGENT(S)` 110, `GUARDIAN(S)` 85, `TRUSTEE(S)`/`TTEE(S)` 72, `ADMINISTRATOR(S)` 49, `FBO` 23, `ESTATE OF` 10, `EXEC` 9, `IN TRUST FOR` 3, other 7. |
| Of the 839: care-of, `att` or `fao` text now cut | | 31 | Name no longer looks like an organization once the text after the marker is cut. |
| Of the 839: other | | 1 | A line-break or `%` cut. |
| Of the 26 that came back | | 26 | 24 are IDs that were not in the day-1 file (their name was cut at a care-of marker), 2 are renamed rows. |
| Distinct IDs with an organization-looking row | 283,143 | 282,353 | 814 IDs lost their only organization row and 24 IDs were added. 25 more rows were left out but their ID keeps another organization row. |
| Organization cash across rows | $866,536,177.64 | $864,581,265.07 | Fewer rows. |
| Organization cash, each ID once | $860,250,364.98 | $858,473,524.94 | The 790 fewer IDs. |
| Properties with disputed cash | 0 | 0 | The Dec 2 file never disagrees, so no amount was withheld on real data. The new rule is tested with made-up rows. |
| Whole-file totals (3,364,790 IDs, $7,696,134,910.23 reported, $9,549,857,915.35 balance) | same | same | Unchanged. |

The representative rows are dropped on purpose: the name may hide a private person acting for a group or running a one-person business. Some are real organizations, so the organization total can be a little low. It cannot be too high because of this fix. Known limits: a street line can still hold unmarked extra text after the street (the loader only cuts marked contact text), and a person's name that ends in `Inc` looks like a company.

## Run locally

Use Node 22.18 or later and the DuckDB CLI. This run used DuckDB 2.0.1. Install the CLI with `uv tool install duckdb-cli==2.0.1` or point `DUCKDB_BIN` at an installed binary.

1. Download and extract the four CSV parts to `$DATA_DIR/raw/`.
2. Run `DATA_DIR=~/Hackathons/_data/owed node pipeline/load/controller.ts` from the repo. It prints only aggregate counts and writes `$DATA_DIR/parquet/controller_orgs.parquet` on success.
3. Read `amount` as decimal for money arithmetic. For the JSON Property contract, cast it in DuckDB with `amount::DOUBLE AS amount`. DuckDB CLI JSON represents a DECIMAL as a string.
4. Run `REQUIRE_CONTROLLER_DUCKDB=1 npm test -- tests/pipeline/load/controller.test.ts` to exercise the load and Parquet readback with made-up rows.

## Match check on 300 pairs, Dec 10 2026

Who labeled: two separate, fresh, blind Claude reviewers (not a person). Each saw only the names, city and ZIP of 300 pairs. No score, tier, split or engine code. They agreed on 285 of 300 pairs (95.0%). The 15 they disagreed on count as "Can't tell". Final answers: 69 same, 194 different, 37 can't tell. These labels are not a person's judgment, and they are not a State record.

Dev set (100 pairs), engine as it was before this check:

| Tier | Pairs | Said same | Said different | Can't tell | Precision |
|---|---|---|---|---|---|
| Confirmed | 1 | 1 | 0 | 0 | 100% (95% range 21%–100%, n=1) |
| Likely | 5 | 3 | 0 | 2 | 100% (95% range 44%–100%, n=3) |
| Can't tell | 94 | 18 | 63 | 13 | not scored (82% of the "same" pairs, 18 of 22, sit here) |

Rule decided by the planner BEFORE any score was seen: adopt at most ONE relaxation (ignore a street conflict, or ignore a ZIP conflict, whichever adds more dev dollars) only if, on dev, at least 10 pairs move into Confirmed, none of them were labeled "different", and Confirmed precision stays at 95% or more. Otherwise change nothing.

| Relaxation | Pairs into Confirmed | Said different | Confirmed precision after | Passes? |
|---|---|---|---|---|
| Ignore a street conflict | 7 | 2 | 75% | No: fewer than 10 move, 2 were "different", precision under 95% |
| Ignore a ZIP conflict | 0 | 0 | 100% (n=1) | No: nothing moves into Confirmed |

Result: NO rule change. The matching rules, the match output and the published data are unchanged. The dev sample is small (the pairs are spread over name-score bands, so these are not statewide rates).

### Frozen test, scored once (Dec 10 2026, 200 pairs, final rules = no change)

Labels by two blind Claude reviewers, not by a person. The 200 frozen pairs were scored one time; the file cannot be scored again.

| Tier | Pairs | Said same | Said different | Can't tell | Precision (same ÷ same + different) |
|---|---|---|---|---|---|
| Confirmed | 13 | 11 | 2 | 0 | 84.6% (95% range 57.8%–95.7%, n=13) |
| Likely | 8 | 5 | 1 | 2 | 83.3% (95% range 43.6%–97.0%, n=6 with an answer) |
| Can't tell | 179 | 31 | 128 | 20 | not scored; 31 of the 47 "same" pairs (66%) sit here |

Plain reading: in this sample, Confirmed was right 11 times out of 13. That is below the 95% bar the planner set for adopting a relaxation, so loosening any rule would have made it worse. The range is wide because only 13 Confirmed pairs landed in the sample, and the pairs were drawn evenly across name-score bands, so this is NOT a statewide rate. Do not quote it as one. Confirmed money in this sample (each property once, paid claims = $0): $20,459.23. The same engine also misses real matches: about two in three "same" pairs were left as "Can't tell". Nothing was tuned on the frozen pairs.

### Error check on the 3 frozen pairs the engine got wrong (Dec 10 2026, no names here)

The frozen score above was measured BEFORE this fix. It was not run again (the frozen file can be scored one time only). This is error analysis, not tuning.

| Class | Count | What it was |
|---|---|---|
| (a) The AI reviewers made a mistake | 0 | |
| (b) A real engine bug | 2 | Both were Confirmed pairs: a university matched to a student honor-society chapter. The chapter's IRS SORT_NAME holds the campus name, and an exact SORT_NAME match counted as proof. The spec says SORT_NAME "is a useful comparison field, not proof by itself". |
| (c) Truly ambiguous | 1 | A Likely pair: a university and its own foundation (almost the same words). "Likely" only claims "probably". No rule changed for this one, because that would be tuning on the frozen set. |

Fix (rule `host_campus_name`, engine/decide.ts): when the owner's name has "university" or "college" in it, the match came only from the IRS SORT_NAME, and the IRS NAME shares no distinct word with the owner, the pair is held back as Can't tell. Tests use made-up names (tests/engine/decide.test.ts).

Effect on the statewide match (same files: Controller 2026-12-02, IRS 2026-11-10). STATUS: the engine fix is on `next`. The re-made public data (the "After fix" column) is NOT on `next` yet: it is on branch `feat/codex-c-day1` and waits for the planner, because it changes the headline in the Devpost text, the script and the gallery pictures. `public-data/live` on `next` is still the "Before fix" column.

| | Before fix | After fix |
|---|---|---|
| Confirmed properties (before the privacy check) | 569 | 608 |
| Confirmed reported cash (before the privacy check) | $3,084,555.34 | $3,283,622.94 |
| Likely properties | 44 | 45 |
| Published Confirmed (after the privacy check) | $3,029,681.92 · 547 properties | $3,234,207.61 · 586 properties |

Why Confirmed grew: 42 properties of real universities (their own IRS record has the exact same name, city and ZIP) had been held back as "another group is just as close", because student chapters borrowed the campus name. With the chapters held back, the university's own record wins. 3 Confirmed became Can't tell: exactly the 3 rows where a university was matched to a fraternity or honor-society record through its SORT_NAME (the bug). 1 Likely became Can't tell (a university campus unit that had matched a PTA record; weak name). 2 more properties moved from Can't tell into Likely for the same reason as the 42 (a chapter had been blocking the real record). Count check: Confirmed 569 − 3 + 42 = 608; Likely 44 − 1 + 2 = 45. The rule ignores the words "university" and "college" when it looks for a shared distinct word, and the statewide run was repeated after that last tightening with identical totals. The same 18 "Exact name through SORT_NAME" Confirmed rows were looked at one by one: the ones that are a university owner and a fraternity or honor-society record are the bug; the rest (a hospital run by a district, PTA/PTO and teachers' association chapters with their own EIN, a church) are real aliases and are untouched.
Checks after the fix: bench/sanity.ts on EVERY Confirmed (608) and Likely (45) row = 0 failures; cash reconciles to the cent (published + withheld = match report); people check passes.

### Fresh test on the final match (Dec 10 2026, after the fix, new pairs, scored once)

Why: the first test (11 of 13) was measured before the fix, and we had looked at its errors, so scoring it again would be biased. This test is new, drawn from the FINAL match (the engine on `next` with `host_campus_name`; Controller 2026-12-02, IRS 2026-11-10; 608 Confirmed and 45 Likely properties).

How it was made (all fixed before any label existed): `scripts/pairs/export-fresh.ts`, seed 20261212 for the Confirmed draw, 20261213 for the Likely draw (seed + 1) and for the display order (the private key file records only 20261212). Random Confirmed properties and random Likely properties, none of them in the old 300 pairs (same owner row + organization, or the same names/city/ZIP/EIN), and no two that look identical. Wanted 150 Confirmed + 50 Likely. All 150 Confirmed were found. Only 26 Likely could be drawn, because the final match has just 45 Likely properties and 19 of them were already in the old 300 or looked identical to one already taken. So the test has 176 pairs, not 200. The blind pairs file (`bench/to-label-v2.json`) has no score or tier; the key (ids, tier, scores) is in `bench-private/fresh-v2.json`, outside what the reviewers could see.

Labels: two fresh blind Claude Sonnet reviewers, each given ONLY the blind file, names + city + ZIP, "same / different / cant_tell, never guess". **Labels are by two blind Claude reviewers, not by a person.** They agreed on 171 of 176 pairs (97.2%). The 5 disagreements count as can't tell. Scored once with `bench/score-fresh.ts` (it refuses to run a second time). No rule was changed after seeing the result.

| Tier | Pairs | Said same | Said different | Can't tell | Precision (same ÷ same + different) |
|---|---|---|---|---|---|
| Confirmed | 150 | 147 | 0 | 3 | 100.0% (95% Wilson range 97.5%–100.0%, n=147 with an answer) |
| Likely | 26 | 16 | 2 | 8 | 88.9% (95% range 67.2%–96.9%, n=18 with an answer) |

Counting the 3 Confirmed can't-tell pairs as misses, Confirmed is 147 of 150 = 98.0% (this is the headline on /method; 100.0% counts only the pairs the reviewers could call). The 26 Likely pairs are every Likely property that was still free, not a random sample of all Likely. The goal in docs/ARCHITECTURE.md is 98 in 100.

Classifying the "different" pairs (no names here): there are NO "different" Confirmed pairs, so nothing to classify. The 2 "different" Likely pairs are (c) truly ambiguous near-twins: two councils of churches with almost the same name, and a college with its own foundation. "Likely" only claims "probably". The 3 Confirmed pairs the reviewers could not call (one said same, one said can't tell) were each a local teacher or parent group matched to its state parent group at the same address. That is a pattern to watch, not a proven error, and no rule was changed for it (tuning on this set would spoil it).

Plain reading: on 150 random Confirmed properties (about a quarter of the 608), no reviewer pair found a wrong match. That is evidence, not proof: reviewers read only names, city and ZIP, both are AI and may share blind spots, and the 3 can't-tell pairs sit at the edge. It checks how often Confirmed is right; it does not measure how many real matches Owed misses (the first test said about two in three "same" pairs were left as Can't tell). The old 11 of 13 stays on /method as history, marked "before the fix". /method shows both (`bench/results.json` version 2: `previous` = the first test, `fresh` = this one; `bench/results-v1.json` is the unchanged copy of the first file).

## Scale numbers (job GG, Dec 11 2026) — public-data/live/stats.json → `scale`
Computed by code (`scripts/site-stats/scale.mjs`, run by `scripts/site-stats/build.mjs`, which the publisher runs after every publish)
from `DATA_DIR/parquet/controller_orgs.parquet` — the loader's output **before any matching**. Counts and dollars only; no name, no row.
Source file date: 2026-12-02 (State Controller).

| What | Properties | Reported cash |
|---|---|---|
| Owner name looks like an organization (passed the loader's filter) | 282,353 (275,438 with a cash amount) | $858,473,524.94 |
| …sorted as school / PTA / booster | 4,369 | $12,234,715.34 |
| …sorted as church / faith group | 1,501 | $3,779,126.19 |
| …sorted as food bank | 31 | $107,753.39 |
| …everything else org-looking | 276,452 | $842,351,930.02 |
| …name ends like a company (INC, LLC, CORP…) | 260,186 | $792,402,612.74 |
| **Proven by Owed** (Confirmed, published, matched to a specific IRS nonprofit) | 586 | $3,234,207.61 (0.38% of the org-looking dollars) |

Plain sentence for the site: "Owed has proven $3,234,207.61 of the $858,473,524.94 held in organization-looking names so far."

**Rules (exact):**
- "Organization-looking" = the loader's own filter (`pipeline/load/controller.ts`): the owner name has a nonprofit-type word
  (FOUNDATION, ASSOCIATION, PTA, BOOSTERS, MINISTRY, SOCIETY, COUNCIL, CHURCH OF…, SCHOOL…, etc.) **or** ends with INC/LLC/CORP/CO…,
  and is not a trustee/executor/care-of style owner. **It includes ordinary companies, not only nonprofits.** About 92% of the dollars
  are in names that end like a company. So $858M is NOT "money owed to charities" — it is the pool Owed searches.
- A property is counted once, however many owner rows it has. Its cash is the property's reported cash (securities-only
  properties have no cash number: counted, $0). Disputed-cash properties are withheld by the loader (no amount).
- Kinds are mutually exclusive; the first rule that any owner row of the property hits wins, in this order. Upper-cased name, whole words:
  1. school: PTA, PTSA, PTO, BOOSTER(S), SCHOOL(S), ACADEMY, UNIVERSITY, COLLEGE, PARENT-TEACHER
  2. church: CHURCH, CHURCHES, MINISTRY/MINISTRIES, SYNAGOGUE, MOSQUE, PARISH, DIOCESE, CONGREGATION
  3. food bank: FOOD BANK, FOODBANK, FOOD PANTRY/PANTRIES, SOUP KITCHEN, MEALS ON WHEELS
  4. other: everything else
  Rough sort by words only: "school" can include a private company with SCHOOL in its name (e.g. a tutoring business) and a school
  district; "church" misses faith groups with no such word. "Ends like a company" overlaps the kinds.
- "Proven" = the published Confirmed total in `public-data/live/index.json` (`totals.confirmed`), the same number as the home headline.
  It is the cash on properties matched at Confirmed tier to a specific IRS nonprofit. Likely and "can't tell" are not counted as proven.
  The share is exact (basis points from cents), rounded to 2 decimals.
- Caveat for anyone quoting it: the Confirmed number is small next to the pool on purpose. Most org-looking owners are
  companies Owed does not try to prove, and most nonprofit names have no strong enough match to publish.
- The older `codex-b/controller-summary.json` ($860,250,364.98 / 283,143 properties) is from the first loader run (Dec 5). The loader
  was tightened on Dec 10 (trustee/representative owners left out, disputed cash withheld), so these numbers come from the
  current parquet instead. A test fixture with made-up names covers the math (`tests/publish/scale.test.ts`).
- Re-run after any republish: `node scripts/site-stats/build.mjs` (the publisher does it by itself).

## Insights: "where nonprofit money gets lost" (gf2, Dec 17–18 2026)

Code: `pipeline/insights/` (`build.ts` pure, `run.ts` CLI, `kinds.ts`, `labels-es.ts`, `property-types.csv`). Output: `public-data/live/insights.json`.
Run: `npx --offline tsx pipeline/insights/run.ts [--live <folder>] [--out <file>] [--prev-ids <file> --prev-date YYYY-MM-DD]`. Tests: `tests/pipeline/insights/`.

- Same rows as the site headline. It reads the published org files, so it inherits the publisher's rules: Confirmed only (Likely is never added in), each State
  property once (a repeat stops the run), paid-out claims never counted, and groups the people check held back are already missing. Money is added in whole cents and
  turned into dollars once at the end. The run stops (exit 1) unless `totals.cash` equals the Confirmed headline in `index.json` AND `stats.json` to the cent, and the
  property and group counts match `index.json`.
- Counting: `properties` = every Confirmed unpaid property (including the ones with no readable amount, which add $0). `groups` = distinct groups with cash above $0 in that
  row, so the group counts in the property-type, holder-kind and holder lists do NOT add up to the total (one group can hold several types). The size list does add up
  (each group sits in exactly one size row). Size rows are by a group's total Confirmed cash. Edges: under $100 · $100–499 · $500–1,999 · $2,000–9,999 · $10,000–49,999 · $50,000+.
  The State's "500 to beyond" file only holds properties of about $500 and up, so the two smallest rows are nearly empty.
- Property labels: the Controller's NAUPA II code list (URL in the header of `property-types.csv`). Two-digit codes use the State file's own text. The boilerplate
  "Non Standard NAUPA Code for - " is cut off the front. The PDF's non-breaking spaces become plain spaces. Spanish names are written by hand in `labels-es.ts` (all 57 codes).
- Holder kind = keyword rules on the holder name, whole words only, first rule that matches wins:
  1. bank: BANK, BANKS, CREDIT UNION(S) · 2. insurance: INSURANCE, LIFE, MUTUAL, ASSURANCE · 3. payroll_vendor: PAYROLL, ADP, VENDOR(S) ·
  4. government: STATE OF, COUNTY OF, CITY OF, DISTRICT · 5. other: everything else.
  Share that lands in "other" (Dec 2 file): **83.1% of the Confirmed cash ($3,053,301.32) and 76.7% of the properties (559 of 729)**. Most of the cash is one health-plan
  holder (a single $1.5M property), and big payment and health-plan companies (PayPal, Stripe, Kaiser, Aetna, ADP's full name "Automatic Data Processing") do not match a
  keyword. payroll_vendor is empty on this file. The rules were set before looking and are shown honestly; nothing was tuned.
- topHolders: top 15 holder names by Confirmed cash (names exactly as the State writes them, spaces tidied; upper/lower case variants merged). A holder that no keyword rule
  placed (kind "other") also has to pass the people check; one that looks like a person is left out of the list (it still counts in every total). A holder a keyword rule
  placed as a bank, insurer, payroll/vendor or government office is a company, so it only gets the email/phone check (the people check alone would drop "WELLS FARGO"). On the Dec 2 file, 48 holder names were kept out.
- Concentration to show honestly: one property (code MS02 Commissions) is $1,528,861.15 = 41.6% of the headline. Show property counts next to dollars.
- finderFee: `maxFeesAvoided` = 10% of `totals.cash` (CCP §1582 cap), by code.
- newSince is filled only when a run is given an older State file's property ids (`--prev-ids`); otherwise null.

## Fresh State file: Dec 16 2026 run (gf2, Dec 17 2026)

Old → new headline (Confirmed, the only tier added into money):

| | Dec 2 file + Nov 10 IRS | Dec 16 file + Dec 7 IRS |
|---|---|---|
| Confirmed cash | $3,674,775.50 | $3,977,248.02 |
| Confirmed properties | 729 | 782 |
| Groups with cash | 469 | 487 |
| Org files published | 511 | 529 |

- Same code, same rules. Nothing in `engine/` or the matcher changed. Only the two input files changed. The run key (`match/stats.json` → `run`) is different because the inputs are different.
- Published only after both gates passed: the people check had 0 failures (529 org names + 200 sampled rows; email 0, phone 0, representative 0, person-looking 0) and the totals reconcile to the cent (`index.json` Confirmed $3,977,248.02 + held back $50,914.15 = the matcher's $4,028,162.17).
- What moved (by PROPERTY_ID, Confirmed only): 690 properties are in both runs with the same amount; 39 left the Confirmed list ($102,225.56); 92 joined ($404,698.08). Of the 92, 34 ($168,848.71, 33 groups) are new State rows that were not in the Dec 2 file (this is `insights.json` → `newSince`); the other 58 were already in the Dec 2 file and were not Confirmed then. Of the 39 that left, 38 are still in the State file and still unpaid (35 "none", 3 "pending"), so they dropped out because the newer IRS list or the owner rows changed, not because anyone was paid. One left the State file. I did not look into why, one by one.
- Property ids from Dec 2 were read from the raw Dec 2 CSVs (3,364,790 distinct ids, same as the Dec 2 distinct count).
- Insights on the new data: "other" holders = 84.7% of cash and 77.6% of properties (the Dec 2 figures were 83.1% and 76.7%). One MS02 Commissions property is still $1,528,861.15 = 38.4% of the new headline. The finder-fee cap line is up to $397,724.80. Two property codes that were new (TR89, 68) got Spanish names in `labels-es.ts`.
- Scripts and settings added for this run: `OWED_FILE_DATE` and `OWED_IRS_DATE` (match dates, defaults Dec 2 and Nov 10), `OWED_PUBLISH_REPO` (where the publisher writes, so a trial can go into a separate folder), `scripts/pairs/export-fresh-gf.ts` (draws the fresh pairs) and `bench/score-gf.ts` (scores them once).

### Fresh accuracy check: 100 new random Confirmed pairs (Dec 17 2026)

- Draw: seed 20261217, display order seed 20261218, both written in the script before any label existed. 806 Confirmed properties were available; the exclusion list holds 596 pairs from the earlier checks (keyed by visible name, city, ZIP and EIN); the code does not report how many of them were actually in this draw's pool. 100 were drawn.
- Labels: two fresh blind Claude Sonnet reviewers (subagents, no paid API), each given ONLY names, city and ZIP, "same / different / cant_tell, never guess". **Labels are by two blind Claude reviewers, not by a person.**
- Result: right 100, wrong 0, unsure 0. The two reviewers agreed on 100 of 100 pairs. 95% lower bound on precision 96.3%.
- Read it plainly: neither reviewer found a wrong match in 100 random Confirmed pairs. Both are AI, they read only names, city and ZIP, and both said "same" for every pair, so this shows no wrong matches were visible from those fields. It cannot show whether they would have caught one. No rule was changed after seeing the result. The file was scored once (`gf-scored.json` marker).

## Insights round 2 — stats block and two new holder kinds (Dec 17, 2026, gf2)

- Schema: `lib/schema/insights.ts` (gf1, commit 929b672) gained an optional `stats` block and the holder kinds `health_plan` and `payments`. Old files still parse.
- `stats` (pipeline/insights/build.ts), from the same Confirmed, unpaid rows as everything else. A "group" is a nonprofit with cash above $0, the same groups `bySize` counts:
  `medianGroupCash` (even count: the middle two averaged, to the cent) · `meanGroupCash` = totals.cash / totals.groups to the cent (the schema check recomputes it) ·
  `groupsUnder500` = the "<100" and "100-499" size rows · `topPropertyShare` = biggest single property / totals.cash (0–1) · `topPropertyTypeLabel` = that property's type, official label.
  It is left out when no group has readable cash. On the Dec 16 file: median $1,450.00 · mean $8,166.83 · 1 group under $500 · the top property is 38.4% of the headline (Commissions).
- New keyword rules, whole words only, first match wins. Order is now: bank · insurance · payroll_vendor · government · **health_plan** (HEALTH, HEALTHCARE, MEDICAL, DENTAL, HMO, PPO) ·
  **payments** (PAYMENT(S), MERCHANT(S)) · other. The two new rules are last on purpose (found in review: first draft put them before government, so "STATE OF … DEPARTMENT OF HEALTH" would have moved from government to health_plan): they only take holders that used to be "other", so no old answer changes.
  **health_plan is broad:** it also takes hospitals, clinics and dental offices (any name with HEALTH, MEDICAL or DENTAL), not only insurers and plans. gf1: word the label as "Health plans and health care" or similar, not "Health plans". The people check (name test) now also runs on health_plan and payments holders for the top-15 list, because "JANE DOE MEDICAL" is possible. The words were written down before I looked at the "other" list, they are general words (no company names),
  and nothing was tuned to land on a number. A name with LIFE and HEALTH is insurance (insurance rule is first); one with PAYROLL and PAYMENTS is payroll_vendor; one with STATE OF and HEALTH is government.
- Before / after on the Dec 16 file (Confirmed $3,977,248.02, 782 properties): "other" holders were **84.7% of the cash and 77.6% of the properties**; now they are **36.7% of the cash ($1,458,560.48) and 65.5% of the properties (512 of 782)**.
  New rows: health_plan 85 properties / 51 groups / $1,876,680.72 (the one $1.5M property is a health-plan holder, which is most of that) · payments 10 / 8 / $34,266.97. payroll_vendor is still empty.
- Still in "other", because no general word matches: PayPal, Ford Motor Company, and most retailers and utilities. I did not add their names.
- Concentration: the health_plan row is 83% one holder and one property. Show property counts next to dollars.
- `public-data/live/insights.json` was regenerated with `--prev-ids run-dec16/prev-ids.txt --prev-date 2026-12-02`, so `newSince` is unchanged (34 properties / 33 groups / $168,848.71). Only the new kinds, the by-kind rows, topHolders kinds and `stats` differ.
- Tests: `tests/pipeline/insights/insights.test.ts` (kind rules incl. the order cases and whole-word misses; stats on the invented sample, the under-$500 edge, even-count median, no-cash case), plus the live-data check that the file on disk equals a fresh build.

## Oklahoma (second state) — built and published Dec 17, 2026 (gf2, job 030)

**Numbers (published, `public-data/live/ok/`):** Confirmed **$387,614.27 · 336 properties · 165 groups** (State file dated 2026-10-29, IRS list 2026-12-07). Likely $36,809.59 / 30 properties / 23 groups (never added in). Can't tell: 324 properties / 169 groups.
The matcher found 339 Confirmed properties / 168 groups / $391,292.68; the people check held 5 groups back (3 Confirmed properties, $3,678.41), and 391,292.68 − 3,678.41 = 387,614.27 to the cent.
**Blind check: PASS.** 100 new random Confirmed pairs (30% of the 339), two blind reviewers: **0 wrong, 99 right, 1 can't tell**; the reviewers agreed on 99 of 100; Confirmed precision 100% (Wilson low end 96.3%).
The bar was 0 wrong and at least 95 right. The draw seed (20261217, in `scripts/pairs/export-fresh-gf.ts`) was in the code before any label existed; the draw is a different pool from the California tests, so nothing was excluded twice. Labels and the private tier file are in the data folder only.
Caveat that stays: both reviewers are Claude and read only names, city and ZIP; they can share blind spots, and this checks how often Confirmed is right, not what we miss. Reviewer B said "same" for all 100, so the one can't-tell is A's alone.

- **Sources** (free, no login, downloaded Dec 17 ~7 PM PT; sizes and SHA-256 in `~/Hackathons/_data/owed/gf/ok/raw/{SOURCE.md,SHA256.txt}`): `RegularFinderFile_20261029.csv` (472,620,888 bytes) and `InsuranceFinderFile_20261029.csv` (103,037,905 bytes) from the Oklahoma portal "Unclaimed Property Data Portal" (page: "Last updated: 10/28/2026"), IRS `eo_ok.csv` (3,884,293 bytes, last-modified 7 Dec 2026). There is no written license; the cite is Oklahoma SB 999 (2025): the records are "available for public inspection".
- **File quirks.** One record per line, every field in quotes joined by `","`, with stray unescaped quotes inside some names and addresses, so DuckDB's CSV reader fails. `pipeline/load/oklahoma.ts` splits on `","`, strips the quotes, and rejects a line whose field count is wrong (0 rejected of 2,386,908 rows). The Insurance file has one extra last column (AccountNumber), dropped. It then writes the same column names the California loader reads, so the Controller rules in `pipeline/load/controller.ts` run **unchanged** (organizations only, same people filter).
- **No claim counts.** Oklahoma's file has no "claims pending / paid" columns, so every Oklahoma row has `claimState: "unknown"` (not "none"). Do not show claim-state wording on Oklahoma pages ("nobody has claimed this yet" would be a guess). The unpaid-only rule cannot be applied; the page must say "reported", not "unclaimed right now".
- **Scope is not like California's.** California's run used only the "$500 and up" band. Oklahoma's file lists properties of every size (they list `RemainingCash`, and holders may bundle items under $50), so the median group is small: median $289.30, mean $2,349.18, 109 of 165 groups under $500. Do not compare the two states' totals as if they were the same band.
- **Round totals.** The sum of `RemainingCash` over every Oklahoma property is exactly $1,148,996,000.00. It looks too round, so I checked: 1,765,614 of 2,225,339 properties have non-zero cents, and the sum comes from adding cents in code. It is a coincidence, not a rounded file. Not used in any claim.
- **Before matching:** 2,386,908 rows, 94,665 organization rows covering 94,160 properties, $102,201,476.81 reported cash in organization-owned properties (by property). Matched against 22,652 IRS Oklahoma nonprofits (counties known for 17,926, from the HUD ZIP file, the same rule as California; the rest have no county). Owners can live out of state; they are still matched on the name + address rules.
- **State parameter, one rule set.** `OWED_STATE` (default `CA`) now picks the IRS file (`eo_<state>.csv` → `irs_<state>_orgs.parquet`), the IRS state filter in `scripts/match/prepare.ts`, and the county wording ("<Name> County") in the publisher. Nothing else changed: same tiers, same Confirmed rule. With the setting left at its default, the California code paths are the same (the California loader, matcher and publisher tests pass); I did not re-run the 20-minute California match to compare bytes. One side effect: the matcher run key is a hash of `scripts/match/*.ts`, so it changed even though the California rows did not; `pipeline.json` still shows the Dec 16 key and was not rewritten.
- **Insights for Oklahoma** (`public-data/live/ok/insights.json`, same contract, `newSince` null): "other" holders 42.7% of the cash, 64.0% of the properties; the largest single property is only 3.8% of the headline (California's is 38.4%). Six property codes had no Spanish name; I wrote them in `labels-es.ts`. 12 holder names were kept out of the top list as person-looking.
- **People check on Oklahoma:** 185 organization files, all names checked, and in the test **every** property row (366), not a 200 sample: 0 failures (email 0, phone 0, representative 0, person 0, missing EIN 0, unreadable 0). No personal data is in the repo; raw files stay in `~/Hackathons/_data/owed/gf/ok/`.
- **Not done / for the next round:** no Oklahoma pages or map (gf1: `/ok`), no Oklahoma sentence in the Devpost docs (gf4), and the next State file will need a new draw (this check covers the Oct 29 file only).
- Tests: `tests/pipeline/oklahoma/` (adapter, state parameter, and the live-file checks: sums, people on every row, Confirmed totals agree across index / insights / org files to the cent, California files unchanged).


### Method page facts for the Dec 16 run (gf1, Dec 17 2026)

`components/method/facts.ts` now shows the Dec 16 State file and the Dec 7 IRS list. Each line below is copied from
`~/Hackathons/_data/owed/gf/gf2/run-dec16/` (`codex-b/controller-summary.json` for row counts; the saved HTTP headers
for dates; `stat` for bytes; `wc -l` minus the header for IRS rows). tests/method checks that the page's numbers appear here.

- State file date: December 16, 2026 (ZIP `last-modified: Wed, 16 Dec 2026 10:09:54 GMT`)
- State file downloaded: December 17, 2026 (response `date: Thu, 17 Dec 2026 18:00:01 GMT`)
- State ZIP bytes: 168,938,775 (SHA-256 `32ae4a930e87fdcc57ff230a527eecd5dba864ecd828212bc580be2986b9fac1`)
- Owner rows: 3,938,391 (`rows`)
- Unique properties: 3,397,770 (`uniqueProperties`)
- Organization-looking rows: 287,207 (`organizationRows`)
- Properties with an organization-looking row: 285,891 (`propertiesWithOrganization`)
- IRS file date: December 7, 2026 (the IRS page gives 12/08/2026 as the posting date; `last-modified: Mon, 07 Dec 2026 05:12:07 GMT`)
- IRS list downloaded: December 17, 2026 (response `date: Fri, 18 Dec 2026 01:48:18 GMT`, which is Dec 17, 5:48 PM Pacific)
- IRS file bytes: 35,547,799
- IRS rows: 205,183
