# DEVPOST-PASTE — Owed for Global FinTech: paste each block into its Devpost field

Filled from public-data/live/*.json, bench/results.json, docs/DATA-NOTES.md and docs/SOURCES.md by `node docs/gf/fill.ts`. Do not edit by hand: edit the matching docs/gf/*.template.md and re-run. `npx vitest run tests/docs` checks it.
<ANGLE BRACKETS> are filled in at submit.

## Field: Project name
Owed

## Field: Tagline (60 characters or less)
$3.98M the State holds for 487 nonprofits: claim free

## Field: About the project (paste everything between the two lines; 5754 characters)
-----
**Aiming for: Best Practical Impact.**

**Why this is fintech:** Owed checks a financial contract, a finder's fee, against California's 10% cap, flags up-front fees, and helps a group claim free.

**Owed won Best Education & Social Impact at BUILD 4 ALL (Dec 2026).** 

The treasurer of Somis Christian Community Church in Simi Valley can open Owed, search the group's name and see $1,314.20 that the State holds for it, with the proof. Then check a finder's offer, print the claim kit and file for free on the State's site. Owed does this for **487 nonprofits: $3,977,248.02**. One group holds $1,551,911 (39%); without it, $2,425,337 for 486 groups.

**Why I built it:** In November 2026 I read that California is holding [more than $15 billion](https://patch.com/california/across-ca/ca-has-15-billion-unclaimed-property-could-some-it-be-yours) in unclaimed property, some of it for food banks and churches, and I wondered if one person with a laptop could check it for every nonprofit. **So I built Owed: it finds small nonprofits' money, shows proof, and checks whether a finder's offer is fair.**

![Owed home page: big number and search box](docs/gf/writeup/01-home.png)

### Try it in 60 seconds
1. **Check a finder's offer** (made-up example: 25% fee, money up front): https://owed-ashen.vercel.app/check?amount=1314.20&org=770039617&fee=25&upfront=1&ex=1
2. **Print a claim packet:** https://owed-ashen.vercel.app/check/packet?org=770039617
3. **See where nonprofit money gets lost:** https://owed-ashen.vercel.app/insights

### Results
| What | Result |
|---|---|
| Confirmed money the State holds | **$3,977,248.02** for **487** groups (State file Dec 16, 2026). $753,010.61 of that has a claim started |
| Accuracy | **100 of 100 right, 0 wrong** (two AI reviewers, not a person) from names, city and ZIP; 95% range 96.3% to 100%. Three checks after a bug fix: 0 wrong in 287 decided pairs (98.7% to 100%), 3 more unsure |
| Plain name search | Exact legal names find 375 of Owed's 487 groups (84.0% of the dollars); Owed adds 112 (full count). It returns 2,330 more properties: 284 hit a wrong group or shared name; most others are unchecked, not proven wrong |
| Floor | Confirmed holds only about 17% of the real matches I can find (303 counted pairs, 95% range 3.5% to 23.5%), so the total is a floor. A larger Dec 23 check (1,873 pairs, AI reviewers) found 20.2% (13.0% to 25.4%) |
| Second state, Oklahoma | $387,614.27 for 165 groups; 99 of 100 pairs right, 0 wrong, 1 unsure (95% range 94.6% to 99.8%). "Reported", not "unclaimed" (its file has no claim status) |

**AI:** Claude Code and Codex wrote the code; no AI in the money math. **Before this competition:** I built Owed Dec 5–12, 2026 for BUILD 4 ALL: State file matched to the IRS nonprofit list, with proof and free claim steps. **Built for this competition (from Dec 17, 2026):** an "Is this offer fair?" checker, a letter scanner and reply writer, a claim packet, a money check-up, a Chrome extension, a page on where nonprofit money gets lost, fresh data, a new accuracy check, a research page, Oklahoma, more Spanish pages.

**Judge's map:** **Creativity:** `/check`, `/research`. **Execution:** `/method`. **Practical Impact:** `/check/packet`. **Presentation:** the video.


## Creativity & Innovation
**A finder offers to "recover" a group's money for a cut. Fair?**

![The checker's verdict on a real group](docs/gf/writeup/02-check-verdict.png)

`/check` (also in Spanish) asks for the amount and fee, and whether the finder wants money up front, your bank login or Social Security number. It checks California's 10 percent cap (Code of Civil Procedure §1582) and says "Stop", "Be careful" or "Nothing you told me breaks the rules". On $1,314.20 a finder may charge at most $131.42. Never pay anyone to claim.

![Where nonprofit money gets lost (/insights)](docs/gf/writeup/04-insights.png)

- **Who is left behind** (`/research`): gaps by size, age and field.

## Execution & Functionality
- **Fresh data:** IRS list Dec 7, 2026; State rows added since the Dec 2 file hold $168,848.71 for 33 groups.

![A match with its proof](docs/gf/writeup/05-proof.png)

## Practical Impact & Relevance
**Half the groups are owed $1,450 or less.** 52% of nonprofits surveyed hold about three months of cash or less (Nonprofit Finance Fund, 2025).

![A printable claim packet](docs/gf/writeup/03-claim-packet.png)

## Presentation & Clarity
Short video, plain words, Spanish pages.

## What experts told me, and what I changed
John V. Orth (UNC Law, emeritus) said I may quote him: the state "should handle their unclaimed property the same way it handles unclaimed property belonging to anyone." He did not review Owed, so nothing here is an endorsement. I added a /method law note.

## The plain limit
**A match can be wrong.** "Up to $397,724.80 in fees" is a ceiling (every group pays 10%), not money anyone saved. Owed is not the first to try this match (a public GitHub project, Nov 16, 2026). **For learning and checking only. Not financial or legal advice.** California only (Oklahoma is separate). Spanish pages not read by a native speaker.

## Disclosure
**Pre-existing work:** Owed from BUILD 4 ALL: https://devpost.com/software/owed-j7934s. **New for this event:** everything under "Built for this competition" in the git history after Dec 17, 5:30 PM PT (docs/gf/DISCLOSURE.md).
**AI help:** Claude Code (Anthropic) and Codex (OpenAI) wrote the code from my plans; blind Claude reviewers (not a person) labeled pairs; I recorded the voiceover myself. The site makes no AI call. **I made myself:** the idea, the rules, the safety wording.
**Third party:** public State and IRS files; the tools in "Built with" plus Base UI, MiniSearch, React Three Fiber and drei.

-----

## Field: Built with (tags, comma separated)
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, GSAP, Lenis, three.js, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis

## Field: Try-it links
- Live site: https://owed-ashen.vercel.app
- Code repo: https://github.com/Vedu-2011/owed (public)
- Video (2:30 or less): [VIDEO URL: Vedhanth adds it after upload]

## Field: Prize picks
Best Practical Impact and Best Innovation.

## Field: Image gallery
Files and captions: docs/gf/GALLERY-CARDS.md (the 13 designed cards in docs/gf/gallery-cards/, upload in file order). Project image: docs/gf/thumbnail.jpg. Do not upload docs/gf/gallery/ (old raw shots).

## Field: AI disclosure (if the form has a box)
Claude Code (Anthropic) wrote the app code for this event from my plans; Codex (OpenAI) wrote some extension tests and reviewed code, and wrote part of the earlier BUILD 4 ALL code; Claude chat helped me plan; two blind Claude reviewers labeled name pairs in the accuracy checks (not a person). No AI in the matcher, the money math or the offer checker; the site makes no AI call. I recorded the video voiceover myself; there is no AI voice.
