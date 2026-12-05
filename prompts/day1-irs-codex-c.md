# Owed day 1 — Owed 6 — IRS CHARITY LIST (lane codex-c) — Codex — $0
Planner, Sat Dec 5, 2026, 2:40 PM PT. First read "~/Hackathons/BUILD 4 ALL/prompts/_owed-rules.md" and follow it.
Your folder: ~/Hackathons/_worktrees/build-4-all--codex-c (empty until BOARD says "owed lanes ready"; draft in ~/Hackathons/_data/owed/codex-c/).
GOAL: every California tax-exempt organization from the IRS file, cleaned into the Org contract, with a "kind" set by code.

1. DOWNLOAD (start now): the California EO BMF CSV from the IRS page in docs/SOURCES.md into DATA_DIR/raw/. Note URL, posting date,
   size, row count. Header vs the field table in SOURCES.md (post any difference on BOARD). CHECK: every STATE is CA (count others).
2. LOAD (DuckDB → DATA_DIR/parquet/irs_ca_orgs.parquet): map to the Org contract. Keep raw codes beside mapped values.
   NEVER keep or publish ICO (it's a contact person). SORT_NAME → altName.
3. KIND (code only): pta / school_support / food / health / youth / faith / other from the NTEE code and documented name words.
   Use only code meanings from the IRS's own documents (the EO BMF information sheet in SOURCES.md, or the NTEE list it points to;
   add any new link to BOARD for Owed 2 to put in SOURCES.md). Write the mapping table in docs/ORGS-NOTES.md.
   CHECK: counts per kind; 20 random rows spot-checked by code rules (print kind + NTEE code only, no names in logs).
4. COUNTY: only if an official public ZIP→county or city→county source exists — find it, post the link on BOARD, else county = null
   and say so. Never guess.
5. REPO (after "owed lanes ready"): pipeline/orgs + tests/pipeline/orgs on MADE-UP rows (ICO dropped, kind rules, odd values).
   docs/ORGS-NOTES.md. GATE from the rules file, merge into next. BOARD: rows, rows per kind, file date. Handoff.
DONE WHEN: IRS file + Parquet in DATA_DIR · kinds counted · pipeline/orgs + tests on next · handoff.
