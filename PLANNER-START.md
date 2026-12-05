# PLANNER START — Owed (BUILD 4 ALL)
Written by the By the Book planner chat on Sat Dec 5, 2026, 2:20 PM PT. A NEW planner chat runs Owed from here.
Read this first, then the files it points to. Files are the memory: if it isn't in a file, it didn't happen.

## The event (re-checked on the live page Dec 5)
- BUILD 4 ALL — https://build4all.devpost.com (by CS4ALL). Building opened Dec 5, 2026, 9:00 AM PST.
  Deadline Dec 12, 2026, 8:00 PM PST. OUR target: submit Dec 12 by 2:00 PM PT, only after Vedhanth says so.
- 218 participants listed (Dec 5). Solo OK. Judging Dec 13–18, winners Dec 19, 11:00 AM PST.
- Rubric: Impact 30 · Creativity 20 · Connection to CS 15 · Working demo 15 (from the video) · Accessibility 10 · Presentation 10.
- Submit: video ≤ 3:00, description (inspiration, what/how, tech, challenges, limits), public project URL, credit every
  third-party code/API/dataset/AI tool. Project must be made during the hackathon (nothing was built before Dec 5 9 AM).
- Full event notes: CLAUDE.md in this folder.

## The project: Owed (LOCKED Nov 25, 2026)
California's State Controller holds unclaimed money that belongs to charities and PTAs. Owed matches the Controller's
public file against the IRS list of California tax-exempt organizations, shows proof for every match, and walks the group
through claiming it for free on the Controller's site. NOT school districts (the state returns those automatically).
- docs/ARCHITECTURE.md — the locked plan: stages, tiers (Confirmed / Likely / Can't tell), data contracts, folder owners,
  pages, rubric map, day plan, risks. Rule: AI proposes, code decides, a validator proves; money added by code only.
- docs/SETUP.md — lanes, ports (3000–3003; By the Book uses 3010–3013), stack, special rules, merge gate.
- docs/SOURCES.md — every data source with link (Controller download page, IRS EO BMF + field sheet).
- docs/IDEAS.md — why Owed was picked. docs/_paperbot-rejected/ — ignore.

## State right now (Dec 5, 2:20 PM PT)
- NOTHING BUILT YET. No repo, no code, no downloads. ~/Hackathons/_data/owed was created (empty) as DATA_DIR.
- Day-1 prompts are WRITTEN but NOT pasted (Vedhanth stopped before pasting; the new planner decides):
  prompts/day1-lead-claude.md (lead: repo, skeleton, contracts, sample data, Vercel, home + org page)
  prompts/day1-data-codex.md (data lane: download "$500 and up" + IRS CA file, headers, DuckDB load, counts, people dropped)
  prompts/day1-engine-codex.md (engine lane: normalize, block, score, decide on made-up pairs)
- Vedhanth must label 300 match pairs himself (same / different / can't tell) around Dec 8–9 — builders never label.
- AI budget $5 total, only stage 6 (gray-zone pairs), PAID-API LOCK on BOARD, ledger, hard stop.

## How Vedhanth works (applies to Owed too)
- He is a solo high-school builder in Fremont, CA. He's the architect and presenter; builders write all code.
- Builders = six Ghostty tabs (Claude Code + Codex). Tab → folder today:
  Tab 1 Claude lead (genhacks--claude) · Tab 2 Claude claude-b (genhacks--claude-b) · Tab 3 Claude claude-d (genhacks--claude-d)
  · Tab 4 Codex (genhacks--claude-c) · Tab 5 Codex (genhacks--es-fixes) · Tab 6 Codex (genhacks--claude-e).
  By the Book (GenHacks + Arbiter, due Dec 20) still uses tabs too: as of Dec 5 Tab 1 = public repo job, Tab 2 = small UI job,
  Tab 6 = write-up. Free for Owed: Tabs 3, 4, 5 (and others when their By the Book job ends). Agree tab use on BOARD.
- Coordination: ~/Hackathons/_coord/BOARD.md (shared by BOTH apps), CONTROL.md (STATE: RUN/PAUSE — only the planner flips it,
  only on Vedhanth's "pause"/"go"), handoffs in ~/Hackathons/_coord/handoffs/, prompt files in this folder's prompts/.
- When he says "h" (handoffs): read BOARD + newest handoffs, check claims against the repo, write next prompt files, reply.
- Reply format, every build reply: (1) what to do now, (2) which tab + the exact paste line, (3) must-dos. Short, plain,
  "like to a second grader". Paste lines are paste-only: no /clear, no Ctrl+C, no cd. Give them in tab order.
- Rules in every prompt: NEVER STOP TO WAIT FOR AN ANSWER (questions go on BOARD, take the safest undoable choice); stop only
  for deleting data, spending past the cap, main merges the file doesn't order, another tab's files. MAX 3 `codex review`
  rounds per job (1 for docs-only jobs) — a review loop once burned the whole Codex week overnight.
- Never more than 2 dev servers at once across both apps. Builds are heavy: tell tabs to run the full gate once at the end.
- Merges to main: he said the planner may order them; for visible design changes he wants to see after-screenshots first.
- Never invent sources or numbers; real names only from the two public files; no emails/phones in code; no people ever
  published. "Owed is not the State. Claiming is free. Never pay anyone to claim." on every page.
- Emails/messages only after his explicit "send". Copy both parents on outreach (see the Hackathons project memory).
- No Devpost submission without asking. His usage: Claude + Codex weekly limits reset Wed 10 PM PT.

## Planner's device access (how the old planner did it)
- Read/write files with the device shell at $HOME/mnt/Hackathons/... (folder name "BUILD 4 ALL" has spaces — quote it).
- Use GIT_OPTIONAL_LOCKS=0 for git reads; do not commit/push from the planner (builders do git).
- Run Mac commands (Playwright screenshots, gh) through the Mac osascript tool when the shell can't.

## UPDATE Sat Dec 5, 2:45 PM PT — Owed planner chat (this replaces the tab plan above)
- Vedhanth decided: Owed gets SIX NEW Ghostty tabs of its own ("Owed 1"–"Owed 6"); the six By the Book tabs stay with By the Book.
- New repo Vedu-2011/owed (private), made by Owed 1 in "~/Hackathons/BUILD 4 ALL"; five new lane worktrees in
  ~/Hackathons/_worktrees/build-4-all--{claude-b,claude-c,codex,codex-b,codex-c} (folders made empty by the planner).
- Who does what: docs/SETUP.md "Lanes" table. Day-1 prompts: prompts/day1-{lead-claude, claim-claude-b, label-claude-c,
  engine-codex, controller-codex-b, irs-codex-c}.md, shared rules prompts/_owed-rules.md. Old data prompt in prompts/_old/.
