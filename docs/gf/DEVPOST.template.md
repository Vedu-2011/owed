## Project name
Owed

## Tagline (60 characters or less)
{{tagline.money}} sits with the State. {{totals.confirmed.orgsWithCash}} nonprofits may not know it

## About the project (paste between the lines)
-----
{{top}}

## Creativity & Innovation
![The checker's verdict](docs/gf/writeup/02-check-verdict.png)

`/check` asks for the amount, the fee, and any request for up-front money, a bank login or Social Security number. It checks California's 10% cap (Code of Civil Procedure §1582), then says "Stop", "Be careful" or "Nothing you told me breaks the rules". Never pay anyone to claim.

![Where money gets lost](docs/gf/writeup/04-insights.png)

## Execution & Functionality
- **Fresh data:** IRS list {{irsDate}}; State rows added since the {{newSince.prev}} file hold {{newSince.cash}} for {{newSince.groups}} groups.
- **Run again:** on a second computer, with the State's Dec 23 file, it found the same {{totals.confirmed.orgsWithCash}} groups and ${{totals.confirmed.cents}} (docs/gf/REPRODUCE-MINI.md).

![A match with its proof](docs/gf/writeup/05-proof.png)

## Practical Impact & Relevance
**Half the groups are owed {{halfBelow}} or less.** {{nff.share}} of nonprofits surveyed hold about three months of cash or less (Nonprofit Finance Fund, 2025).

![A claim packet](docs/gf/writeup/03-claim-packet.png)

## Presentation & Clarity
A script fills most numbers from my data files.

## What experts told me, and what I changed
John V. Orth (UNC Law, emeritus; quoted with permission): the state "should handle their unclaimed property the same way it handles unclaimed property belonging to anyone." He did not review Owed; nothing here is an endorsement. I added a law note.

## The plain limit
**A match can be wrong.** The reviewers saw only names, city and ZIP, which my rule also uses. Only the State decides who gets paid. "Up to {{feeCeiling}} in fees" is a ceiling (every group pays 10%), not money anyone saved. Owed is not the first to try this match (a GitHub project, Nov 16, 2026). **For learning and checking only. Not financial or legal advice.** The total is California only. No native speaker has read the Spanish pages.

## Disclosure
**Pre-existing work:** Owed from BUILD 4 ALL: https://devpost.com/software/owed-j7934s. **New for this event:** the "Built for this competition" list (git, after Dec 17, 5:30 PM PT; docs/gf/DISCLOSURE.md).
**AI help:** {{aiHelp}} Blind Claude reviewers (not a person) labeled pairs. I recorded the voiceover myself. **I made myself:** the idea, the rules, the safety wording.
**Third party:** public State and IRS files; the "Built with" tools plus Base UI, MiniSearch, React Three Fiber and drei.

-----

## Built with
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, GSAP, Lenis, three.js, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis

## Try-it links
- Live site: https://owed-ashen.vercel.app
- Code repo: https://github.com/Vedu-2011/owed (public)
- Video (2:30 or less): https://youtu.be/pB50a5Devnc

## Prize picks
Best Practical Impact and Best Innovation.
