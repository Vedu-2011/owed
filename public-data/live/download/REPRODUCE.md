# Owed research download: how to reproduce it

Everything here can be rebuilt from the State's and the IRS's public files. Nothing private is needed. This file lists the input files (size and SHA-256), the commands, the run key, and the two-run check. Run on a MacBook, Node 26, DuckDB, about 25 minutes for the match.

## 1. Inputs (exact files used)

| File | Source | Date | Bytes | SHA-256 |
|---|---|---|---:|---|
| `04_From_500_To_Beyond.zip` | <https://claimit.ca.gov/upd-property-records/04_From_500_To_Beyond.zip> (page <https://sco.ca.gov/upd_download_property_records.html>) | State file 2026-12-16 (`Last-Modified: Wed, 16 Dec 2026 10:09:54 GMT`), downloaded Dec 17, 2026 | 168,938,775 | `32ae4a930e87fdcc57ff230a527eecd5dba864ecd828212bc580be2986b9fac1` |
| `From_500_To_Beyond_1_of_4.csv` | inside the ZIP | same | 279,585,819 | `db78c926aa0faf8b09f720488a458855ebf086df21619566d5879577302c1c4d` |
| `From_500_To_Beyond_2_of_4.csv` | inside the ZIP | same | 259,713,683 | `346553fd169924d60872c56dd0c7a668f67329a22009ae1e718f31f5c84b91f7` |
| `From_500_To_Beyond_3_of_4.csv` | inside the ZIP | same | 260,847,824 | `7cf0170282d62cf94c2af21bfe5c229f0dd5b743d148ceede847f5ff72efcc3b` |
| `From_500_To_Beyond_4_of_4.csv` | inside the ZIP | same | 240,198,956 | `1352a1c43808b5829b41df3003f99f60358f681db64585b1c4433ceb719469e1` |
| `eo_ca.csv` | <https://www.irs.gov/pub/irs-soi/eo_ca.csv> | IRS file 2026-12-07 (`Last-Modified: Mon, 07 Dec 2026 05:12:07 GMT`) | 35,547,799 | `69543ad800c718db67bc168ccdb8209d8972efd7186fc821279eb1c771975e56` |
| `hud-fha-zip.txt` (ZIP to county, used only for the `county` column) | <https://apps.hud.gov/pub/chums/ZIP.txt> | downloaded Dec 17, 2026 | 3,497,202 | `b98da13ce8b902af135039642a22dc6d7f93e7d66ae4d6a9bc842779bd6822b6` |
| `upd_naupa_II_codes_dormancy_periods.pdf` (property type labels) | <https://www.sco.ca.gov/Files-UPD/upd_naupa_II_codes_dormancy_periods.pdf> | opened Dec 17, 2026 | not recorded | not recorded |

The State and the IRS replace these files often. If a file now has a different hash, you have a newer snapshot and will get different numbers; that is expected. The two hashes you must match for the same numbers are the State CSVs and `eo_ca.csv`.

## 2. Code and run key

- Code: this repo. The matcher run of the published numbers was made at commit **`2d85c6f`** (Dec 17, 2026, "fresh-file support"). Check out that commit to get the same rows. Do not expect the same run key: the State loader saves its rows in no fixed order, so the Parquet file's hash, and the run key made from it, can change between loads while the rows stay the same.
- **Run key `e3eea5f42495`** (full: `e3eea5f42495fe217237cdc684cc8bb6934bfca5ac980a042185fe61450dc87f`). It is the SHA-256 of every `.ts` file in `engine/` and `scripts/match/` plus the two input Parquet files (`controller_orgs.parquet`, `irs_ca_orgs.parquet`), in sorted order (`runKey()` in `scripts/match/run.ts`).
  I recomputed it from git for this report: commit `2d85c6f` + the Dec 16 Parquet files give `e3eea5f42495`. The later commit `ebfc9be` (adds the `OWED_STATE` setting for Oklahoma) gives a **different** key, `4916aa1c15e1`, because the key hashes the matcher source files. The California rows were not re-run after that change, so the claim "same rows" for later commits is untested; use `2d85c6f` to get the same rows.
- Parquet inputs of that run: `controller_orgs.parquet` SHA-256 `bb4a487bc5a224984516c83fc21f59897928d5ab0c2c84222b9522aee4eef532`, `irs_ca_orgs.parquet` SHA-256 `34139549a73700323af3ada654f01739dbc5f760adc19220b0de2187cd34f1ff`.

## 3. Commands

Set a data folder outside the repo. `DATA_DIR` must be an absolute path.

```
git checkout 2d85c6f
export DATA_DIR="$HOME/owed-data"          # absolute path, outside the repo
export OWED_FILE_DATE=2026-12-16 OWED_IRS_DATE=2026-12-07
mkdir -p "$DATA_DIR/raw"
# put the four State CSVs, eo_ca.csv and hud-fha-zip.txt in $DATA_DIR/raw/ (check them against section 1 with shasum -a 256)

# 1. State file -> organizations only (counts printed, no names)
node pipeline/load/controller.ts
# 2. IRS file -> nonprofits  (set IRS_EXPECTED_SHA256 to the eo_ca.csv hash above, or the loader refuses a changed file)
IRS_EXPECTED_SHA256=69543ad800c718db67bc168ccdb8209d8972efd7186fc821279eb1c771975e56 node pipeline/orgs/load.mts
# 3. Match (about 28 minutes, 16 shards, peak 553 MiB). Prints a run key; yours can differ.
npx --offline tsx scripts/match/run.ts
# 4. Publish the site files (people check inside; refuses to write if it fails)
npx --offline tsx scripts/publish/build-public-data.ts
# 5. The research download pack, then the hashes list LAST
npx --offline tsx scripts/download/build.ts
npx --offline tsx scripts/download/seal.ts
cd public-data/live/download && shasum -a 256 -c SHA256SUMS.txt
```

Step 5 fails (exit 1) unless the people check finds 0 problems in every CSV and the CSV cash and row counts equal `public-data/live/index.json` to the cent. `npm test` also checks this (`tests/pipeline/download/download.test.ts`).

The accuracy and recall checks (`VALIDATION.md`) use fixed random seeds written in the scripts (`scripts/pairs/export-fresh-gf.ts`, `scripts/recall/draw.ts`, `scripts/recall/estimate.ts`). The labels came from AI reviewers, so they cannot be re-made byte for byte; the draws, the scoring and the sensitivity table can.

## 4. Expected results (what you should see)

| Number | Value |
|---|---|
| Rows in the State "$500 and up" files | 3,938,391 (3,397,770 distinct properties) |
| Rows that look like an organization | 287,207 (287,063 owner rows matched) |
| IRS California organizations | 205,183 |
| Pairs scored | 61,369,488 |
| Matcher tiers (rows) | Confirmed 806 ($4,028,162.17) · Likely 56 · Can't tell 253,574 |
| Held back by the people check | 21 groups, 24 Confirmed properties, $50,914.15 |
| **Published Confirmed** | **782 properties, 493 groups (487 with cash), $3,977,248.02** |
| Published Likely | 53 properties, $228,480.99 (never added into the headline) |
| Download files | `confirmed.csv` 782 rows, `likely.csv` 53 rows, `groups.csv` 529 rows |

## 5. Two-run check (same code, same inputs, run twice)

The matcher was run twice from scratch on the same inputs and the same code (first run 1,686.5 s, second run 814.6 s, in separate folders). Both runs print the same run key.

I re-checked it on Dec 18, 2026 with DuckDB, comparing every column of `match/matches.parquet` from both runs in both directions (`EXCEPT`):

| | Rows |
|---|---:|
| First run | 254,436 |
| Second run | 254,436 |
| In the first run only | 0 |
| In the second run only | 0 |

The command:
```
duckdb -c "select (select count(*) from (select * from 'RUN1/match/matches.parquet' except select * from 'RUN2/match/matches.parquet')) a_not_b, (select count(*) from (select * from 'RUN2/match/matches.parquet' except select * from 'RUN1/match/matches.parquet')) b_not_a"
```
Both must print 0. The two files are not compared byte for byte (Parquet files can differ in layout), they are compared row by row.

## 6. What this does not prove

- It shows the same code gives the same rows from the same files. It does not show the matches are right; that is `VALIDATION.md`.
- The site files were published from run 1.
- Two runs on one MacBook are not two different computers.
