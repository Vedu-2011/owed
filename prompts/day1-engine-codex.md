# Owed day 1 — Owed 4 — ENGINE (lane codex) — Codex — $0
Planner, Sat Dec 5, 2026, 2:40 PM PT. First read "~/Hackathons/BUILD 4 ALL/prompts/_owed-rules.md" and follow it.
Your folder: ~/Hackathons/_worktrees/build-4-all--codex (empty until BOARD says "owed lanes ready"; draft in ~/Hackathons/_data/owed/codex/).
GOAL: the matching engine (tidy → pair up → score → decide) working on made-up records, proven by tests. No AI today.
docs/MATCHING-SPEC.md is THE spec; where it is more exact than ARCHITECTURE, the spec wins (it does NOT reorder words —
token similarity already ignores order).

Start now as a plain TypeScript draft in DATA_DIR/codex/; move it into your worktree after "owed lanes ready"; use lib/schema
types once BOARD says "owed contracts on next" (merge next into your branch).
1. engine/normalize — spec §2 exactly. Keep the original value beside the key. One test per short form.
2. engine/block — spec §3. Keep all competing candidates. Test that it never makes all×all pairs.
3. engine/score — nameScore + addressScore exactly as the spec formulas; NAME and SORT_NAME both tried, stronger named in `why`.
4. engine/decide — code only, spec §4 tiers with reason codes, uniqueness margin, conflicts. engine/judge = a stub that throws
   "AI not enabled". Export a small, stable API (normalize, score, decide, explain) — Owed 3's /how page calls it.
5. TESTS: all 40 fixtures in spec §7 as one table test, row-level tier after all candidates. If a fixture can't pass with the spec
   formula, do NOT change the expected tier or weaken the test — list it in the handoff for the planner.
6. GATE from the rules file, merge into next. BOARD: "engine on next <sha>, fixtures X/40". Handoff.
DONE WHEN: engine on next · 40 fixture tests + unit tests pass (or each failing fixture listed honestly) · handoff.
