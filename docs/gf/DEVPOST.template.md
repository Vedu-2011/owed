## Project name
Owed

## Tagline (60 characters or less)
Find nonprofit money the State holds, and spot a bad finder

## About the project (paste between the lines)
-----
**Before this competition:** Owed already existed. I built it Dec 5–12, 2026 for BUILD 4 ALL: it matched the State's unclaimed-property file to the IRS list of California nonprofits, with search, proof on every match and free claim steps. **Built for this competition (from Dec 17, 2026):** an "Is this offer fair?" checker for finder fees, a page on where nonprofit money gets lost, a re-run of the match on the State's newer file, a new accuracy check, a research page, and Spanish for the new pages. **AI:** Claude Code wrote the code from my plans; there is no AI in the matcher, the money math or the offer checker.

## The offer checker
A finder calls a small nonprofit and offers to "recover" its unclaimed money for a cut. Owed's checker (`/check`, also in Spanish) takes the amount and the fee, and asks whether anything happened: money up front, a bank login, a Social Security number, a rush, "only we can claim it". It checks the offer against California's 10 percent cap (Code of Civil Procedure §1582) and says "Stop", "Be careful" or "Nothing you told me breaks the rules", with the law quoted and what the group keeps. Example: on {{example.cash}} a finder may charge at most {{example.cap}}; the group keeps at least {{example.keep}}. Plain rules in code, a test for each: no AI, nothing stored. Claiming is free on the State Controller's site. Never pay anyone to claim.

## The finder, in one line
California is holding **${{totals.confirmed.cents}}** that the State's own file ties to **{{totals.confirmed.orgsWithCash}}** nonprofits ({{totals.confirmed.properties}} payments, file dated {{fileDate}}). Owed matches the State file to the IRS list, shows the proof for each match and the steps to claim for free. Half of those groups are owed less than {{halfBelow}}; {{nff.share}} of nonprofits hold about three months of cash or less (Nonprofit Finance Fund, 2025).

## What is new, and how it was checked
- **Where the money gets lost** (`/insights`): dollars by payment type, holder kind and size, with counts because one payment is {{topProperty.share}} of the dollars.
- **Fresh data:** I re-ran the whole match on the State file dated {{fileDate}} and the IRS list dated {{irsDate}}. {{newSince.groups}} groups and {{newSince.cash}} are new since the {{newSince.prev}} file.
- **A new accuracy check** on {{acc.pairs}} newly matched pairs. Two AI reviewers (not a person), each alone and blind, saw only names, city and ZIP. They called {{acc.right}} right and {{acc.wrong}} wrong (95% range {{acc.low}}–100%). A small sample, not a statewide rate. Earlier: {{fresh.right}} of 150 Confirmed pairs right (range {{fresh.low}}–{{fresh.high}}).
- **Who is left behind** (`/research`, with a download pack): size, age and field show clear gaps in who has Confirmed money. Associations, not causes; no person has checked the statistics.

## The plain limit
Recall is low. The validation report says the Confirmed list holds only about {{recall.pct}} of the real matches I can find (95% range {{recall.lo}} to {{recall.hi}}), so the big dollar number is a floor and is probably too low. A match can be wrong; no result does not mean nothing is owed. "Up to {{feeCeiling}} in fees" is a ceiling that assumes every group paid a finder the full 10%; it is not money anyone saved. A public GitHub project from Nov 16, 2026 also matches the State's file to the IRS list, so Owed is not the first to try this match. I add the proof on each match, the privacy rules, the claim steps and the checker. **For learning and checking only. Not financial or legal advice.** Only California. Spanish pages not read by a native speaker.

## Disclosure
**Pre-existing work:** Owed from BUILD 4 ALL (Dec 5–12, 2026): matcher, privacy rules, search, group pages, claim steps, map, Method page, first Spanish pages. https://devpost.com/software/owed-j7934s **New for this event:** everything listed above, from the git history after Dec 17, 5:30 PM PT (list in docs/gf/DISCLOSURE.md).
**AI help:** Claude Code (Anthropic) wrote the code from my plans; Claude chat helped plan; blind Claude reviewers (not a person) labeled pairs; the video voiceover is AI (macOS text-to-speech). The site makes no AI call. **I made myself:** the idea, the rules, what to show and hold back, the safety wording.
**Third party:** public State and IRS files; Next.js, React, TypeScript, Tailwind, shadcn/ui, Zod, DuckDB, Vitest, Playwright, Vercel, Upstash Redis.

Full version with every number, the law quotes and the challenges: docs/gf/DEVPOST-LONG.md in the code repo. Sources: docs/SOURCES.md.
-----

## Built with
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis

## Try-it links
- Live site: <LIVE URL, https://owed-ashen.vercel.app unless a new one is set>
- Code repo: <REPO URL or none>
- Video (2:30 or less): <VIDEO URL> (AI voiceover, macOS text-to-speech)

## Prize picks
Best Practical Impact and Best Innovation. (Prizes are 1st, 2nd, 3rd, Best Innovation, Best Practical Impact.)
