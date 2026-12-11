# SETUP — BUILD 4 ALL (Owed)
The planner filled this in on Nov 25, 2026. It WINS over the "Three lanes" section in ~/Hackathons/CLAUDE.md.
_coord/new-lane.sh reads the port lines under "## Ports".

## Lanes (CHANGED Dec 5, 2026, 2:35 PM PT — six NEW Ghostty tabs just for Owed, "Owed 1"–"Owed 6")
Owed has its own six tabs. The six By the Book tabs are NOT used for Owed. Each tab has its own folder:
| Tab | Builder | Lane | Folder | Port | Owns |
|---|---|---|---|---|---|
| Owed 1 | Claude Code | claude (LEAD) | ~/Hackathons/BUILD 4 ALL (home; quote it) | 3000 | app/ components/ (except the lanes below) lib/schema/ lib/ui/ messages/ public-data/sample/ tests/ui/ docs/CREDITS.md + shared files (package.json, lockfile, configs, app/layout.tsx, tailwind) |
| Owed 2 | Claude Code | claude-b | ~/Hackathons/_worktrees/build-4-all--claude-b | 3002 | app/claim/ components/claim/ tests/claim/ docs/CLAIM.md docs/design/ docs/SOURCES.md |
| Owed 3 | Claude Code | claude-c | ~/Hackathons/_worktrees/build-4-all--claude-c | 3003 | app/label/ app/how/ components/label/ components/how/ tests/label/ tests/how/ |
| Owed 4 | Codex | codex | ~/Hackathons/_worktrees/build-4-all--codex | 3001 | engine/ bench/ scripts/ tests/engine/ public-data/live/orgs/ public-data/live/index.json |
| Owed 5 | Codex | codex-b | ~/Hackathons/_worktrees/build-4-all--codex-b | 3004 | pipeline/load/ pipeline/watch/ tests/pipeline/load/ docs/DATA-NOTES.md (the State Controller file) |
| Owed 6 | Codex | codex-c | ~/Hackathons/_worktrees/build-4-all--codex-c | 3005 | pipeline/orgs/ tests/pipeline/orgs/ public-data/live/places/ docs/ORGS-NOTES.md (the IRS file) |
Day 2 changes (prompts/day2-decisions.md #5): Owed 6 also owns scripts/publish/** and ALL of public-data/live/**; Owed 4 owns
scripts/match/** (not public-data/live); Owed 3 adds app/place/ components/place/ tests/place/; Owed 2 adds app/method/
components/method/ tests/method/; Owed 5 adds pipeline/audit/.
This table wins over "Who owns which folder" in ARCHITECTURE.md. The lead makes the five lane worktrees right after the
repo exists (the folders already exist, empty). Nothing is written into a lane folder before that.
A lane that needs a new package writes it on BOARD; only the lead changes package.json / lockfile.

## Ports
- claude: 3000
- codex: 3001
- claude-b: 3002
- claude-c: 3003
- codex-b: 3004
- codex-c: 3005
By the Book uses 3010–3013, so the two apps never clash. Never more than 2 dev servers at once across ALL hackathons:
the lead keeps 3000; one other Owed lane may run one briefly after claiming "DEV SERVER" on BOARD. Others check with
`npm run build` + tests.

## Agent team
- Dec 5–8: Off.
- From Dec 9, lead only: max 3 Sonnet teammates — (1) Spanish strings in `messages/`, (2) accessibility and keyboard
  pass in `components/`, (3) Playwright tests in `tests/e2e/`. Separate folders, no dev servers, no shared files.

## Stack
- Next.js 16.3 or newer + TypeScript + Tailwind + shadcn/ui, deployed on Vercel from GitHub. TypeScript everywhere.
- DuckDB on the MacBook for the big files (pipeline only, never deployed). The site reads small published JSON.
- Zod (contracts) · vitest · Playwright + axe · MiniSearch (search in the browser).
- Anthropic SDK in the pipeline only (stage 6). Read the current small-model ID and price from Anthropic's pages
  before the first paid call — don't guess them.
- Upstash Redis through Vercel Marketplace (env prefix KV_) for the "not us" button and daily caps. Connect on day 1.
- `DATA_DIR` = one shared folder on the MacBook for raw files and Parquet (set in `.env.local`, in .gitignore).

## Plugins / skills / MCPs for this folder
- Turn ON: ECC, Codex plugin (/codex:review), frontend-design, webapp-testing, next-devtools-mcp (all already installed)
- Turn OFF: nothing
- New MCPs or plugins: none. Don't install new ones during the event.

## Special rules
1. NO app code, data downloads, repo or deploy before Sat Dec 5, 9:00 AM PT.
2. Organizations only. No private person is ever stored in published data or shown. There is a test for this.
3. Names: real organization and company names come only from the two public files (the State Controller's and the
   IRS's). Vedhanth locked this idea on Nov 25, 2026 knowing that. Never type a real name by hand into code, tests
   or sample data — samples and tests use made-up names. No emails, no phone numbers anywhere.
4. Money is added up by code only. Every dollar figure in the UI, video and Devpost comes from the data, with the
   file's date next to it. The headline counts Confirmed matches only.
5. Every page says Owed is not the State, claiming is free, and never pay anyone to claim.
6. Nothing is sent to any organization by the app or by a builder. Outreach is Vedhanth's decision.
7. AI budget $5, PAID-API LOCK on the BOARD before any paid call, ledger, hard stop in code. Tests spend $0.
8. Credit every library, API, dataset and AI tool in `docs/CREDITS.md` as it is added (the event requires the list).
9. Dec 5–7 tasks must run without Vedhanth (Pixel Forge). If a step truly needs him, do the rest and list it in the
   handoff and in ~/Hackathons/_coord/NEEDS-VEDHANTH.md.
10. Submit by Sat Dec 12, 2:00 PM PT (deadline 8:00 PM), only after Vedhanth says so. Then tag `b4a-submission`
    and freeze `main` until Dec 19, 11:00 AM PT. Later work goes on `next`.

## Merge gate changes
- `main` = the live site. `next` = where finished lane work comes together (own preview URL).
- A lane may merge into `next` by itself after: typecheck → vitest → bench (once it exists: Confirmed precision on
  the frozen set may not drop) → next build → webapp-testing smoke on your port + axe (0 serious or critical) →
  /codex:review --base next → MAIN LOCK → merge into `next` → push → check the preview → release the lock.
- `next` → `main` only when Vedhanth says "merge". The first commit on Dec 5 goes straight to `main`.
