# DEVPOST-PASTE — Owed for Global FinTech: paste each block into its Devpost field

Filled from public-data/live/*.json, bench/results.json, docs/DATA-NOTES.md and docs/SOURCES.md by `node docs/gf/fill.ts`. Do not edit by hand: edit docs/gf/DEVPOST.template.md and re-run. `npx vitest run tests/docs` checks it.
<ANGLE BRACKETS> are filled in at submit.

## Field: Project name
Owed

## Field: Tagline (60 characters or less)
$3.98M the State holds for 487 nonprofits: find it free

## Field: About the project (paste everything between the two lines; 5739 characters)
-----
**Earlier projects by the same builder:** Second Look (IceHacks Best AI Hack) · Wattch (STEM2Connect Honorable Mention). Those are my earlier projects, not part of Owed.

CBS News told Yolo County Food Bank director Karen Baker that California held its money. "It's my money?" she asked ([CBS, Mar 2026](https://www.cbsnews.com/news/california-unclaimed-property-state-owes-charities-money/)) Owed finds it for **487 nonprofits: $3,977,248.02**.

[VEDHANTH: your 1–2 sentence why — a real person + a number]

**Owed finds the money California is holding for small nonprofits, shows the proof, and checks whether a finder's offer is fair.**

![Owed home page: the big number and the search box](docs/gf/writeup/01-home.png)

### Try it in 60 seconds
1. **Check a finder's offer** (25% fee, money up front): https://owed-ashen.vercel.app/check?amount=1314.20&org=770039617&fee=25&upfront=1
2. **Print a claim packet** for the same group: https://owed-ashen.vercel.app/check/packet?org=770039617
3. **See where nonprofit money gets lost:** https://owed-ashen.vercel.app/insights

### Results
| What | Result |
|---|---|
| Confirmed money the State holds | **$3,977,248.02** for **487** groups (State file Dec 16, 2026) |
| Accuracy checks (two AI reviewers, not a person) | 100 of 100 new pairs right, 0 wrong (95% range 96.3%–100%); 147 of 150 earlier pairs right (range 97.5%–100.0%) |
| Recall floor | Confirmed holds only about 17% of the real matches I can find (95% range 3.5% to 23.5%), so the total is a floor |
| Second state, Oklahoma | $387,614.27 for 165 groups; 99 of 100 checked pairs right, 0 wrong. "Reported", not "unclaimed" (its file has no claim status) |

**Before this competition:** Owed already existed. I built it Dec 5–12, 2026 for BUILD 4 ALL: it matches the State's unclaimed-property file to the IRS nonprofit list, with proof and free claim steps. **Built for this competition (from Dec 17, 2026):** an "Is this offer fair?" checker for finder fees, a claim packet, a page on where nonprofit money gets lost, fresh data, a new accuracy check, a research page, Oklahoma, Spanish pages. **AI:** Claude Code wrote the code; the matcher, money math and checker use no AI.

### Judge's map
- **Creativity & Innovation:** the offer checker and the "who is left behind" research (`/check`, `/research`).
- **Execution & Functionality:** live site, 1,179 tests, two blind accuracy checks, a re-runnable download pack (`/method`).
- **Practical Impact & Relevance:** check an offer, print the free claim steps (`/check/packet`).
- **Presentation & Clarity:** the video, five pictures, plain words, Spanish pages.


## The offer checker
**A finder offers to "recover" a group's money for a cut. Fair?**

![The checker's verdict on a real group](docs/gf/writeup/02-check-verdict.png)

`/check` (also in Spanish) takes the amount and the fee and asks if money was asked up front, or a bank login or Social Security number. It checks California's 10 percent cap (Code of Civil Procedure §1582) and says "Stop", "Be careful" or "Nothing you told me breaks the rules", with the law quoted. On $1,314.20 a finder may charge at most $131.42; the group keeps at least $1,182.78. Plain rules in code, no AI, nothing stored. Claiming is free. Never pay anyone to claim.

![A printable claim packet](docs/gf/writeup/03-claim-packet.png)

## Why it matters
**Half of the groups are owed less than $1,450. That is real cash.** 52% of nonprofits hold about three months of cash or less (Nonprofit Finance Fund, 2025).

![A match with its proof](docs/gf/writeup/05-proof.png)

## What is new, and how it was checked
**Four things, each with its check.**

![Where nonprofit money gets lost](docs/gf/writeup/04-insights.png)

- **Where the money gets lost** (`/insights`): dollars by payment type, holder and size, with counts because one payment is 38.4% of the dollars.
- **Fresh data:** I re-ran the match on the State file of Dec 16, 2026 and the IRS list of Dec 7, 2026: 33 groups and $168,848.71 are new since Dec 2.
- **A new accuracy check** on 100 pairs. Two AI reviewers (not a person), each alone and blind, saw only names, city and ZIP. They called 100 right and 0 wrong (95% range 96.3%–100%). A small sample.
- **Who is left behind** (`/research`, with a download pack): size, age and field show gaps in who has Confirmed money. Not causes.

## What experts told me, and what I changed
**No expert has answered yet, so nothing here is an endorsement.** I emailed people who study nonprofit cash and fee scams. If anyone replies I will ask before quoting them.

## The plain limit
**The big number is a floor, and a match can be wrong.**  "Up to $397,724.80 in fees" is a ceiling that assumes every group paid a finder the full 10%; it is not money anyone saved. A public GitHub project from Nov 16, 2026 also tries this match, so Owed is not the first. **For learning and checking only. Not financial or legal advice.** Only California (Oklahoma is a separate page). Spanish pages not read by a native speaker.

## Disclosure
**Pre-existing work:** Owed from BUILD 4 ALL (Dec 5–12, 2026), https://devpost.com/software/owed-j7934s. **New for this event:** everything in "Built for this competition" above, from the git history after Dec 17, 5:30 PM PT (docs/gf/DISCLOSURE.md).
**AI help:** Claude Code (Anthropic) wrote the code from my plans; blind Claude reviewers (not a person) labeled pairs; the voiceover is AI (macOS text-to-speech). The site makes no AI call. **I made myself:** the idea, the rules, the safety wording.
**Third party:** public State and IRS files; Next.js, React, Tailwind, shadcn/ui, DuckDB, Vitest, Playwright, Vercel, Upstash Redis.

Full version: docs/gf/DEVPOST-LONG.md. Sources: docs/SOURCES.md.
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
