# California IRS organization extract

## Input snapshot

| Item | Observed |
|---|---|
| Source CSV | [IRS California EO BMF](https://www.irs.gov/pub/irs-soi/eo_ca.csv) |
| IRS posting date | November 10, 2026, on the [EO BMF listing](https://www.irs.gov/charities-non-profits/exempt-organizations-business-master-file-extract-eo-bmf) |
| Download | December 5, 2026 |
| Size | 35,463,724 bytes |
| SHA-256 | `52150fcd43fa8755e102ce9e8619a7875ff0ee1c961c328291e46212db048677` |
| Data rows | 204,755, all with `STATE=CA` |
| Header | All 28 fields match the [January 2026 IRS information sheet](https://www.irs.gov/pub/foia/ig/tege/eo-info.pdf) in name and order |

The statewide CSV is an IRS snapshot of exempt organizations with California filing addresses. It lives outside the repository at `$DATA_DIR/raw/eo_ca.csv`.

## Kind rules

The `kind` column is an Owed category. The IRS supplies the NTEE codes, whose core and family meanings come from the [January 2026 EO BMF information sheet, pp. 14–25](https://www.irs.gov/pub/foia/ig/tege/eo-info.pdf#page=14). The loader compares a trimmed uppercase core after dropping an optional fourth character. Missing, malformed, and `Z` codes permit the broadest name fallback. The same rule checks the primary and alternate names independently, ignoring case and punctuation.

| Priority | Kind | Rule |
|---|---|---|
| 1 | `pta` | `B94`, the IRS parent/teacher group code. |
| 2 | `food` | `K30`, `K31`, `K34`, `K35`, `K36`, `K40` cover food programs, food banks and pantries, meal programs, soup kitchens, and nutrition. Agriculture has its own codes. |
| 3 | `health` | Families `E`, `F`, `G`, `H` cover health care, mental health, medical disciplines, and medical research. |
| 4 | `youth` | Family `O` covers youth development. General recreation and sports alone do not qualify. |
| 5 | `faith` | Family `X` covers religion. |
| 6 | `pta` | With missing, malformed, `Z`, `B`, or `N` codes, look for PTA, PTSA, or parent teacher (optionally student) followed by association, organization, group, or a listed short form. PTO needs a school word on the same name line. Spaced letter forms also count. |
| 7 | `school_support` | With those same codes, look for school, schools, elementary, or K–12 plus booster, foundation, support, friends of, or a listed short form on the same line. `B11`, `B12`, `B19`, and `B82` also qualify with a school word alone because those codes already describe education support, fundraising, or scholarships. |
| 8 | `food`, `health`, `youth`, `faith` | With missing, malformed, or `Z` codes, look in order for food bank, food pantry, soup kitchen, free clinic, community health clinic, medical clinic, youth development, youth mentoring, youth center, church, synagogue, mosque, or congregation. |
| 9 | `other` | Everything else stays in the extract with this label. |

The code classifies the registry only. The current tax status, property matches, and whether an organization belongs in a public result require their own checks.

| Kind | Records |
|---|---:|
| `pta` | 4,914 |
| `school_support` | 1,385 |
| `food` | 1,201 |
| `health` | 10,181 |
| `youth` | 5,781 |
| `faith` | 34,350 |
| `other` | 146,943 |
| Total | 204,755 |

A fixed-seed hash of each EIN selects 20 rows across the whole file. The loader checks the stored kind against the code rule and prints only the kind and NTEE code for those rows. All 20 passed on this snapshot.

## County

The public HUD FHA file lists ZIP, state, county code, and county name. The download returned a July 3, 2021 HTTP Last-Modified date and contained 64,763 records. The loader uses the five-digit ZIP only when every record for that ZIP in the national file agrees on one California county. Missing ZIPs, cross-state rows, and multiple counties leave `county` null. This is a county lookup for a filing ZIP from a dated public source. HUD warns that ZIPs can cross jurisdictions. [File layout](https://apps.hud.gov/pub/chums/file_layouts.html#Zipcode) · [Download](https://apps.hud.gov/pub/chums/ZIP.txt) · [HUD-USPS documentation](https://www.huduser.gov/portal/datasets/usps_crosswalk.html)

The November IRS snapshot has 188,411 records with a county and 16,344 with a null county. Keep both groups in statewide totals.

## Rebuild and check

Use Node with native TypeScript stripping and the local DuckDB CLI 2.0.1. Skip the download commands if the verified files are already in the shared `DATA_DIR`.

```sh
(
  set -eu
  export DATA_DIR="$HOME/Hackathons/_data/owed"
  umask 077
  mkdir -p "$DATA_DIR/raw"
  irs_download=$(mktemp "$DATA_DIR/raw/.eo_ca.XXXXXX")
  curl --fail --location --output "$irs_download" https://www.irs.gov/pub/irs-soi/eo_ca.csv
  printf '%s  %s\n' 52150fcd43fa8755e102ce9e8619a7875ff0ee1c961c328291e46212db048677 "$irs_download" | shasum -a 256 -c -
  mv "$irs_download" "$DATA_DIR/raw/eo_ca.csv"
  hud_download=$(mktemp "$DATA_DIR/raw/.hud-fha-zip.XXXXXX")
  curl --fail --location --output "$hud_download" https://apps.hud.gov/pub/chums/ZIP.txt
  mv "$hud_download" "$DATA_DIR/raw/hud-fha-zip.txt"
  node pipeline/orgs/load.mts
  npm test -- tests/pipeline/orgs
)
```

Set `DUCKDB_BIN` to the CLI's full path when `duckdb` is outside `PATH`. For a newer complete IRS file, verify the posting date and download, record the new checksum, and set `IRS_EXPECTED_SHA256` before loading. The loader checks the checksum, header, row count, distinct EIN count, and state values. DuckDB projects an allowlist before the TypeScript mapping receives each record. `ICO` and the financial amount fields are excluded from that projection. The original download still contains the original IRS fields and stays in the local raw folder.

The output at `$DATA_DIR/parquet/irs_ca_orgs.parquet` contains the eight `Org` fields plus `STATE`, `zip_raw`, and the original IRS codes as text columns. Blank alternate names map to null. The loader removes explicit `C/O` and `ATTN` markers and their suffixes from names and streets. It also removes spelled-out care-of and attention markers from the street and alternate name. The normalized ZIP contains five digits while `zip_raw` retains the value as filed. The loader replaces the output after the full copy and checks complete. Raw and Parquet files stay outside git.
