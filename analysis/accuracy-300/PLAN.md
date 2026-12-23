# Accuracy-300 — plan (committed before any label existed)

Job: gf6 240, Dec 23, 2026. Data: State file of Dec 16, 2026, IRS list of Dec 7, 2026, matcher run `e3eea5f42495`.

## What is drawn (`draw.ts`)
- The Dec 16 run has **806 Confirmed rows but only 522 distinct Confirmed pairs** (one owner name + one EIN; many
  properties share a pair). Earlier blind checks (71 label files, 4,006 pairs shown) already showed **374** of the 522.
- So a fresh 300 does not exist. The draw takes **all 148 never-shown pairs** (a census of them, not a sample) and fills the
  other **152** with a seeded random draw from the 374 earlier-shown pairs. Those 152 are re-labelled from scratch by new
  reviewers who never saw the old labels, and this time the reviewers also see both street addresses.
- Seeds: draw `20261224`, display order `20261225`. Ids `A001`–`A300`, meaningless.
- Dollar band of a pair = the sum of the cash on all its Confirmed rows: under $1,000 · $1,000–$4,999 · $5,000–$24,999 ·
  $25,000 and up (`bands.ts`). Bands are only used for reporting; the draw is not stratified (the earlier fresh checks were not).
- Private files (data folder, not git): `~/Hackathons/_data/owed/gf/gf6/accuracy-300/` — `to-label-1.json` (A001–A150),
  `to-label-2.json` (A151–A300), `key.json` (ids → property, EIN, scores, reasons, dollars, fresh or not).

## Who labels — AI only, no person
- **Reviewer 1:** the gf6 lane itself (Claude Opus, AI), all 300 pairs, reading only the blind files.
- **Reviewer 2:** two fresh Claude Sonnet subagents (AI), one per half (A001–A150, A151–A300). They never see reviewer 1's labels.
- **Reviewer 3 (tie-break):** one fresh Claude Sonnet subagent (AI) labels every pair where 1 and 2 disagree, blind
  (it sees the pair only, not the other answers).
- Nobody sees a score, tier, reason, amount or whether a pair was checked before.

Every reviewer sees: State owner name, street, city, ZIP; IRS name, sort name, street, city, ZIP, EIN.
Instruction (all three): answer `same`, `different` or `cant_tell` and give a one-line reason.
"same" = very likely the same organization; "different" = very likely another organization; "cant_tell" = what is
shown is not enough. Never guess: if unsure, `cant_tell`. Use only what is shown (no web lookups).

## Final label and scoring (`score.ts`)
- 1 and 2 agree → that label. They disagree → reviewer 3's label (main rule). Strict rule: any disagreement → `cant_tell`.
- Precision with a Wilson 95% interval two ways: can't tell **excluded** (same / (same + different)) and can't tell
  **counted as wrong** (same / all).
- Reported for all 300, the 148 fresh pairs alone, the 152 re-checked pairs alone, and by dollar band.
  Also weighted by Confirmed rows and by dollars (point values only; the range is for pairs).
- Every `different` (and every `cant_tell`) pair is listed with why the matcher confirmed it (its reason codes).
- 3 or more errors of the same kind → a proposed rule fix with how many Confirmed pairs/rows it would remove. The matcher is not changed.
