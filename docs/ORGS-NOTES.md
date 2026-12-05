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
