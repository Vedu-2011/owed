# Owed — design critique, round 3 (job ui2/030, Dec 19 2026)

Benchmarks: juanmora.co only. Awwwards Sites of the Day returned 403 Forbidden to Playwright (Dec 19, 22:47 PT),
so no SOTD pages were recorded.

## Loop 0 — start of round 3 (frames: _coord/design/after/owed-r3-start, dev server on :3112, commit 3a76e53)
Scored by one fresh subagent that saw only the frames (ours + juanmora), no code or context.

| Criterion | Score |
|---|---|
| First-5-seconds motion | 5 |
| Scroll motion | 3 |
| Type | 5 |
| Color / glow | 4 |
| 3D object | 3 |
| Looks dated (10 = very) | 6 |
| Looks AI-made (10 = very) | 7 |

Findings (frame names refer to that folder):
- load-0.6: nav, practice banner and file date are on screen before the hero moves; the choreography is buried under chrome.
- load-0.9 → 2.0: a real sequence exists (count-up, blurred lead rising, amount line, stamp).
- load-2.5: the 3D check and coins arrive last and small, off to the side, like an add-on, not the climax.
- scroll-02 → 04: the pinned "How Owed finds it" is the only scroll moment and only swaps a screenshot.
- scroll-07 → 13: a long static report; nothing scrubs, fills, scales or moves.
- load-4.0: mint crosshatch over the whole page reads as a 2008 bank-check template; glow is a faint corner blob.
- scroll-00: too many words (four caveat lines + six links in one screen); dotted perforation + boxed red stamp read as 2012 skeuomorphism.
- scroll-05: beige-yellow safety panel next to dark green reads as a default "warning" section.
- scroll-08 / 10: equal card rows and a 2x2 card grid with "See the proof" links = stock landing-page rhythm; scroll-07 stat row is a cliché.
- Type: hero number strong; lead line too loose and gray; every section opens with the same H2 size.

Top changes it asked for: hero as a stage (chrome fades in after the count-up), the 3D check as the main subject that
moves with scroll, 3–4 pinned/scrubbed scenes, delete the crosshatch, cut copy by half, kill card grids, a type scale with
one oversized moment per scene, replace 2012 props with motion.

My own critique (impeccable / design-taste-frontend / review-animations checklists, same frames + code):
- Load motion runs on separate CSS delays + a GSAP tween, not one timeline; nothing hides the chrome, so the sequence has no stage.
- No preloader. The 3D check fades in on its own clock after requestIdleCallback, so its arrival time varies.
- The 3D object only reacts to scroll inside the hero; it never bridges into the next scene.
- Reduced motion path is correct (server-printed final state); keep it.

## Loops 1–3 (same scorer prompt each time: one fresh subagent, frames + juanmora only, no code)

| Criterion | Loop 0 | Loop 1 | Loop 2 | Loop 3 (final) |
|---|---|---|---|---|
| First-5-seconds motion | 5 | 4 | 4 | 5 |
| Scroll motion | 3 | 4 | 4 | 4 |
| Type | 5 | 5 | 5 | 5 |
| Color / glow | 4 | 4 | 4 | 5 |
| 3D object | 3 | 3 | 3 | 3 |
| Looks dated (10 = very) | 6 | 6 | 6 | 5 |
| Looks AI-made (10 = very) | 7 | 7 | 7 | 7 |

Frames: `_coord/design/after/owed-r3-loop1b`, `-loop2`, `-loop3`. The target was 8+ and dated/AI-made 3 or lower.
**It was not reached in the 3 loops the job allows.** Honest read of why:

- Loops 1 and 2 were recorded in headless Chrome with software WebGL (SwiftShader). Its shader compile froze the page for
  about 0.6 s in the middle of the wipe, and both scorers marked the sequence down for that freeze. Measured with a
  real GPU (`--use-angle=metal`, Apple M4 Pro): the 0.9 s compile happens before the 3D "ready" event, so it now
  hides behind the preloader. Loop 3 was recorded with the GPU flags (copy of study.mjs at /tmp/study-gpu.mjs).
- The 3D check stayed at 3 in every loop. Each scorer wanted soft, clay-like lit volumes like juanmora's. A flat,
  tilted card with coins does not read as that, even with thickness, clearcoat, an environment light box and metal
  coins. Getting there needs a new object (or a modeled one), not more tuning.
- Every scorer called the lower page "stacked SaaS sections" because it shows the same groups three times (drifting
  cards, ledger rows, ranked list) and ends on a county map that practice data cannot fill. Fixing that means cutting
  or merging sections. That is a content decision for the planner, not something to do inside a motion job.

What changed between loops (all on redesign-ui):
- Loop 1: studio lighting and metal coins on the 3D check; tilt on tiles; the stat row became big stacked numbers that
  count up on scroll; the small-groups card grid became ledger rows.
- Loop 2: the preloader holds until the 3D check has drawn its first frame (max 1.6 s); the check got real thickness
  and a clean face (issuer, total, amount line, payee: no MICR, no "pay to" label, no weave); coins kept in frame;
  more solid nav glass; small ones listed smallest first; true screenshot sizes.
- Loop 3: a mint line fills on the preloader while it holds; warnings are led by type (red dot) instead of tinted boxes;
  softer edge vignette; a shorter count.
- After loop 3 (defects it named): the amount line now spans the whole number; the count is nearly done before the
  check fades in, so the two numbers do not disagree on screen; the small-first amounts use the grotesk, not mono.

Still open (for the planner):
1. Re-capture public/how/*.png in the new look. They show real data from the live site, and this lane only has
   practice data, so I kept the old ones.
2. Merge the three small-group blocks into one scene, and decide what happens to the map while it runs on practice data.
3. A different 3D object (soft lit volumes) if the 3D score matters.
