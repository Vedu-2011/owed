# Owed day 1 — Owed 5 — STATE CONTROLLER FILE (lane codex-b) — Codex — $0
Planner, Sat Dec 5, 2026, 2:40 PM PT. First read "~/Hackathons/BUILD 4 ALL/prompts/_owed-rules.md" and follow it.
Your folder: ~/Hackathons/_worktrees/build-4-all--codex-b (empty until BOARD says "owed lanes ready"; draft in ~/Hackathons/_data/owed/codex-b/).
GOAL: the State Controller's unclaimed-property file on the MacBook, its real columns known, loaded, and counted.

1. DOWNLOAD (start now): from the download page in docs/SOURCES.md take the "$500 and up" CSV ONLY (not "all properties") into
   DATA_DIR/raw/. Note URL, time, size, row count.
2. HEADER: write the exact header (every column, in order) to DATA_DIR/codex-b/header.txt and post the column NAMES (no data rows)
   on BOARD at once — the engine and lead need them. Map columns to the Property contract (ARCHITECTURE). Missing → null, say so.
   Never invent a column. Answer on BOARD: owner street / city / ZIP columns? any claim-status column (for "claims started")?
   CHECK: DuckDB row count vs `wc -l` minus header; explain any difference.
3. LOAD + COUNT (DuckDB → Parquet in DATA_DIR/parquet/): total rows, total cash $, rows whose owner looks like an organization
   (list the words you used: INC, FOUNDATION, PTA, ASSN, CHURCH, SCHOOL …) vs not, and $ in each. Write
   DATA_DIR/parquet/controller_orgs.parquet with org-looking rows only (people dropped at load). Counts only for people — never names.
4. REPO (after "owed lanes ready"): scripts → pipeline/load (and an empty pipeline/watch plan for Thursday's refresh); tests in
   tests/pipeline/load on MADE-UP rows: a person-looking owner is dropped, a "c/o" person is cut, empty/odd values don't crash.
   docs/DATA-NOTES.md: source, date, size, header, mapping, counts, what's missing.
5. GATE from the rules file, merge into next. BOARD line with file date, rows, org-looking rows + $, people rows (count only),
   claim-status yes/no. Handoff.
DONE WHEN: file + header + Parquet in DATA_DIR · counts on BOARD · pipeline/load + tests on next · handoff.
