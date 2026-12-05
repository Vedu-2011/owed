# Owed day 1 — Owed 3 — LABEL TOOL + /how (lane claude-c) — Claude Code — $0
Planner, Sat Dec 5, 2026, 2:40 PM PT. First read "~/Hackathons/BUILD 4 ALL/prompts/_owed-rules.md" and follow it.
Your folder: ~/Hackathons/_worktrees/build-4-all--claude-c (empty until BOARD says "owed lanes ready"; draft in ~/Hackathons/_data/owed/claude-c/).
GOAL: (A) a fast tool Vedhanth uses Dec 8–9 to label 300 name pairs (same / different / can't tell), and (B) the /how page
where anyone types two names and watches the computer tidy, compare and decide (the "Connection to CS" piece).

1. PLAN (no repo needed, start now): in DATA_DIR/claude-c/ write a short plan for both pages and a made-up pairs file
   (30 pairs, invented names only — reuse the style of docs/MATCHING-SPEC.md §7).
2. LABEL TOOL (after "owed lanes ready"): app/label + components/label. LOCAL ONLY: in production it returns 404 (real pairs may
   hold real names; they are never deployed). Reads pairs from DATA_DIR/bench/to-label.json (made-up file today), writes answers to
   DATA_DIR/bench/labels.json after every click. One pair per screen, both records side by side, big buttons + keys 1/2/3, undo,
   "x of 300", resumes where he stopped, works on a phone over the home network. Builders never write labels.
   CHECK: tests/label (save, undo, resume, production 404), screenshots 375 + 1440.
3. /how (after step 2): app/how + components/how. Two text boxes → show each step: tidied names, short forms expanded, word
   overlap, letter similarity, the score, the tier and the plain reason — using the engine's functions from `engine/` once
   BOARD says the engine is on next (merge next into your branch). Until then build against the function shapes in
   MATCHING-SPEC.md behind one small adapter file, so switching is one line. Made-up examples only, kid-friendly words.
   CHECK: tests/how on 5 spec fixtures (tier shown = engine tier), keyboard + screen reader friendly, axe 0, screenshots.
4. GATE from the rules file, merge into next. Handoff.
DONE WHEN: label tool on next (404 in production) · /how on next using the real engine (or the adapter + a BOARD note) · handoff.
