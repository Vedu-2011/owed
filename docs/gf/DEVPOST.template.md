## Project name
Owed

## Tagline (60 characters or less)
{{tagline.money}} the State holds for {{totals.confirmed.orgsWithCash}} nonprofits: find it free

## About the project (paste between the lines)
-----
{{top}}

## The offer checker
**A finder offers to "recover" a group's money for a cut. Fair?**

![The checker's verdict on a real group](docs/gf/writeup/02-check-verdict.png)

`/check` (also in Spanish) takes the amount and the fee and asks if money was asked up front, or a bank login or Social Security number. It checks California's 10 percent cap (Code of Civil Procedure §1582) and says "Stop", "Be careful" or "Nothing you told me breaks the rules", with the law quoted. On {{example.cash}} a finder may charge at most {{example.cap}}; the group keeps at least {{example.keep}}. Plain rules in code, no AI, nothing stored. Claiming is free. Never pay anyone to claim.

![A printable claim packet](docs/gf/writeup/03-claim-packet.png)

## Why it matters
**Half of the groups are owed less than {{halfBelow}}. That is real cash for them.** {{nff.share}} of nonprofits hold about three months of cash or less (Nonprofit Finance Fund, 2025).

![A match with its proof](docs/gf/writeup/05-proof.png)

## What is new, and how it was checked
**Four things, each with its check.**

![Where nonprofit money gets lost](docs/gf/writeup/04-insights.png)

- **Where the money gets lost** (`/insights`): dollars by payment type, holder and size, with counts because one payment is {{topProperty.share}} of the dollars.
- **Fresh data:** I re-ran the match on the State file of {{fileDate}} and the IRS list of {{irsDate}}: {{newSince.groups}} groups and {{newSince.cash}} are new since {{newSince.prev}}.
- **A new accuracy check** on {{acc.pairs}} pairs. Two AI reviewers (not a person), each alone and blind, saw only names, city and ZIP. They called {{acc.right}} right and {{acc.wrong}} wrong (95% range {{acc.low}}–100%). A small sample, not a statewide rate.
- **Who is left behind** (`/research`, with a download pack): size, age and field show gaps in who has Confirmed money. Associations, not causes.

## What experts told me, and what I changed
**No expert has answered yet, so nothing here is an endorsement.** I emailed people who study nonprofit cash and fee scams. If anyone replies I will ask before I quote them and list what I changed.

## The plain limit
**The big number is a floor, and a match can be wrong.**  "Up to {{feeCeiling}} in fees" is a ceiling that assumes every group paid a finder the full 10%; it is not money anyone saved. A public GitHub project from Nov 16, 2026 also tries this match, so Owed is not the first. **For learning and checking only. Not financial or legal advice.** Only California (Oklahoma is a separate page). Spanish pages not read by a native speaker.

## Disclosure
**Pre-existing work:** Owed from BUILD 4 ALL (Dec 5–12, 2026), https://devpost.com/software/owed-j7934s. **New for this event:** everything in "Built for this competition" above, from the git history after Dec 17, 5:30 PM PT (docs/gf/DISCLOSURE.md).
**AI help:** Claude Code (Anthropic) wrote the code from my plans; blind Claude reviewers (not a person) labeled pairs; the voiceover is AI (macOS text-to-speech). The site makes no AI call. **I made myself:** the idea, the rules, the safety wording.
**Third party:** public State and IRS files; Next.js, React, Tailwind, shadcn/ui, DuckDB, Vitest, Playwright, Vercel, Upstash Redis.

Full version: docs/gf/DEVPOST-LONG.md. Sources: docs/SOURCES.md.
-----

## Built with
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis

## Try-it links
- Live site: <LIVE URL, https://owed-ashen.vercel.app unless a new one is set>
- Code repo: <REPO URL or none>
- Video (2:30 or less): <VIDEO URL> (AI voiceover, macOS text-to-speech)

## Prize picks
Best Practical Impact and Best Innovation. (Prizes are 1st, 2nd, 3rd, Best Innovation, Best Practical Impact.)
