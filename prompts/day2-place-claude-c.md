# Owed day 2 — Owed 3 — engine switch + town/county pages (lane claude-c) — Claude Code — $0
Planner, Sat Dec 5, 2026, 5:35 PM PT. Read "~/Hackathons/BUILD 4 ALL/prompts/_owed-rules.md" and "prompts/day2-decisions.md" first.
Folder: ~/Hackathons/_worktrees/build-4-all--claude-c (merge next into your branch first).
1. CODEX REVIEW round 2 on /label + /how (`codex review --base 0d7363f`); fix real findings (max 3 rounds total).
2. ENGINE SWITCH: when BOARD says "engine on next", merge next and flip components/how/engine-adapter.ts to `@/engine`, move
   spec-standin.ts to _coord/_to_delete/ (never rm), rerun tests/how. If the engine is not on next yet, do step 3 first and
   come back. CHECK: tests/how pass on the real engine; the 5 fixtures match day2-decisions.md.
3. PLACES: app/place/[slug] (town and county pages) + /places (list, biggest first) + a California county map (counties shaded
   by Confirmed $). Map shapes: an official public-domain source only (e.g. U.S. Census Bureau cartographic boundary file) —
   post the link on BOARD for Owed 2 to add to docs/SOURCES.md; simplify it so the page stays light. Read totals from
   public-data/live/places/ when it exists (Owed 6 publishes it), else a made-up places sample in your folder.
   Map must have a plain table version for screen readers and keyboard users. CHECK: tests/place, screenshots 375 + 1440, axe 0.
4. PHONE LABELING: once the lead's allowedDevOrigins is on next, re-test /label from the Wi-Fi address; write the exact
   2-line "how to label on your phone" for Vedhanth in ~/Hackathons/_coord/NEEDS-VEDHANTH.md (for Dec 8–9).
5. GATE → merge into next. BOARD line + handoff.
