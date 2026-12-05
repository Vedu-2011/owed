# PaperBot — ARCHITECTURE
Planner draft, Nov 24, 2026. **Not locked until Vedhanth says "lock it".**
"PaperBot" is a working title (an unrelated "PaperBot.io" trading-bot project is on Devpost). Other options:
Scribot, InkBot. Pick the final name before Dec 5.
**No code before Sat Dec 5, 9:00 AM PT** (see ../CLAUDE.md).

## One line
Kids write a program on paper with a pencil. Point a phone at the paper and a robot walks across it.
A small neural network I trained myself reads the drawing right on the phone. Plain code runs the program,
finds the smallest fix when it fails, and checks a whole class's papers at once. Free, offline, no accounts.

## Who it helps and why
- Elementary CS clubs run by volunteers (CS4ALL runs exactly these) and classrooms with few devices.
  One phone is enough for a whole class.
- Kids about 6–10. The "code" is arrows and dots, not words, so it works before a child can read and in any language.
- The pain: paper ("unplugged") coding lessons work well, but a kid can't SEE the program run, and 25 kids wait
  for one helper to check each paper by hand.
- Every statistic we show comes from docs/SOURCES.md, with a link and a date.

## Why it wins (judging map)
### BUILD 4 ALL
| Criterion | What earns it |
|---|---|
| Impact 30 | Clear who (kids 6–10, volunteer club leaders, low-device classrooms), clear why (nobody can check 25 papers at once), clear difference (every kid sees the robot run and gets the exact fix; the teacher sees the whole class in one screen). |
| Creativity 20 | Paper comes alive through the camera. The app repairs the program (smallest fix). AI-made levels must pass a proof. |
| Connection to CS 15 | It teaches sequencing, loops and debugging. The "How it works" page explains its own insides in kid words: a neural network, an interpreter, a search. |
| Working demo 15 | The video shows a real hand drawing, a real phone, the robot walking on the real paper, a real fix. No mock-ups. |
| Accessibility 10 | Cost $0. No reading needed. English + Spanish UI. Works offline. One shared phone. Every step is spoken and listed as text. Keyboard works. On-screen drawing if there is no printer. |
| Presentation 10 | 2:50 video: problem → live demo → how it works → impact and honest limits. Burned-in captions. |

### GenHacks
| Criterion (25% each) | What earns it |
|---|---|
| Impact | Same users. If we add a real robot (see GENHACKS-PLAN.md) it fits the Robotics & IoT track; otherwise the AI track. |
| Technical execution | A neural network trained from scratch that runs in the browser with a hand-written forward pass, live camera tracking, an interpreter, a program-repair search, a level prover, a public benchmark on real photos, and three weeks of dated commits. |
| Creativity | Paper as the screen. Code that proves what the AI made before a kid sees it. |
| Presentation | New 3-minute cut plus a project page with one diagram, the benchmark table and a "built Dec 5–25" timeline. |

## Honest novelty note (builders: never claim "first ever")
Similar things exist. The Devpost page must name them and say what is different.
- Tern (Tufts, 2007): wooden blocks read by a webcam. Osmo Coding (2016): paid plastic blocks read by an iPad.
  (Other tile kits like Scottie Go! and CodeSnaps are from the planner's memory — verify before naming them.)
- Code.org "Graph Paper Programming": arrow programs on paper, checked by a human.
- **PencilLoop** (Devpost, posted Nov 23, 2026, https://devpost.com/software/pencilloop): kids write a TEXT plan on
  paper ("move 3, turn left"), a photo is read by Gemini into blocks, a simulator runs it, and an AI gives a clue.
  It is the closest project. It was not built by us and we have not looked at its code. Do not copy its wording
  ("Draw it. Run it. Fix it."), its robot name ("Pip") or its level designs.
What is different here:
1. Drawn SYMBOLS, not words: no reading, any language.
2. My own small model, trained from scratch, running on any phone, offline (not a big cloud or built-in model).
3. LIVE mode: the robot walks on the paper itself through the camera.
4. Smallest-fix search: the app repairs the program and says exactly what to change.
5. Class mode: a stack of papers checked in one go, with a summary for the teacher.
6. AI-made levels that code proves are solvable and need the idea the class is missing.
7. A published benchmark on real photos, including how often it is confidently wrong.

## The demo (what judges see in 60 seconds)
1. Open the link or scan the QR. No login. One big button: **Try the sample sheet**.
2. The sheet appears. Each box lights up as it is read. One smudged box turns amber:
   "I can't tell. Is this a left turn or a right turn?" Tap the answer.
3. The robot runs, one step at a time, and every step is spoken ("forward, forward, turn left, bump"). It hits a wall.
4. "Smallest fix: change repeat 3 to repeat 4. I checked 1,214 programs to find it." (the real count from the
   search). Tap **Fix and run**. The robot reaches the star.
5. **Class mode**: 12 sample papers → 12 small robots run together → "9 reach the star · 2 loop bugs · 1 I can't read".
6. **Next level**: the AI drafts a maze aimed at loop counts. Code checks it: "solvable ✓ · needs a loop ✓". Print it.
7. **Live mode**: point the phone at a printed sheet (or at the sample sheet open on a laptop screen).
   The robot walks on the paper in the camera view.
8. **Draw your own** with a finger on the screen if there is no printer.

## Headline numbers (always computed by code from the user's own papers)
checked · reachedStar · bugsFound (with the first failing step) · fixesFound (1–2 changes) · cantRead.
"Time saved" appears only if the teacher types their own minutes-per-paper, and is labeled as their estimate.

## AI reads, code decides
- **Reader A (on the phone):** a small convolutional network trained from scratch on the symbol set. Training in
  `ml/` (PyTorch on the Mac). Inference is a hand-written forward pass in TypeScript (`lib/vision/nn.ts`: conv, ReLU,
  pool, dense), no ML library in the browser. A parity test proves it gives the same numbers as PyTorch.
- **Repeat counts are counted by code**, not guessed: the kid draws dots in the repeat box (3 dots = repeat 3) and
  code counts the blobs. (Decide on day 1 with real drawings whether dots or digits read better.)
- **Reader B (cloud, optional):** a current Haiku-class Claude vision call on the cropped program strip. JSON only,
  checked with Zod. Used only when Reader A is unsure, only when online, only when "Double-check with AI" is on.
  Builder: read the exact model ID and price in the Anthropic Console on Dec 5; do not use one from memory.
- **Consensus (code):** both agree and confidence is high → accept. Otherwise → "I can't tell" and the box is
  highlighted for a one-tap answer. The app never guesses silently.
- **Grammar check (code):** repeat blocks must open and close; counts 1–9; at most 16 symbols.
- **Read-back:** the program it read is drawn as clean symbols next to the photo, so a wrong read is easy to spot.
- **Interpreter (code):** a deterministic trace. The first failing step is computed, never described by an AI.
- **Smallest-fix search (code):** breadth-first over edits (swap one symbol, add one, remove one, change a repeat
  count). One edit first, then two. Hard cap 20,000 programs, in a Web Worker. If nothing works:
  "I couldn't find a small fix." The message for each fix type is a fixed template, not AI text.
- **Level designer (AI) + prover (code):** Claude drafts a level as JSON for a target idea. A solver proves it is
  solvable, measures the shortest program, and checks it NEEDS the idea (for loops: the shortest loop-free program
  does not fit in the boxes). Fail → retry twice → else use a hand-made level. A kid only ever sees proven levels.
- **Honest messages:** "I can't tell" · "I couldn't find a small fix" · "That level failed my check, here is a hand-made one".

## The worksheet (lane claude-b owns the exact geometry in lib/vision/sheet.ts)
- One page, black and white, Letter and A4. Four big corner markers (nested squares) for finding the page.
- Top: the maze grid (6×6) with printed walls, the robot start and the star.
- Bottom: 2 rows × 8 program boxes, one symbol per box.
- A short strip of filled/empty squares prints the level number in binary. Code reads it, then cross-checks that
  the maze it sees matches that level. Mismatch → "I can't read this sheet" (this is our validator).
- Symbols v1: forward · turn left · turn right · repeat-start (with dots for the count) · repeat-end · empty.
  Day 1: Vedhanth draws each candidate shape 20 times and we keep the set the first model confuses least
  (left vs right is the big risk, so make those two shapes very different).

## Reading pipeline (all on the phone)
1. Photo or camera frame → grayscale → adaptive threshold → find the 4 corner markers → homography (solved in our
   own code) → flat sheet image.
2. Slice the boxes from the known geometry.
3. Each box → 32×32 → Reader A → label + confidence. Empty boxes are found by ink amount (code).
4. Grammar check → program tree.
5. Unsure boxes → Reader B if allowed → consensus → "can't tell" taps.
No OpenCV. If marker finding fails on a photo: "Tap the 4 corners" fallback.

## Live mode (the wow)
- Camera video in the page. On each frame (downscaled) find the markers and solve the homography.
- One overlay layer sized like the sheet gets a CSS `matrix3d` from that homography, so the robot, its trail and the
  box highlights stay glued to the paper while the phone moves.
- The program is read from a sharp frame (when movement is low), then run and animated on the paper.
- Markers lost → hold the last position. Under ~10 frames per second → switch to photo mode by itself.
- Camera needs HTTPS: test with the laptop webcam on localhost, and on real phones through a Vercel preview URL.
  Automated tests use Chrome's fake camera fed by a recorded video.
- Live mode is the first thing cut if it is not solid by Thu Dec 10. Photo mode is the must-have.

## Architecture
- Next.js 16.3+ (App Router, TypeScript) + Tailwind + shadcn/ui on Vercel Hobby. Upstash Redis only for the AI
  cache and the daily budget counter. No user accounts. No database of user data.
- Almost everything runs in the browser, in Web Workers: marker finding, warp, box slicing, the neural network,
  the interpreter, the fix search, the solver. That is why it is free and works offline.
- Routes:
  - `/` — landing + **Try the sample sheet**
  - `/try` — one paper: camera, upload or draw on screen → read → run → fix
  - `/live` — live mode
  - `/class` — many papers (up to 30 photos, queued 2 at a time) → class summary
  - `/levels` and `/levels/[id]/print` — level list and printable worksheets (CSS print)
  - `/how` — how it works, the benchmark table, sources, what is and isn't AI
  - `POST /api/read` — Reader B. Zod in and out, cached by SHA-256 of the crop, daily budget counter
  - `POST /api/level` — AI level draft → server-side proof → returns only proven levels
- PWA: a service worker caches the app shell and the model weights (target under 1 MB) so it works with no internet.
  Offline, Reader B is simply off and Reader A uses a stricter bar (more "can't tell", never more guessing).
- Speech: the browser's built-in speech (where the device has it) plus the same words as on-screen text.
- Upstash keys: `pb:read:<sha256>` (7-day expiry) · `pb:budget:<yyyy-mm-dd>` · `pb:level:<hash>`.

## Folders
- `app/`, `components/`, `styles/`, `public/` — UI (lead)
- `app/api/` — the two API routes (codex)
- `lib/engine/` — grammar, parser, interpreter, fix search, solver, level prover, class summary (codex)
- `lib/ai/` — Claude clients, prompts, cache, budget (codex)
- `lib/vision/` — sheet geometry, markers, homography, boxes, `nn.ts`, consensus, live tracker (claude-b)
- `ml/` — Python training, synthetic symbol generator, weight export (claude-b; never deployed)
- `public/models/` — exported weights (claude-b)
- `bench/` — PaperBench photos, labels, runner, results (codex)
- `tests/e2e/` — Playwright (lead's agent team)
- `lib/types.ts`, `lib/i18n/` — shared types and strings (lead)

## Folder ownership (so three builders never edit the same file)
| Lane | Owns | Never edits |
|---|---|---|
| claude (lead, home folder, port 3000) | `app/` except `app/api/`, `components/`, `styles/`, `public/` except `public/models/`, `lib/types.ts`, `lib/i18n/`, `tests/e2e/`, `package.json`, lockfile, configs, README, docs/DEVPOST.md | `lib/engine/`, `lib/vision/`, `lib/ai/`, `ml/`, `bench/` |
| codex (lane, port 3001) | `lib/engine/`, `lib/ai/`, `app/api/`, `bench/`, `scripts/`, unit tests next to its code, video scripts | `app/` (except `app/api/`), `components/`, `lib/vision/`, `ml/` |
| claude-b (lane, port 3002) | `lib/vision/`, `ml/`, `public/models/`, unit tests next to its code | `app/`, `components/`, `lib/engine/`, `lib/ai/`, `package.json` |
New packages: ask the lead in one line; only the lead installs. Shared types change only through the lead.

## Schemas (lib/types.ts, lead-owned; first thing built on Dec 5 so all lanes share them)
```ts
import { z } from "zod";

export const Sym = z.enum(["FWD", "LEFT", "RIGHT", "REPEAT", "END", "EMPTY"]);
export const CellRead = z.object({
  row: z.number().int().min(0), col: z.number().int().min(0),
  sym: Sym, count: z.number().int().min(1).max(9).optional(),      // dots counted by code
  confA: z.number().min(0).max(1), symB: Sym.optional(),
  status: z.enum(["agreed", "a_only", "cant_tell", "user_set"]),
});
export const SheetRead = z.object({
  sheetId: z.string(), levelId: z.string(), levelCheck: z.enum(["match", "mismatch", "unknown"]),
  cells: z.array(CellRead), cantTell: z.number().int(), readMs: z.number(),
});
export type Node = { op: "FWD" | "LEFT" | "RIGHT" } | { op: "REPEAT"; n: number; body: Node[] };
export const Level = z.object({
  id: z.string(), w: z.number().int().max(8), h: z.number().int().max(8),
  walls: z.array(z.tuple([z.number(), z.number()])),
  start: z.object({ x: z.number(), y: z.number(), dir: z.enum(["N", "E", "S", "W"]) }),
  goal: z.object({ x: z.number(), y: z.number() }),
  maxSymbols: z.number().int().max(16),
  concept: z.enum(["sequence", "turns", "loops", "debugging"]),
  source: z.enum(["handmade", "ai_proven"]),
  proof: z.object({ solvable: z.boolean(), shortest: z.number().int(), needsConcept: z.boolean() }).optional(),
});
export const TraceStep = z.object({
  i: z.number(), x: z.number(), y: z.number(), dir: z.string(),
  event: z.enum(["move", "turn", "bump", "goal", "end"]),
});
export const Fix = z.object({
  kind: z.enum(["swap", "add", "remove", "count"]), distance: z.number().int(),
  searched: z.number().int(), message: z.string(),
});
export const ClassSummary = z.object({
  checked: z.number(), reachedStar: z.number(), bugsFound: z.number(), fixesFound: z.number(),
  cantRead: z.number(), byMistake: z.record(z.string(), z.number()), minutesPerPaper: z.number().optional(),
});
```

## Phases (Pacific time). The planner writes one prompt file per lane per day, on Dec 4.
Vedhanth is hand-typing his Pixel Forge game until early Dec 8, so Dec 5–7 tasks must run without him.
- **Sat Dec 5, 9:00 AM — start.**
  - lead: new repo, scaffold, `lib/types.ts`, every route stubbed, sample flow with fake reads, live on Vercel by 1 PM.
  - codex: grammar + parser + interpreter + 30 unit tests; 10 hand-made levels.
  - claude-b: sheet geometry + printable worksheet spec; marker finding + homography on test images; synthetic symbol
    generator.
  - Vedhanth (15 min, after 9 AM): print 10 sheets, draw on them, photograph them. These seed training and the benchmark.
- **Sun Dec 6** — codex: smallest-fix search + solver + `/api/read`. claude-b: model v0 trained, weights exported,
  `nn.ts` with the PyTorch parity test, box slicing on real photos. lead: robot stage, trace player, spoken steps.
  **Gate by end of day: one real photo → robot runs → fix shown.**
- **Mon Dec 7** — claude-b: consensus + can't-tell data; first live-mode spike. codex: PaperBench runner + metrics.
  lead: can't-tell taps, read-back, `/try` polished at 375 px.
- **Tue Dec 8** — claude-b: live mode v1. codex: PaperBench v1 frozen (40 photos) + class summary engine.
  lead: class mode screen + headline numbers.
- **Wed Dec 9** — codex: AI level designer + prover. claude-b: model v1 from benchmark misses; on-screen drawing reader.
  lead (agent team on): `/how` page, Spanish, offline PWA.
- **Thu Dec 10** — live mode hardened on 2–3 phones or cut; accessibility pass; projector mode; fuzz tests.
- **Fri Dec 11** — **feature freeze at noon.** Bug bash. Final benchmark numbers. Script locked. Record the clips.
- **Sat Dec 12** — video done by 11 AM (codex assembles, captions burned in). Devpost by 1 PM. **Submit by 2 PM.**
  Tag `b4a-submission`. `main` stays frozen until Dec 19, 11 AM (judging). New work goes on branch `next`.

## Test plan
- Unit (vitest): parser (balanced and unbalanced repeats), interpreter (bump, star, max steps), fix search (known
  1-edit and 2-edit fixes, "none found"), solver (solvable, unsolvable, needs-loop), consensus rules, budget counter,
  homography on known points, dot counting.
- Parity: `nn.ts` vs PyTorch on 200 samples, max difference under 1e-4.
- Property tests: random programs never crash the interpreter; a returned fix always reaches the star.
- **PaperBench** (real photos, frozen Dec 8): box accuracy, whole-sheet exact match, can't-tell rate,
  wrong-but-confident rate. Merge fails if exact match drops more than 2 points or wrong-but-confident goes over 1%.
- Playwright: sample sheet → fix → star; class sample → summary numbers; offline reload; live mode with a fake camera.
- Accessibility: axe on every route (0 serious or critical), keyboard-only run of the whole demo, VoiceOver pass,
  contrast 4.5:1, reduced motion respected, captions on the video.

## Cost guardrails
- Sample data is pre-read and cached: $0. Reader A is free.
- Reader B only for unsure boxes, cached by image hash, image side ≤ 1400 px, JSON only, short answers.
- Hard cap 300 AI calls a day (Upstash counter). Over the cap → Reader A only, stricter, more "can't tell".
- Level designer: at most 3 tries per request; proven levels cached.
- API credit was about $8 on Nov 10 and Wattch used about $2 since. Take PAID-API LOCK and log dollars spent.

## Privacy and safety (kids use this)
- No accounts, no names on worksheets (seat number or color), no photos stored anywhere.
- Photos stay on the phone. Only the cropped program strip goes to Reader B, only when the adult turned it on.
- No chat with an AI. Kids only ever see fixed messages and proven levels.
- Training and benchmark drawings come from Vedhanth and adults in his family who agree. No other children's work.

## Open questions for Vedhanth
1. Do you have a small robot or board (micro:bit, ESP32, Arduino car, FTC parts)? It decides the GenHacks track.
2. Final name?
3. Which phones can we test on (one iPhone and one Android is ideal)? Is there a printer at home?
4. Top up the Anthropic API credit, or keep the $-cap as is?
