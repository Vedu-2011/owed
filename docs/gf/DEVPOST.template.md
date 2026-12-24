## Project name
Owed

## Tagline (60 characters or less)
{{tagline.money}} held for {{totals.confirmed.orgsWithCash}} nonprofits: find yours, claim it free

## About the project (paste between the lines)
-----
{{top}}

## Creativity & Innovation
![verdict](docs/gf/writeup/02-check-verdict.png)
*25% up front? Owed says "Stop."*

**Owed answers a finder's offer with "Stop", "Be careful" or "Nothing I checked breaks the rules".** `/check` takes the amount, fee and warning signs; the 10% cap is [Code of Civil Procedure §1582](https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf). Never pay anyone to claim.

![insights](docs/gf/writeup/04-insights.png)
*Lost money by kind, with counts.*

## Execution & Functionality
**A second computer, with the State's Dec 23 file, found the same {{totals.confirmed.orgsWithCash}} groups and ${{totals.confirmed.cents}}** (docs/gf/REPRODUCE-MINI.md).
- **Fresh data:** IRS list posted {{irsPosted}}; State rows new since {{newSince.prev}} hold {{newSince.cash}} for {{newSince.groups}} groups.

![research](docs/gf/writeup/05-proof.png)
*Free paper, CSVs, codebook.*

## Practical Impact & Relevance
**Half the groups are owed {{halfBelow}} or less.** The State [mails a notice](https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf) to the last known address, easy to miss. {{nff.share}} of nonprofits surveyed had three months of cash or less ([Nonprofit Finance Fund, 2025](https://nff.org/wp-content/uploads/NFF-2025-Survey-Executive-Summary-1.pdf)).

![found](docs/gf/writeup/06-found-money.png)
*Money found, claim kit ready.*

## Presentation & Clarity
**A script fills most numbers from the repo's files, and a check flags mismatches.**

## What experts told me, and what I changed
**John V. Orth (UNC Law, emeritus; quoted with permission): the state "should handle their unclaimed property the same way it handles unclaimed property belonging to anyone."** He did not review Owed; nothing here is an endorsement. I added a law note.

## The plain limit
**A match can be wrong.** Reviewers saw only names and addresses, which my rule also uses. Only the State decides who gets paid. "Up to {{feeCeiling}} in fees" is a ceiling (every group pays 10%), not money anyone saved. **For learning and checking only. Not financial or legal advice.** California only. No native speaker has read the Spanish.

**Similar work.** Owed is not the first. [ca-unclaimed-nonprofits](https://github.com/zaydmulani09/ca-unclaimed-nonprofits) reports {{peer.total}} with a looser rule: name plus ZIP or city. Owed needs name, city, and ZIP or street. [New York State](https://ag.ny.gov/press-release/2026/attorney-general-james-and-comptroller-dinapoli-encourage-charities-and) searched its list for charities.

## Disclosure
**Pre-existing work:** Owed from BUILD 4 ALL: https://devpost.com/software/owed-j7934s. **New for this event:** "Built for this competition" list (git, after Dec 17, 5:30 PM PT; docs/gf/DISCLOSURE.md).
**AI help:** {{aiHelp}} Blind Claude reviewers (not a person) labeled pairs. I recorded the voiceover. **I made myself:** the idea, the rules, the safety wording.
**Third party:** public State and IRS files; "Built with" tools.

-----

## Built with
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, MiniSearch, GSAP, Lenis, three.js, React Three Fiber, drei, Lucide, qrcode, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis, Chrome Extensions, Claude Code, Codex

## Try-it links
- Live site: https://owed-ashen.vercel.app
- Code repo: https://github.com/Vedu-2011/owed (public)
- Video (2:30 or less): https://youtu.be/pB50a5Devnc

## Prize picks
Best Practical Impact and Best Innovation.
