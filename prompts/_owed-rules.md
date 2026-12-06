# Owed — rules every Owed tab follows (planner, Sat Dec 5, 2026, 2:40 PM PT)
- Owed has SIX NEW Ghostty tabs of its own ("Owed 1"–"Owed 6"). The By the Book tabs and GenHacks files are not yours:
  never read-modify-write anything under ~/Hackathons/GenHacks or any genhacks worktree.
- READ FIRST: ~/Hackathons/CLAUDE.md · "~/Hackathons/BUILD 4 ALL/CLAUDE.md" · AGENTS.md · docs/ARCHITECTURE.md (LOCKED) ·
  docs/SETUP.md (WINS; its Lanes table says your folder and what you own) · docs/SOURCES.md · docs/MATCHING-SPEC.md ·
  ~/Hackathons/_coord/BOARD.md · ~/Hackathons/_coord/CONTROL.md. The folder name "BUILD 4 ALL" has spaces: always quote it.
  Until your worktree exists, "docs/…" and "prompts/…" mean the files in "~/Hackathons/BUILD 4 ALL".
- Event (live page re-checked Dec 5): building opened Dec 5 9:00 AM PST; deadline Dec 12 8:00 PM PST; our target Dec 12 2 PM.
- BEFORE THE REPO EXISTS: your lane folder is EMPTY and must stay empty (the lead turns it into a git worktree). Do repo-free
  work in DATA_DIR = ~/Hackathons/_data/owed/<your lane>/ only. When BOARD says "owed lanes ready", your folder is a worktree on
  branch feat/<lane>-day1 (based on next): move your draft work in, and from then on work only there.
- BOARD: add your row first (tab, lane, folder, branch, what you own). After EVERY numbered step: read CONTROL.md, commit, push
  your branch (once it exists), and add one line to ~/Hackathons/_coord/handoffs/2026-12-05--build-4-all--<lane>--<job>.PROGRESS.md.
- Stay inside the folders your Lanes row owns. Need a package or a shared-file change? Write it on BOARD for the lead.
- Dev servers: only the lead keeps one (3000). Any other lane: claim "DEV SERVER <lane>" on BOARD, run it briefly on your own port,
  stop it, release. Never more than 2 dev servers across both apps. Otherwise check with `npm run build` + tests.
- Gate before merging into `next`: typecheck → vitest → next build → (UI lanes: Playwright smoke + axe 0 serious/critical) →
  `codex review --base next` (or /codex:review) 1 round (a 2nd only if round 1 found a real bug you fixed — usage is tight) → MAIN LOCK on BOARD → merge into next → push → release lock.
  Never merge to main (only the lead's first-day commits go to main). Run the full gate once, at the end.
- Data rules: organizations only. A private person's name or row NEVER goes into the repo, tests, public-data, logs, BOARD,
  handoffs or chat. Real organization names only come from the two public files, at runtime — never typed into code, tests or
  sample data (use made-up names). No emails or phone numbers anywhere. No paid API calls today. Never contact anyone.
- Every page: "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim."
- UI: phone-first (375px), readable at 1920px, 6th-grade words, plain human wording, no thin gray hairline borders.
- NEVER STOP TO WAIT FOR AN ANSWER: put questions on BOARD, take the safest undoable choice, keep going. Stop only for deleting
  data, spending money, sending anything to anyone, or another lane's files. Never `rm`: move unwanted files to _coord/_to_delete/.
- Handoff when done: ~/Hackathons/_coord/handoffs/2026-12-05-HHMM--build-4-all--<lane>--<job>.md (format in ~/Hackathons/CLAUDE.md),
  honest PASS / FAIL / NOT RUN for every check. Then move your BOARD row to Done and say "Handoff saved — tell the planner: h".

- USAGE IS TIGHT: read only the parts of files you need (offset/limit, grep), don't re-run the full test suite after every small edit (run the tests for what you changed; full gate once at the end), keep command output short (| tail -40), no exploring outside your folders.
