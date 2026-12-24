# Rerunning Owed on a second computer

Run on Dec 23, 2026 by an AI agent (Claude Code) on a computer with no copy of this project or its data. Nothing was copied
from the first computer: the code came from GitHub and the data from the State, the IRS and HUD (the ZIP-to-county list).

**Result: the matcher found the same 782 Confirmed properties, 487 groups with cash and $3,977,248.02.**
All 835 published matches (782 Confirmed + 53 Likely) got the same group, tier, scores and dollars. None were missing and none were new.

**This was not an exact rerun of the same input.** The State replaced its file that morning, and the Dec 16 file is no longer at the
official link. So this run used the State's Dec 23 file and the same IRS file. Exact Dec 16 rerun: **NOT RUN**.

**Update, later on Dec 23, 2026: the run key now repeats.** From commit `ff33337`, reloading the same file gives the same key; the
published Dec 16 key was made before this fix, so rerunning it should give the same rows, not the same key. Proof: [the run key fix](#the-run-key-fix).
Everything else on this page describes the first rerun, made before the fix.

## Machine and code

| | |
|---|---|
| Computer | Apple M1, 8 cores, 16 GB memory, macOS 26.4.1 |
| Tools | Node 25.9.0, npm 11.12.1, DuckDB 2.0.1 (installed for this run), tsx 4.23.16 (already in this computer's npm cache) |
| App commit | `1d84a604ee8c43df78e8540a9f4c798a12aefd23` (branch `gf`) |
| Matcher commit | `2d85c6f`, in a separate checkout, as [REPRODUCE.md](../../public-data/live/download/REPRODUCE.md) says |

## Steps

Times are wall clock. Load is the 1-minute average before and after the step, on 8 cores. Other jobs were sharing the computer the
whole time, so these times are slower than an idle computer would give.

| Step | Command | Time | Load | Result |
|---|---|---:|---|---|
| Clone | `git clone -b gf https://github.com/Vedu-2011/owed.git .` | 11 s | 10 → 10 | PASS |
| Install | `npm ci` | 19 s | 10 → 18 | PASS, with a warning: vitest 5.1.2 does not list Node 25 as supported |
| Typecheck, before any build | `npm run typecheck` | 12 s | 19 → 20 | PASS |
| Tests, README steps only | `npx vitest run`, as `--shard=1/2` and `2/2` side by side | 9 s | 18 → 24 | **FAIL**: 1,290 passed, 6 failed, 26 skipped. DuckDB was not installed, which failed 5 tests and stopped the whole `tests/bench/run.test.ts` file |
| Tests, DuckDB added | same | 11 s | 24 → 34 | **FAIL**: 1,319 passed, 1 failed, 2 skipped (problem 1 below) |
| Live build | `OWED_DATA=live npm run build` | 37 s | 33 → 31 | PASS |
| Typecheck, after the build | `npm run typecheck` | 2 s | 31 → 31 | PASS |
| Private-person scan | `npm run audit` | under 1 s | 33 → 33 | PASS, 0 problems |
| Browser tests on the live build | `npx playwright test --workers=3` | 146 s | 30 → 59 | PASS: 154 passed, 1 skipped |
| Sample site | `next dev` | not timed | | PASS: home page opens with made-up data |
| Lint (not a README step) | `npm run lint` | 28 s | 60 → 69 | **FAIL**: 16 errors, 17 warnings. All 16 errors are "Unexpected any", in docs, picture and test scripts |
| Rerun on the exact Dec 16 State file | | | | **NOT RUN**: the State no longer serves that file |
| Load the State file (Dec 23) | `node pipeline/load/controller.ts` | 11 s | 18 → 24 | PASS: 3,947,187 rows. Rows repeat exactly, but the file's hash does not (problem 9) |
| Load the IRS file | `node pipeline/orgs/load.mts` | 3 s | 24 → 24 | PASS: output identical to the first computer |
| Match | `npx --offline tsx scripts/match/run.ts` | 40 min 43 s | 24 → 128 | PASS: 61,420,444 pairs, peak 643 MiB in Node (DuckDB not counted) |
| Publish, as written | `npx --offline tsx scripts/publish/build-public-data.ts` | 4 s | 131 → 132 | **FAIL**: needs a file the guide never mentions (problem 3) |
| Publish, with that file added | same | 3 s | 117 → 116 | PASS. Making that file meant loading the State file again; same rows |
| Download pack, as written | `npx --offline tsx scripts/download/build.ts` | 2 s | 132 → 132 | **FAIL**: the script does not exist at `2d85c6f` (problem 4) |
| Download pack, script from the app commit | same, with `--live` and `--out` | 3 s | 128 → 128 | PASS |
| Hash list | `scripts/download/seal.ts` | | | **NOT RUN**: it also hashes the hand-written docs. I compared the data files directly |
| Committed download files against their own hash list | `shasum -a 256 -c SHA256SUMS.txt` | under 1 s | | PASS, 7 of 7 |

No keys or paid calls were needed.

## Fingerprints (SHA-256)

| Item | Committed / first computer | This computer | Same? |
|---|---|---|---|
| **Matcher run key** | `e3eea5f42495` | `bf59ce063c7b` | No, and it cannot be: newer State file, and problem 9 |
| `eo_ca.csv` (IRS input) | `69543ad800c718db…` | `69543ad800c718db…` | **Yes** |
| `irs_ca_orgs.parquet` | `34139549a7370032…` | `34139549a7370032…` | **Yes** |
| `controller_orgs.parquet` | `bb4a487bc5a22498…` | `a8f6f987dfbae954…` | No: newer State file, and problem 9 |
| `groups.csv` | `d95d9d5719fccc9e…` | `d95d9d5719fccc9e…` | **Yes** |
| `likely.csv` | `d5628d52ec16e4b1…` | `d5628d52ec16e4b1…` | **Yes** |
| `confirmed.csv` | `448ad4ace81d445a…` | `1eeef3ac7665ba2b…` | No: 8 cells differ, listed next |

The only differences in `confirmed.csv` are 8 of its 782 `claim_status` cells: "pending" in the committed file, "none" here. That
column comes from the State's claim counts, not from the matcher. The published group, place, index and search files differ only in
those 8 statuses and the file date. `stats.json` also differs, because the State's file grew: 3,405,632 properties read (was 3,397,770),
61,420,444 pairs (was 61,369,488), and new totals for organization-looking money.
`insights.json` and `pipeline.json` were not rebuilt: publish drops them, and the guide has no step to make them again.

The State ZIP used here: 169,320,600 bytes, `Last-Modified: Wed, 23 Dec 2026 10:12:17 GMT`,
SHA-256 `1716d307e68f4200e41808f596122b1d750a46e82d02c2527f8ec3a900218d0f`.
I set `OWED_FILE_DATE=2026-12-23` so the output carries the right date.

## Problems a stranger would hit

1. **One test fails on any computer without the author's private research notes.** In `tests/check/rules.test.ts`, "every URL and quote is in
   the research notes" should skip when the notes are missing. It joins three empty strings with line breaks, gets two characters,
   and decides the notes exist.
2. **The README does not mention DuckDB.** Without it, 5 tests and one whole test file fail, and the data rerun cannot start. The install command
   (`uv tool install duckdb-cli==2.0.1`) is only in `docs/DATA-NOTES.md`. The README also gives no Node version.
3. **Publish needs `$DATA_DIR/codex-b/controller-summary.json`.** REPRODUCE.md never says so. Saving the State loader's printed output
   under that name works. Without it, the group files are written and then the command fails.
4. **REPRODUCE.md step 5 cannot work as written.** It says to check out `2d85c6f`, but `scripts/download/` was added later.
5. **`npx --offline tsx` needs tsx already cached.** It is not in `package.json`. With an empty npm cache the command fails.
6. **The Dec 16 State file cannot be downloaded any more,** so nobody can start from the published input using the official link.
7. **`npx playwright test` needs a server already running** (port 3000, or set `BASE_URL`) and Playwright's browsers installed.
   The README says neither. Both the site and the test command also need `OWED_DATA=live`. (All fixed in the README on Dec 23.)
8. REPRODUCE.md gives the match time as both "about 25 minutes" and "about 28 minutes".
9. **The published run key cannot be reproduced, even with the right input.** The State loader saves its rows in no fixed order, so the
   file's hash changes every time. Four loads of the same Dec 23 file gave four different hashes. Three of those files were
   compared row by row and had 0 differences. The run key hashes that file, so it changes too, while the answers do not.
   **Fixed in `ff33337`**, see the next section.

Problems 1, 2 and 7 were also fixed later that day: the test now skips without the notes, and the README names Node, DuckDB and the running server.

## The run key fix

The State loader now sorts its rows by every column before saving them. Tested on the same computer with the same Dec 23 State file
(ZIP hash above) and DuckDB 2.0.1:

| Loader | Loads | `controller_orgs.parquet` SHA-256 |
|---|---:|---|
| Before the fix | 2 | two different hashes: `0ea0f207d87c3bd5…`, `04db3a36e18b14bc…` |
| From `ff33337` | 5 | the same hash all five times: `003092abf361856952e9183c97ba18f2d931d7d72738ab913ddd0e210a9979ed` |

- Two of the five loads were plain repeats. One read the four State CSVs in reverse order, one used 3 threads and one used 1 thread.
- The fix changes only the order. Old and new files both have 287,482 rows, with 0 differences in either direction, repeats counted.
- The IRS loader needed no change: two loads gave the published hash `34139549a7370032…` both times.
- Run key for these two files with the matcher code at `ff33337`: `dece24869d1e`, the same for two separate loads. I started the
  matcher only far enough to make its key, so **the 40-minute match was not rerun after the fix**.
- A test (`tests/pipeline/load/controller.test.ts`) loads made-up rows twice, then shuffled, and needs identical files. It fails on the old loader.
- Use the same DuckDB version. Another version may save the same rows as different bytes, which changes the key.
- The key also covers the matcher code, so a later change to `engine/` or `scripts/match/` changes it too.
- [REPRODUCE.md](../../public-data/live/download/REPRODUCE.md) uses the older commit `2d85c6f`, which does not have this fix. Its advice,
  same rows but not the same key, is still right.

## What this does not prove

- It is not a same-input rerun, so it does not show that two computers give identical output from identical State data.
- It shows the matcher gives the same published answer on another computer. It does not show the matches are right; that is
  [VALIDATION.md](../../public-data/live/download/VALIDATION.md).
- The accuracy and recall checks were not rerun.
