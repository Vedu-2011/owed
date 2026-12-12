# Owed day 2 — Owed 5 — finish loader, money meaning, people check, Thursday watch (lane codex-b) — Codex — $0
Planner, Sat Dec 5, 2026, 5:35 PM PT. Read "~/Hackathons/BUILD 4 ALL/prompts/_owed-rules.md" and "prompts/day2-decisions.md" first.
Folder: ~/Hackathons/_worktrees/build-4-all--codex-b.
1. FINISH DAY 1: read your PROGRESS file + `git log`, push your branch, finish the gate (max 3 review rounds), merge into next.
2. MONEY MEANING: look for an official State definition of CASH_REPORTED and CURRENT_CASH_BALANCE (download page, ClaimIt help,
   State Controller pages; official sources only, link + date). Also measure in the data: how they differ (by property type,
   paid vs unpaid). Write docs/DATA-NOTES.md "Money fields". Don't change what the site shows — post findings on BOARD.
3. PEOPLE CHECK (pipeline/audit): a script that reads public-data/live (when Owed 6 publishes it) and checks a random 200 rows +
   every row: owner matches an IRS org at Confirmed/Likely, no row without an EIN, no person-looking owner, no emails/phones.
   Exit code ≠ 0 on any failure; output counts only. Tests on made-up rows. Wire it into `npm run audit` via a BOARD ask to the lead.
4. THURSDAY WATCH (pipeline/watch): compare a new weekly file to the Dec 2 snapshot by PROPERTY_ID: new pending claims, new
   paid claims, gone. Output counts + per-matched-org changes into DATA_DIR/watch/. Test on two made-up snapshots.
5. GATE → merge into next. BOARD line + handoff.
