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
| `ownerName` | `OWNER_NAME` after whitespace cleanup and removal of explicit care-of or attention text. |
| `ownerStreet` | First usable numbered delivery address or PO box from `OWNER_STREET_1` through `OWNER_STREET_3`. Missing or unrecognized forms become `null`. Extra address lines may contain people’s names. |
| `ownerCity` | `OWNER_CITY`, or `null` when blank or screened out. |
| `ownerZip` | `OWNER_ZIP` preserved as text when ZIP-shaped and the country field is blank or indicates the U.S. Otherwise `null`. Leading zeros stay. |
| `amount` | `CASH_REPORTED` in dollars as exact decimal cents. Blank, invalid, or zero cash on a recognized shares, securities, or safe-deposit record becomes `null`. Positive cash stays even on a record with shares. |
| `type`, `holder` | `PROPERTY_TYPE`, `HOLDER_NAME`. Empty or screened values become empty strings per the contract. Holder care-of and attention text is removed. |
| `reportedOn` | `null`. The file has no report date per property. |
| `claimState` | `NUMBER_OF_PAID_CLAIMS` and `NUMBER_OF_PENDING_CLAIMS`. Positive paid count takes precedence, followed by positive pending. Two zeros become `none`. Insufficient values become `unknown`. |

The export has no claim event date. Pending and paid counts describe a snapshot. A missing property in the next snapshot could reflect a claim, a correction, or a change in reporting band. See [the Thursday plan](../pipeline/watch/README.md).

`OWNER_STATE` exists in the raw export. The current Property contract has no field for it. Country is used only to screen ZIPs. The securities name, share count, owner count, holder address and CUSIP stay out of Parquet. The share count is used to recognize noncash records. Raw data stays on the MacBook.

## Counts and reported cash

| Owner rows | Rows | Sum of `CASH_REPORTED` across rows |
|---|---:|---:|
| All | 3,898,892 | $9,356,671,120.25 |
| Organization-looking | 284,440 | $866,536,177.64 |
| Excluded, including person-looking and ambiguous rows | 3,614,452 | $8,490,134,942.61 |

The row sums include repeated cash on shared properties. Use the distinct property totals when quoting dollars.

| Distinct property IDs | IDs | `CASH_REPORTED` counted once per property |
|---|---:|---:|
| All | 3,364,790 | $7,696,134,910.23 |
| At least one organization-looking owner row | 283,143 | $860,250,364.98 |
| No organization-looking owner rows | 3,081,647 | $6,835,884,545.25 |

485,081 IDs appeared on multiple rows. Cash reported, current cash balance and both claim counts agreed across all rows sharing an ID. Of the organization-looking IDs, 18,896 also had excluded owner rows. These IDs are counted once in the group with an organization-looking row. 1,003 IDs had more than one candidate organization name. Keep those candidate rows through IRS matching and count each property ID once when adding up money. The exact sum of the separate `CURRENT_CASH_BALANCE` field was $9,549,857,915.35 across all distinct IDs. The loader uses the reported-cash field for the Property contract and for the cash breakdown above.

The first pass looks for whole words or phrases such as `FOUNDATION`, `FNDN`, `ASSOCIATION`, `ASSN`, `ASSOC`, `PTA`, `PTSA`, `PTO`, `BOOSTER(S)`, `MINISTRY`, `SOCIETY`, `NONPROFIT`, `COOPERATIVE`, `COUNCIL`, `COMMITTEE`, `GUILD`, `SYNAGOGUE`, `MOSQUE`, `UNIVERSITY`, `COLLEGE`, `HOSPITAL`, `FOOD BANK`, and recognizable `CHURCH` and `SCHOOL` phrases. It also accepts suffixes such as `INC`, `CORP`, `LLC`, `LLP`, `LTD`, `COMPANY` and `CO`. An ambiguous leading care-of entry is dropped. The candidate pool includes businesses and can miss charities without recognizable words. IRS matching and the matching gates come before publication or any charity total.

A readback of the local Parquet counted 284,440 rows and 283,143 distinct IDs. Among the rows, 35,538 had missing street values, 19,889 had missing city values, and 10,563 had missing ZIP values. The output had no blank owner names or explicit care-of or attention markers in the checked text fields.

## Run locally

Use Node 22.18 or later and the DuckDB CLI. This run used DuckDB 2.0.1. Install the CLI with `uv tool install duckdb-cli==2.0.1` or point `DUCKDB_BIN` at an installed binary.

1. Download and extract the four CSV parts to `$DATA_DIR/raw/`.
2. Run `DATA_DIR=~/Hackathons/_data/owed node pipeline/load/controller.ts` from the repo. It prints only aggregate counts and writes `$DATA_DIR/parquet/controller_orgs.parquet` on success.
3. Read `amount` as decimal for money arithmetic. For the JSON Property contract, cast it in DuckDB with `amount::DOUBLE AS amount`. DuckDB CLI JSON represents a DECIMAL as a string.
4. Run `REQUIRE_CONTROLLER_DUCKDB=1 npm test -- tests/pipeline/load/controller.test.ts` to exercise the load and Parquet readback with made-up rows.
