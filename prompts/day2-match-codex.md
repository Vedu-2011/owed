# Owed day 2 — Owed 4 — finish engine, first real statewide match, the 300 pairs (lane codex) — Codex — $0
Planner, Sat Dec 5, 2026, 5:35 PM PT. Read "~/Hackathons/BUILD 4 ALL/prompts/_owed-rules.md" and "prompts/day2-decisions.md" first.
Folder: ~/Hackathons/_worktrees/build-4-all--codex.
1. FINISH DAY 1: read your PROGRESS file + `git log`, finish the review (max 3 rounds total), apply day2-decisions.md #2 and #3
   with tests, run the gate, merge into next, push. BOARD: "engine on next <sha>, fixtures X/40 (Y documented per formula)".
2. REAL MATCH (scripts/match/, output only in DATA_DIR/match/): DuckDB blocks DATA_DIR/parquet/controller_orgs.parquet against
   irs_ca_orgs.parquet (spec §3), the engine scores and decides every candidate row. Resumable, logs counts only (never names).
   Output: matches.parquet (propertyId, ein, tier, scores, reason codes) + stats.json (pairs made, rows per tier, distinct orgs
   and $ per tier using day2-decisions #1). CHECK: rerun gives the same numbers; no all×all; time + memory noted.
3. SANITY: 30 random Confirmed and 30 random Likely rows → check by code that the rules hold (exact name after cleanup, city,
   ZIP); report counts only. Anything odd → fix the engine (with a made-up test) and rerun.
4. THE 300 PAIRS: draw 300 candidate pairs at random across score ranges (fixed seed, BEFORE any tuning), split 100 dev /
   200 frozen (hidden from builders), write DATA_DIR/bench/to-label.json in the format Owed 3's /label reads
   (components/label on next). Move the 30 practice pairs + any practice labels.json to DATA_DIR/bench/_practice/ first (mv, not rm).
   Builders never label. CHECK: /label loads the 300 locally (counts only in logs).
5. GATE → merge into next. BOARD: per-tier rows, orgs and $ (Confirmed headline), file dates. Handoff.
No paid API calls (stage 6 AI comes later with its own prompt and budget lock).
