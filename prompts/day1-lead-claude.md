# Owed day 1 — Owed 1 — LEAD (lane claude) — Claude Code — $0
Planner, Sat Dec 5, 2026, 2:40 PM PT. First read "~/Hackathons/BUILD 4 ALL/prompts/_owed-rules.md" and follow it. Your folder: "~/Hackathons/BUILD 4 ALL".
GOAL: the repo, the five lane folders, the contracts, and a live site on made-up data — FAST, because five tabs wait on step 1–2.

1. REPO (within 15 min). The folder already holds CLAUDE.md, AGENTS.md, HANDOFF.md, PLANNER-START.md, docs/, prompts/, .claude/,
   gitignore-extra — keep and commit them all. create-next-app refuses a non-empty folder: scaffold in a temp folder outside
   ~/Hackathons, copy the app files in, never overwrite the existing files. Next.js 16.3+ (App Router, TS) + Tailwind + shadcn/ui.
   .gitignore = Next default + gitignore-extra + .env* + node_modules. .env.local: DATA_DIR=/Users/mellamputi_vedhanth/Hackathons/_data/owed
   First commit straight to main. `gh repo create Vedu-2011/owed --private --source . --push`. Create and push branch `next`.
   CHECK: `gh repo view Vedu-2011/owed --json visibility` = PRIVATE; `git ls-remote origin` shows main + next.
2. LANES (right after step 1). The five lane folders already exist and should be EMPTY. For each lane run
   `bash ~/Hackathons/_coord/new-lane.sh "BUILD 4 ALL" <lane> feat/<lane>-day1 next` for lane = claude-b, claude-c, codex, codex-b, codex-c.
   If a folder is not empty, `mv` its contents to ~/Hackathons/_data/owed/_lane-leftovers/<lane>/ first (never rm), then run it.
   CHECK: `git worktree list` shows 6 entries; each lane folder has .git and .env.local with its PORT. Then BOARD line, word for word:
   "owed lanes ready — repo Vedu-2011/owed (private), main + next pushed, 5 lane worktrees on feat/<lane>-day1".
3. CONTRACTS: lib/schema/index.ts exactly as ARCHITECTURE "Data contracts" (Zod: Org, Property, Match, OrgResult + types).
   vitest: good objects parse, bad ones are rejected. Commit to main AND merge into next, push. BOARD: "owed contracts on next <sha>".
4. SAMPLE DATA in public-data/sample/: ~10 made-up orgs (invented names in the style of docs/MATCHING-SPEC.md §7), properties,
   matches in all 3 tiers. A test fails on any email, phone number, or a name not on the invented list. Schema parses every file.
5. DEPLOY: Vercel CLI (logged in), new project "owed", production = main. If `vercel git connect` needs Vedhanth, deploy with
   `vercel --prod` and add the 2-minute step to ~/Hackathons/_coord/NEEDS-VEDHANTH.md. Upstash Redis (KV_): only if it needs no
   Vedhanth; otherwise a NEEDS-VEDHANTH line. CHECK: live URL 200, no login. Live URL on BOARD.
6. PAGES on sample data: `/` headline built by code ("$X found for N charities and PTAs", Confirmed only) + file date + search box;
   `/org/[ein]`: each amount, who reported it, date, the State's property ID, tier label, "why we think this is you" lines, a link
   to /claim (Owed 2 builds it). Shared footer component with the exact line from the rules file on every page.
   CHECK: screenshots 375 + 1440 in docs/screenshots/day1/; axe 0 serious/critical.
7. docs/CREDITS.md: every library and tool added today. Answer package requests from other lanes on BOARD (add them, merge to next).
8. GATE from the rules file; this lane may also put the day-1 site on main once the gate passes (first-day rule). Handoff.
DONE WHEN: private repo + 6 worktrees · contracts on next · live URL shows home + org page with footer · CREDITS.md · handoff.
