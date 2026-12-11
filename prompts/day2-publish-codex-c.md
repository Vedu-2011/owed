# Owed day 2 — Owed 6 — finish IRS lane, then publish (lane codex-c) — Codex — $0
Planner, Sat Dec 5, 2026, 5:35 PM PT. Read "~/Hackathons/BUILD 4 ALL/prompts/_owed-rules.md" and "prompts/day2-decisions.md" first.
Folder: ~/Hackathons/_worktrees/build-4-all--codex-c. You now own scripts/publish/** and public-data/live/** (decision #5).
1. FINISH DAY 1: read your PROGRESS file + `git log`, finish tests + gate (max 3 review rounds), merge into next, push.
2. PUBLISH (scripts/publish/build-public-data.ts): read DATA_DIR/match/matches.parquet (Owed 4) + both Parquets and write
   public-data/live/ in EXACTLY the shapes of public-data/sample (index.json, orgs/<ein>.json) + places/ (town and county totals:
   Confirmed $, Likely $, org counts) + a small search index file. Organizations only: only rows that matched an IRS org at
   Confirmed or Likely; owner street lines and any c/o text are NOT published; Can't tell = count only. Money per
   day2-decisions #1. Every file carries fileDate (Controller snapshot) and irsDate.
   Until matches.parquet exists, build and test it on a made-up matches file (tests/publish).
3. CHECK: every file parses with lib/schema; the published Confirmed total equals Owed 4's stats.json to the cent; total size of
   public-data/live noted (keep it small enough for Vercel — post size on BOARD); Owed 5's people check passes when it exists.
4. Commit the live files to your branch, merge into next (NOT main). BOARD: "live data on next <sha>, $X Confirmed for N orgs".
5. GATE + handoff. The lead decides when the site reads them (OWED_DATA=live).
