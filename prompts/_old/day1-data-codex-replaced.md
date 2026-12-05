# Owed day 1 — DATA lane (claude-b lane, run by Codex in Tab 4) — $0
Planner (new Owed chat), Sat Dec 5, 2026, 2:25 PM PT. BUILD 4 ALL building opened Dec 5 9:00 AM PST (re-checked live today).

GOAL: get the two real public files onto the MacBook, learn their real columns, load them, and count what's there.

READ FIRST: ~/Hackathons/CLAUDE.md · "~/Hackathons/BUILD 4 ALL/CLAUDE.md" · its AGENTS.md, docs/ARCHITECTURE.md, docs/SETUP.md,
docs/SOURCES.md, docs/MATCHING-SPEC.md · _coord/BOARD.md · _coord/CONTROL.md.
YOUR TAB STARTED IN A GENHACKS WORKTREE. Do NOT touch any GenHacks / By the Book file.
YOU OWN: pipeline/ (load, orgs, watch) · tests/pipeline/ · public-data/live/places/ · docs/DATA-NOTES.md.
NOT yours: app/ components/ lib/ (read lib/schema only) engine/ bench/ scripts/ tests/engine/ shared files (package.json, lockfile —
if you need a package, write it on BOARD for the lead to add). No dev server (check with build + tests). Add your BOARD row first.
DATA_DIR = ~/Hackathons/_data/owed (exists). Raw files, Parquet and draft scripts live ONLY there, never in the repo.
After EVERY step: check CONTROL.md, commit/push when in the repo, one line in
_coord/handoffs/2026-12-05--build-4-all--codex--day1-data.PROGRESS.md.

Steps 1–3 need no repo — START NOW (draft scripts in DATA_DIR/scripts).
1. CONTROLLER FILE: from the download page in docs/SOURCES.md take the "$500 and up" CSV ONLY (not "all properties"). Save to
   DATA_DIR/raw/. Note URL, download time, size, row count. Write the exact HEADER (every column, in order) to
   DATA_DIR/notes/header-controller.txt and post the column names (names only, no data rows) on BOARD as soon as you have them —
   the engine lane needs them. Map columns to the Property contract (ARCHITECTURE). Missing column → null, say so. Do not invent
   columns. Also say: is there any claim-status column (needed for "claims started")? Owner address columns (street/city/ZIP)?
   CHECK: row count from DuckDB equals `wc -l` minus header (explain any difference, e.g. quoted newlines).
2. IRS FILE: the California EO BMF CSV (link from the IRS page in SOURCES.md). Header vs the field table in SOURCES.md, row
   count, posting date. CHECK: every STATE value is CA (count any that aren't).
3. LOAD + COUNT with DuckDB → Parquet in DATA_DIR/parquet/. Counts: total rows, total $ (cash only), rows whose owner looks like an
   organization (INC, FOUNDATION, PTA, ASSN, CHURCH, SCHOOL … — list the words you used) vs not, and $ in each.
   PEOPLE RULE: the raw file has private people. It may sit in DATA_DIR (local only). A person's name or row NEVER goes into the
   repo, tests, public-data, logs, BOARD, handoffs or chat. The org-only Parquet you hand to the engine drops people at load.
4. WHEN BOARD SAYS "owed repo ready": `bash ~/Hackathons/_coord/new-lane.sh "BUILD 4 ALL" claude-b feat/data-day1 next`
   (worktree _worktrees/build-4-all--claude-b). Move the scripts into pipeline/load and pipeline/orgs; tests in tests/pipeline on
   MADE-UP rows only, including: a person-looking owner is dropped; a "c/o" person is cut; empty/odd values don't crash.
   docs/DATA-NOTES.md: sources, dates, sizes, headers, mapping, counts, what's missing. Gate: typecheck → vitest → next build →
   `codex review --base next` (MAX 3 rounds) → MAIN LOCK → merge into next → push → release lock. Never merge to main.
5. BOARD line: file dates, row counts, org-looking rows + $, people-looking rows (count only), claim-status column yes/no.

DONE WHEN: both files in DATA_DIR/raw with dates · headers written · Parquet loaded · counts on BOARD · pipeline code + tests
merged into next · handoff saved with PASS/FAIL/NOT RUN.
NEVER: real names in code/tests (made-up only) · paid API calls · contacting anyone · downloading "all properties" today.
STANDING RULE: never stop to wait for an answer — questions go on BOARD, take the safest undoable choice. Stop only for deleting
data, spending money, or another lane's files. Handoff: _coord/handoffs/2026-12-05-HHMM--build-4-all--codex--day1-data.md.
