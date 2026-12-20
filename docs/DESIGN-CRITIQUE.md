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
