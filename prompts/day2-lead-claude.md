# Owed day 2 — Owed 1 — LEAD (lane claude) — Claude Code — $0
Planner, Sat Dec 5, 2026, 5:35 PM PT. Read "~/Hackathons/BUILD 4 ALL/prompts/_owed-rules.md" and "prompts/day2-decisions.md" first.
Folder: "~/Hackathons/BUILD 4 ALL". One long job, do the steps in order, each with its check.
1. CODEX REVIEW round 2 on your day-1 fixes (`codex review --base afafd73^` or the right base); fix real findings. Max 3 rounds.
2. SHARED-FILE ASKS: next.config.ts `allowedDevOrigins` for home Wi-Fi (Owed 3's BOARD ASK, dev only); fix globals.css
   `--font-sans` pointing to itself. CHECK: /label loads from the Mac's Wi-Fi address (Owed 3's test), build passes.
3. DESIGN: apply docs/design/PLAN.md (Public Sans + Source Serif 4 via next/font, tokens in globals.css, tier chips word+icon,
   money format, no hairlines) to every page. Remove one-off hex colors in other lanes' components only by posting on BOARD
   (they switch to tokens). CHECK: before/after screenshots 375 + 1440 of /, /org/FIC-001, /claim, /how in
   docs/screenshots/day2-design/; axe 0 serious/critical. Merge to next only.
4. LIVE DATA HOOKUP: lib/ui/data.ts reads public-data/live (Owed 6 publishes it) when OWED_DATA=live; same shapes as sample.
   Until live files exist, test with a made-up copy in tests. Search: MiniSearch over a small index (names, alt names, city,
   county) loaded on demand; works without JS via ?q=. CHECK: 10k made-up orgs search < 100 ms; page weight noted.
5. "NOT US" button on /org/[ein]: Redis key prefix "owed:", daily cap per IP, no personal data stored; the org page shows
   "N people said this isn't them" only as a count. CHECK: tests with a fake Redis.
6. GATE (rules file) → merge into next. Post "lead day 2 on next <sha>" + screenshots path. Do NOT switch production to live data.
DONE WHEN: review round 2 done · design on next with before/after shots · live-data reader + search + not-us on next · handoff.
