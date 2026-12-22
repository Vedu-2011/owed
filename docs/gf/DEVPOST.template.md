## Project name
Owed

## Tagline (60 characters or less)
{{tagline.money}} the State holds for {{totals.confirmed.orgsWithCash}} nonprofits: find it free

## About the project (paste between the lines)
-----
{{top}}

## Creativity & Innovation
**A finder offers to "recover" a group's money for a cut. Fair?**

![The checker's verdict on a real group](docs/gf/writeup/02-check-verdict.png)

`/check` (also in Spanish) takes the amount and the fee, and asks about money up front, a bank login or a Social Security number. It checks California's 10 percent cap (Code of Civil Procedure §1582) and says "Stop", "Be careful" or "Nothing you told me breaks the rules". On {{example.cash}} a finder may charge at most {{example.cap}}; the group keeps at least {{example.keep}}. Plain code rules, no AI, nothing stored. Claiming is free. Never pay anyone to claim.

![Where nonprofit money gets lost (/insights)](docs/gf/writeup/04-insights.png)

- **Who is left behind** (`/research`): gaps by size, age and field. Not causes.

## Execution & Functionality
- **Fresh data:** I re-ran the match on the State file of {{fileDate}} and the IRS list of {{irsDate}}: {{newSince.groups}} groups and {{newSince.cash}} are new State rows since the {{newSince.prev}} file.
- **A new accuracy check** on {{acc.pairs}} pairs. Two AI reviewers (not a person), blind, saw only names, city and ZIP. They called {{acc.right}} right and {{acc.wrong}} wrong (95% range {{acc.low}}–100%).
- {{tests}} tests pass.

![A match with its proof](docs/gf/writeup/05-proof.png)

## Practical Impact & Relevance
**Half of the groups are owed less than {{halfBelow}}. That is real cash.** {{nff.share}} of nonprofits hold about three months of cash or less (Nonprofit Finance Fund, 2025).

![A printable claim packet](docs/gf/writeup/03-claim-packet.png)

## Presentation & Clarity
A short video, plain words, Spanish pages and a 60-second try-it box.

## What experts told me, and what I changed
John V. Orth (UNC Law, emeritus) said I may quote him: the state "should handle their unclaimed property the same way it handles unclaimed property belonging to anyone." He did not review Owed, so nothing here is an endorsement. I added a /method law note.

## The plain limit
**The big number is a floor, and a match can be wrong.** "Up to {{feeCeiling}} in fees" is a ceiling (every group pays a finder 10%), not money anyone saved. Owed is not the first to try this match (a public GitHub project, Nov 16, 2026). **For learning and checking only. Not financial or legal advice.** Only California (Oklahoma is a separate page). Spanish pages not read by a native speaker.

## Disclosure
**Pre-existing work:** Owed from BUILD 4 ALL (Dec 5–12, 2026): https://devpost.com/software/owed-j7934s. **New for this event:** everything in "Built for this competition" above, from the git history after Dec 17, 5:30 PM PT (docs/gf/DISCLOSURE.md).
**AI help:** Claude Code (Anthropic) wrote the code from my plans; blind Claude reviewers (not a person) labeled pairs; the voiceover is AI (macOS text-to-speech). The site makes no AI call. **I made myself:** the idea, the rules, the safety wording.
**Third party:** public State and IRS files; Next.js, React, Tailwind, shadcn/ui, DuckDB, Vitest, Playwright, Vercel, Upstash Redis.

Full version: docs/gf/DEVPOST-LONG.md. Sources: docs/SOURCES.md.
-----

## Built with
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis

## Try-it links
- Live site: https://owed-ashen.vercel.app
- Code repo: https://github.com/Vedu-2011/owed (public)
- Video (2:30 or less): [VIDEO URL: Vedhanth adds it after upload]

## Prize picks
Best Practical Impact and Best Innovation.

## TODO (not pasted)
TODO(baseline): analysis/baseline/results.json does not exist on gf yet (gf6 job 170). When it lands, add the baseline comparison to the Results table and, only if strong and true, to the tagline (60 characters or less). Re-run `node docs/gf/fill.ts`.
