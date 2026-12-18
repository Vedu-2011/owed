# DEVPOST-PASTE — Owed for Global FinTech: paste each block into its Devpost field

Filled from public-data/live/*.json, bench/results.json, docs/DATA-NOTES.md and docs/SOURCES.md by `node docs/gf/fill.ts`. Do not edit by hand: edit docs/gf/DEVPOST.template.md and re-run. `npx vitest run tests/docs` checks it.
<ANGLE BRACKETS> are filled in at submit.

## Field: Project name
Owed

## Field: Tagline (60 characters or less)
Find nonprofit money the State holds, and spot a bad finder

## Field: About the project (paste everything between the two lines; 4320 characters)
-----
**Before this competition:** Owed already existed. I built it Dec 5–12, 2026 for BUILD 4 ALL: it matched the State's unclaimed-property file to the IRS list of California nonprofits, with search, proof on every match and free claim steps. **Built for this competition (from Dec 17, 2026):** an "Is this offer fair?" checker for finder fees, a page on where nonprofit money gets lost, a re-run of the match on the State's newer file, a new accuracy check, a research page, and Spanish for the new pages. **AI:** Claude Code wrote the code from my plans; there is no AI in the matcher, the money math or the offer checker.

## The offer checker
A finder calls a small nonprofit and offers to "recover" its unclaimed money for a cut. Owed's checker (`/check`, also in Spanish) takes the amount and the fee, and asks whether anything happened: money up front, a bank login, a Social Security number, a rush, "only we can claim it". It checks the offer against California's 10 percent cap (Code of Civil Procedure §1582) and says "Stop", "Be careful" or "Nothing you told me breaks the rules", with the law quoted and what the group keeps. Example: on $1,314.20 a finder may charge at most $131.42; the group keeps at least $1,182.78. Plain rules in code, a test for each: no AI, nothing stored. Claiming is free on the State Controller's site. Never pay anyone to claim.

## The finder, in one line
California is holding **$3,977,248.02** that the State's own file ties to **487** nonprofits (782 payments, file dated Dec 16, 2026). Owed matches the State file to the IRS list, shows the proof for each match and the steps to claim for free. Half of those groups are owed less than $1,450; 52% of nonprofits hold about three months of cash or less (Nonprofit Finance Fund, 2025).

## What is new, and how it was checked
- **Where the money gets lost** (`/insights`): dollars by payment type, holder kind and size, with counts because one payment is 38.4% of the dollars.
- **Fresh data:** I re-ran the whole match on the State file dated Dec 16, 2026 and the IRS list dated Dec 7, 2026. 33 groups and $168,848.71 are new since the Dec 2 file.
- **A new accuracy check** on 100 newly matched pairs. Two AI reviewers (not a person), each alone and blind, saw only names, city and ZIP. They called 100 right and 0 wrong (95% range 96.3%–100%). A small sample, not a statewide rate. Earlier: 147 of 150 Confirmed pairs right (range 97.5%–100.0%).
- **Who is left behind** (`/research`, with a download pack): size, age and field show clear gaps in who has Confirmed money. Associations, not causes; no person has checked the statistics.

## The plain limit
Recall is low. The validation report says the Confirmed list holds only about 17% of the real matches I can find (95% range 3.5% to 23.5%), so the big dollar number is a floor and is probably too low. A match can be wrong; no result does not mean nothing is owed. "Up to $397,724.80 in fees" is a ceiling that assumes every group paid a finder the full 10%; it is not money anyone saved. A public GitHub project from Nov 16, 2026 also matches the State's file to the IRS list, so Owed is not the first to try this match. I add the proof on each match, the privacy rules, the claim steps and the checker. **For learning and checking only. Not financial or legal advice.** Only California. Spanish pages not read by a native speaker.

## Disclosure
**Pre-existing work:** Owed from BUILD 4 ALL (Dec 5–12, 2026): matcher, privacy rules, search, group pages, claim steps, map, Method page, first Spanish pages. https://devpost.com/software/owed-j7934s **New for this event:** everything listed above, from the git history after Dec 17, 5:30 PM PT (list in docs/gf/DISCLOSURE.md).
**AI help:** Claude Code (Anthropic) wrote the code from my plans; Claude chat helped plan; blind Claude reviewers (not a person) labeled pairs; the video voiceover is AI (macOS text-to-speech). The site makes no AI call. **I made myself:** the idea, the rules, what to show and hold back, the safety wording.
**Third party:** public State and IRS files; Next.js, React, TypeScript, Tailwind, shadcn/ui, Zod, DuckDB, Vitest, Playwright, Vercel, Upstash Redis.

Full version with every number, the law quotes and the challenges: docs/gf/DEVPOST-LONG.md in the code repo. Sources: docs/SOURCES.md.
-----

## Field: Built with (tags, comma separated)
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis

## Field: Try-it links
- Live site: <LIVE URL, https://owed-ashen.vercel.app unless a new one is set>
- Code repo: <REPO URL or none>
- Video (2:30 or less): <VIDEO URL> (AI voiceover, macOS text-to-speech)

## Field: Prize picks
Best Practical Impact and Best Innovation. (Prizes are 1st, 2nd, 3rd, Best Innovation, Best Practical Impact.)

## Field: Image gallery
Files and captions: docs/gf/GALLERY-GF.md (files in docs/gf/gallery/).

## Field: AI disclosure (if the form has a box)
Claude Code (Anthropic) wrote the code from my plans; Claude chat helped me plan; two blind Claude reviewers labeled name pairs in the accuracy checks (not a person). No AI in the matcher, the money math or the offer checker; the site makes no AI call.
