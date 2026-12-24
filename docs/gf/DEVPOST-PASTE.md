# DEVPOST-PASTE — Owed for Global FinTech: paste each block into its Devpost field

Filled from public-data/live/*.json, bench/results.json, docs/DATA-NOTES.md and docs/SOURCES.md by `node docs/gf/fill.ts`. Do not edit by hand: edit the matching docs/gf/*.template.md and re-run. `npx vitest run tests/docs` checks it.
<ANGLE BRACKETS> are filled in at submit.

## Field: Project name
Owed

## Field: Tagline (60 characters or less)
$3.98M held for 487 nonprofits: find yours, claim it free

## Field: About the project (paste everything between the two lines; 6509 characters)
-----
**Aiming for: Best Practical Impact.**

**The treasurer of Somis Christian Community Church in Simi Valley can type the church's name into Owed, see the $1,314.20 the State holds, with proof, and print a claim packet.**

**Why this is fintech:** A finder's offer to recover this money for a cut is a financial contract, so Owed checks it against California's 10% cap and flags up-front fees.

Owed found money like this for **487 nonprofits: $3,977,248.02**. One group holds $1,551,911 (39%), and the other 486 share $2,425,337.

**Owed won Best Education & Social Impact at [BUILD 4 ALL](https://devpost.com/software/owed-j7934s).**

**Why I built it:** I read that California is holding [more than $15 billion](https://patch.com/california/across-ca/ca-has-15-billion-unclaimed-property-could-some-it-be-yours) in unclaimed property, some for food banks and children's hospitals, and wondered if one person with a laptop could check every nonprofit.

### Try it in 60 seconds
![demo](docs/gf/writeup/07-core-action.gif)
*Type "Somis", get the claim kit.*
1. **Check a finder's offer** (made-up): https://owed-ashen.vercel.app/check?amount=1314.20&org=770039617&fee=25&upfront=1&ex=1
2. **Print a claim packet:** https://owed-ashen.vercel.app/check/packet?org=770039617
3. **Where money gets lost:** https://owed-ashen.vercel.app/insights
4. **Chrome extension:** https://owed-ashen.vercel.app/extension shows a group's money on ProPublica

### Results
**Almost every AI-checked match was right, but the total is a floor.**

| What | Result |
|---|---|
| Confirmed money the State holds | **$3,977,248.02** for **487** groups (the State file I used, Dec 16, 2026). $753,010.61 has a claim started |
| Accuracy | **100 of 100 right, 0 wrong** (two AI reviewers, not a person); 95% range 96.3% to 100%. After a bug fix, three checks: 0 wrong in 287 decided pairs (98.7% to 100%), 3 unsure. A newer 300-pair check (152 rechecked): 298 right, 1 wrong, 1 unsure |
| Plain name search | Exact legal names find 375 of Owed's 487 groups (84.0% of the dollars); Owed adds 112. Name search returns 2,330 more properties, but 284 hit a wrong group or shared name (most others unchecked, not proven wrong) |
| Floor | Confirmed holds only about 17% of the real matches I can find in my first check (303 pairs, 3.5% to 23.5%); a bigger second check (1,873 pairs) found about 20% (13% to 25%). AI reviewers, 95% ranges |
| Second state, Oklahoma | $387,614.27 for 165 groups; 99 of 100 pairs right, 0 wrong, 1 unsure (95% range 94.6% to 99.8%). "Reported", not "unclaimed" (its file has no claim status) |

**AI:** Claude Code wrote this event's app code, Codex some tests; no AI runs the matching or money math. **Before this competition:** I built Owed Dec 5–12, 2026 for BUILD 4 ALL: State-to-IRS matching with proof and free claim steps. **Built for this competition (from Dec 17, 2026):** offer checker, letter scanner and reply writer, claim packet, money check-up, Chrome extension, money-loss page, fresh data, new accuracy checks, research page, Oklahoma, more Spanish pages.

**Judge's map:** **Creativity:** https://owed-ashen.vercel.app/check, https://owed-ashen.vercel.app/research. **Execution:** https://owed-ashen.vercel.app/method. **Practical Impact:** https://owed-ashen.vercel.app/check/packet?org=770039617. **Presentation:** https://youtu.be/pB50a5Devnc


## Creativity & Innovation
![verdict](docs/gf/writeup/02-check-verdict.png)
*25% up front? Owed says "Stop."*

**Owed answers a finder's offer with "Stop", "Be careful" or "Nothing I checked breaks the rules".** `/check` takes the amount, fee and warning signs; the 10% cap is [Code of Civil Procedure §1582](https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf). Never pay anyone to claim.

![insights](docs/gf/writeup/04-insights.png)
*Lost money by kind, with counts.*

## Execution & Functionality
**A second computer, with the State's Dec 23 file, found the same 487 groups and $3,977,248.02** (docs/gf/REPRODUCE-MINI.md).
- **Fresh data:** IRS list posted Dec 8, 2026; State rows new since Dec 2 hold $168,848.71 for 33 groups.

![research](docs/gf/writeup/05-proof.png)
*Free paper, CSVs, codebook.*

## Practical Impact & Relevance
**Half the groups are owed $1,450 or less.** The State [mails a notice](https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf) to the last known address, easy to miss. 52% of nonprofits surveyed had three months of cash or less ([Nonprofit Finance Fund, 2025](https://nff.org/wp-content/uploads/NFF-2025-Survey-Executive-Summary-1.pdf)).

![found](docs/gf/writeup/06-found-money.png)
*Money found, claim kit ready.*

## Presentation & Clarity
**A script fills most numbers from the repo's files, and a check flags mismatches.**

## What experts told me, and what I changed
**John V. Orth (UNC Law, emeritus; quoted with permission): the state "should handle their unclaimed property the same way it handles unclaimed property belonging to anyone."** He did not review Owed; nothing here is an endorsement. I added a law note.

## The plain limit
**A match can be wrong.** Reviewers saw only names and addresses, which my rule also uses. Only the State decides who gets paid. "Up to $397,724.80 in fees" is a ceiling (every group pays 10%), not money anyone saved. **For learning and checking only. Not financial or legal advice.** California only. No native speaker has read the Spanish.

**Similar work.** Owed is not the first. [ca-unclaimed-nonprofits](https://github.com/zaydmulani09/ca-unclaimed-nonprofits) reports $14.2 million with a looser rule: name plus ZIP or city. Owed needs name, city, and ZIP or street. [New York State](https://ag.ny.gov/press-release/2026/attorney-general-james-and-comptroller-dinapoli-encourage-charities-and) searched its list for charities.

## Disclosure
**Pre-existing work:** Owed from BUILD 4 ALL: https://devpost.com/software/owed-j7934s. **New for this event:** "Built for this competition" list (git, after Dec 17, 5:30 PM PT; docs/gf/DISCLOSURE.md).
**AI help:** Claude Code (Anthropic) wrote the app code for this event from my plans. Codex (OpenAI) wrote some of the Chrome extension's tests and reviewed code and claims; earlier, in BUILD 4 ALL, it wrote part of the matcher and data code. Claude chat and Claude Code helped me plan and draft text. Blind Claude reviewers (not a person) labeled pairs. I recorded the voiceover. **I made myself:** the idea, the rules, the safety wording.
**Third party:** public State and IRS files; "Built with" tools.

-----

## Field: Built with (tags, comma separated)
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, MiniSearch, GSAP, Lenis, three.js, React Three Fiber, drei, Lucide, qrcode, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis, Chrome Extensions, Claude Code, Codex

## Field: Try-it links
- Live site: https://owed-ashen.vercel.app
- Code repo: https://github.com/Vedu-2011/owed (public)
- Video (2:30 or less): https://youtu.be/pB50a5Devnc

## Field: Prize picks
Best Practical Impact and Best Innovation.

## Field: Image gallery
Files and captions: docs/gf/GALLERY-CARDS.md (the 13 designed cards in docs/gf/gallery-cards/, upload in file order). Project image: docs/gf/thumbnail.jpg. Do not upload docs/gf/gallery/ (old raw shots).

## Field: AI disclosure (if the form has a box)
Claude Code (Anthropic) wrote the app code for this event from my plans. Codex (OpenAI) wrote some of the Chrome extension's tests and reviewed code and claims; earlier, in BUILD 4 ALL, it wrote part of the matcher and data code. Claude chat and Claude Code helped me plan and draft text. Two blind Claude reviewers labeled name pairs in the accuracy checks (not a person). No AI in the matcher, the money math or the offer checker; the site makes no AI call. I recorded the video voiceover myself; there is no AI voice.
