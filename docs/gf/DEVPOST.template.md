## Project name
Owed

## Tagline (60 characters or less)
{{tagline.money}} the State holds for {{totals.confirmed.orgsWithCash}} nonprofits: claim free

## About the project (paste between the lines)
-----
{{top}}

## Creativity & Innovation
**A finder offers to "recover" a group's money for a cut. Fair?**

![The checker's verdict on a real group](docs/gf/writeup/02-check-verdict.png)

`/check` (also in Spanish) asks for the amount and fee, and whether the finder wants money up front, your bank login or Social Security number. It checks California's 10 percent cap (Code of Civil Procedure §1582) and says "Stop", "Be careful" or "Nothing you told me breaks the rules". On {{example.cash}} a finder may charge at most {{example.cap}}. Never pay anyone to claim.

![Where nonprofit money gets lost (/insights)](docs/gf/writeup/04-insights.png)

- **Who is left behind** (`/research`): gaps by size, age and field.

## Execution & Functionality
- **Fresh data:** IRS list {{irsDate}}; State rows added since the {{newSince.prev}} file hold {{newSince.cash}} for {{newSince.groups}} groups.

![A match with its proof](docs/gf/writeup/05-proof.png)

## Practical Impact & Relevance
**Half the groups are owed {{halfBelow}} or less.** {{nff.share}} of nonprofits surveyed hold about three months of cash or less (Nonprofit Finance Fund, 2025).

![A printable claim packet](docs/gf/writeup/03-claim-packet.png)

## Presentation & Clarity
Short video, plain words, Spanish pages.

## What experts told me, and what I changed
John V. Orth (UNC Law, emeritus) said I may quote him: the state "should handle their unclaimed property the same way it handles unclaimed property belonging to anyone." He did not review Owed, so nothing here is an endorsement. I added a /method law note.

## The plain limit
**A match can be wrong.** "Up to {{feeCeiling}} in fees" is a ceiling (every group pays 10%), not money anyone saved. Owed is not the first to try this match (a public GitHub project, Nov 16, 2026). **For learning and checking only. Not financial or legal advice.** California only (Oklahoma is separate). Spanish pages not read by a native speaker.

## Disclosure
**Pre-existing work:** Owed from BUILD 4 ALL: https://devpost.com/software/owed-j7934s. **New for this event:** everything under "Built for this competition" in the git history after Dec 17, 5:30 PM PT (docs/gf/DISCLOSURE.md).
**AI help:** Claude Code (Anthropic) and Codex (OpenAI) wrote the code from my plans; blind Claude reviewers (not a person) labeled pairs; I recorded the voiceover myself. The site makes no AI call. **I made myself:** the idea, the rules, the safety wording.
**Third party:** public State and IRS files; the tools in "Built with" plus Base UI, MiniSearch, React Three Fiber and drei.

-----

## Built with
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, GSAP, Lenis, three.js, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis

## Try-it links
- Live site: https://owed-ashen.vercel.app
- Code repo: https://github.com/Vedu-2011/owed (public)
- Video (2:30 or less): [VIDEO URL: Vedhanth adds it after upload]

## Prize picks
Best Practical Impact and Best Innovation.
