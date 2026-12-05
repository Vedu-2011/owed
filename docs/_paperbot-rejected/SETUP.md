# SETUP — BUILD 4 ALL (then GenHacks)
The planner filled this in on Nov 24, 2026. It WINS over the "Three lanes" section in ~/Hackathons/CLAUDE.md.
_coord/new-lane.sh reads the port lines under "## Ports".

## Lanes
- Lanes used: claude, codex, claude-b
- Lead: claude (works in the hackathon home folder)
- Why three: the work splits cleanly by folder — screens (claude), engine + AI + benchmark (codex),
  camera + neural network (claude-b). See "Folder ownership" in ARCHITECTURE.md. A fourth lane would only add merges
  while Vedhanth is busy with Pixel Forge (Dec 5–8).

## Ports
- claude: 3000
- codex: 3001
- claude-b: 3002
- claude-c: 3003
Dev servers: claude always; claude-b when it tests the camera in a browser. codex runs tests and the benchmark
without a server. Never more than 2 at once.

## Agent team
- Dec 5–8: Off (each lane has one self-contained task per day).
- From Dec 9, lead only: max 3 Sonnet teammates — (1) accessibility + keyboard in `components/`,
  (2) Spanish strings in `lib/i18n/` + `/how` page text, (3) Playwright tests in `tests/e2e/`.
  Each owns separate folders, no dev servers, no shared files.

## Stack
- Next.js 16.3 or newer + TypeScript + Tailwind + shadcn/ui, deployed on Vercel from GitHub
- Upstash Redis (AI cache + daily budget counter only) · Zod · vitest · Playwright + axe
- Anthropic SDK, server routes only, current Haiku-class model (check the Console for the exact ID and price)
- Different from the default: `ml/` holds Python + PyTorch training on the Mac (never deployed, venv never committed),
  and the browser runs the model with our own TypeScript forward pass — no ML library, no OpenCV in the bundle.

## Plugins / skills / MCPs for this folder
- Turn ON: ECC, Codex plugin (/codex:review), frontend-design, webapp-testing, next-devtools-mcp (all already installed)
- Turn OFF: nothing
- New MCPs or plugins: none. Don't install new ones during the event.

## Special rules
- NO app code, training, repo or deploy before Sat Dec 5, 9:00 AM PT.
- AI reads, code decides. No AI output may change a trace, a fix, a count or a level without passing the code checks.
- Kids use this: no accounts, no names, no stored photos, no AI chat. Drawings only from Vedhanth and consenting adults.
- Every number in the UI, README, Devpost and video comes from code or from PaperBench. Every statistic is in
  docs/SOURCES.md with a link.
- Camera needs HTTPS: laptop webcam on localhost, real phones through a Vercel preview URL.
- Dec 5–7 tasks must run without Vedhanth (he is hand-typing his Pixel Forge game). No step may wait for him.
- Submit BUILD 4 ALL by Sat Dec 12, 2:00 PM PT (deadline 8:00 PM). Then tag `b4a-submission` and freeze `main`
  until Dec 19, 11:00 AM PT. All later work goes on branch `next` (its own preview URL).
- List every AI tool, library, API and dataset on both Devpost pages (both events require it).

## Merge gate changes
typecheck → vitest (includes the nn.ts parity test) → **PaperBench (exact match may not drop more than 2 points;
wrong-but-confident ≤ 1%)** → next build → **size check (model weights under 1 MB)** → webapp-testing smoke on your
port **+ axe (0 serious or critical)** → /codex:review --base main → MAIN LOCK → merge → push → check Vercel → release lock.
