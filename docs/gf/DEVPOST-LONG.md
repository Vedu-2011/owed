# DEVPOST (long version) — Owed for Global FinTech Innovation Challenge 2026

The short version in DEVPOST.md is what gets pasted. This long one keeps every number, the law quotes and the challenges. Filled from public-data/live/*.json, bench/results.json, docs/DATA-NOTES.md and docs/SOURCES.md by `node docs/gf/fill.ts`. Do not edit by hand: edit the matching docs/gf/*.template.md and re-run. `npx vitest run tests/docs` checks it.

## Project name
Owed

## Tagline (60 characters or less)
$3.98M held for 487 nonprofits: find yours, claim it free

## About the project (paste between the lines)
-----
**Aiming for: Best Practical Impact.**

**The treasurer of Somis Christian Community Church in Simi Valley can open Owed, type the church's name, see the $1,314.20 the State holds, with proof, and print a claim packet.**

**Why this is fintech:** A finder's offer to recover this money for a cut is a financial contract, so Owed checks it against California's 10% cap and flags up-front fees.

Owed found money like this for **487 nonprofits: $3,977,248.02**. One group holds $1,551,911 (39%), and the other 486 share $2,425,337.

**Owed won Best Education & Social Impact at [BUILD 4 ALL](https://devpost.com/software/owed-j7934s).**

**Why I built it:** California is holding [more than $15 billion](https://patch.com/california/across-ca/ca-has-15-billion-unclaimed-property-could-some-it-be-yours) in unclaimed property, some for food banks and children's hospitals, so I tested whether one person with a laptop could check every nonprofit.

**AI:** Claude Code wrote this event's app code, Codex some tests; no AI runs the matching or money math. **Before this competition:** I built Owed Dec 5–12, 2026 for BUILD 4 ALL: State-to-IRS matching with proof and free claim steps. **Built for this competition (from Dec 17, 2026):** offer checker, letter scanner and reply writer, claim packet, money check-up, Chrome extension, money-loss page, fresh data, new accuracy checks, research page, Oklahoma, more Spanish pages.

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
| Second state, Oklahoma | $387,614.27 for 165 groups; one hospital holds 70% of it; 99 of 100 pairs right, 0 wrong, 1 unsure (95% range 94.6% to 99.8%). "Reported", not "unclaimed" (its file has no claim status) |


**Judge's map:** **Creativity:** https://owed-ashen.vercel.app/check, https://owed-ashen.vercel.app/research. **Execution:** https://owed-ashen.vercel.app/method. **Practical Impact:** https://owed-ashen.vercel.app/check/packet?org=770039617. **Presentation:** https://youtu.be/pB50a5Devnc


**In short:** California is holding **$3,977,248.02** that Owed matched to **487** nonprofits (782 payments, from the Dec 16, 2026 State file). $753,010.61 of it already has a claim started. Money ends up there when an account goes quiet or a check is never cashed. Then someone offers to "recover" it for a cut. Owed finds the money, shows the proof, and checks whether a finder's offer is fair, so a treasurer keeps more of what is theirs.

## Creativity & Innovation
**An offer checker and a research page, built from the State's own files.**

![The checker's verdict on a made-up offer](docs/gf/writeup/02-check-verdict.png)
*A made-up offer on a real group's $1,314.20: 25% and paid up front. Owed says "Stop", quotes the law and shows what the group keeps.*

![Where nonprofit money gets lost](docs/gf/writeup/04-insights.png)
*Where the money gets lost: each kind of payment, biggest first, with how many payments and groups it covers.*

1. **Is this offer fair?** (`/check`, also in Spanish). A treasurer types the amount and the finder's fee, and ticks anything that happened (money up front, a bank login, a Social Security number, a rush, "only we can claim it"). Owed checks it against California's 10 percent cap and says "Stop", "Be careful" or "Nothing I checked breaks the rules", with the law quoted and what the group keeps. Example: on $1,314.20 (a real group page) the most a finder may charge is $131.42, so the group keeps at least $1,182.78. Plain rules in code, no AI. The app does not save the answers; they sit in the page's own link. Each group page also shows the most a finder could take from that group.

2. **Where nonprofit money gets lost** (`/insights`, also in Spanish). The Confirmed dollars grouped by kind of payment, by who was holding it (banks, insurers, health care, payment companies, government offices, other) and by size, plus the biggest holders by name, as the State's file spells them. It ends with a short "how a treasurer can stop this" list. One payment type, Commissions, is 38.4% of the dollars, because a single $1,528,861.15 payment sits in it, so the page shows payment counts next to dollars. Holders in "Other" are 25.1% of the dollars: the name did not tell my keyword rules what kind of company it was, and the page says so.

3. **Who is left behind, a research page with the data.** I compared the 487 groups with Confirmed money to all 205,183 California groups in the IRS file, by size, age and field (`/research`). Groups with 50 million dollars or more in income are far more likely to have Confirmed money (6.1%) than groups reporting no income (0.11%); adjusted odds ratio 22 (range 13 to 37), partly because my file only holds payments of about 500 dollars and up. The raw rates (6.1% and 0.11%) and the adjusted odds ratio are two different measures, so they give different "times as likely" numbers. Groups ruled exempt before 1950 are more likely (0.59%; adjusted odds ratio 1.97 (range 1.36 to 2.85)) and groups ruled in 2020 or later rarely are (0.04%; 0.18 (range 0.11 to 0.29)). Health care stands out (1.27%; 3.0 (range 1.9 to 4.6)). These are associations, not causes, and one organization holds most of the health care dollars. The data is in a download pack (the Confirmed and Likely files, a codebook, how to reproduce, and a validation report). The Confirmed list holds only about 17% of the real matches I can find in my first check; a bigger second check found about 20% (13% to 25%), so the big number is a floor. AI reviewers, not a person, did all the labeling, and no person has checked the statistics.

![The research page's download pack](docs/gf/writeup/05-proof.png)
*The research page: the paper, the CSV files and a codebook, free to download.*

### The law in plain words (what the checker uses)
California Code of Civil Procedure §1582, read in the State Controller's law book (Feb 2026):
- The fee may be "not in excess of 10 percent of the recovered property."
- An agreement is invalid if it "requires the owner to pay a fee or compensation prior to approval of the claim".
- An agreement is also invalid, at any fee, if it is made "between the date a report is filed" and "the date the property is paid or delivered" to the State (§1582(a)(1)(A)). So a finder's deal signed after the report but before the State has the money is not valid. The checker does not test this rule.
- The finder must tell the owner what the property is, that the Controller holds it, and where to claim it directly.
The cap does not apply to county probated estates. The checker covers cash property claims by a finder and cannot know your whole situation.

## Execution & Functionality
**Fresh data, a blind accuracy check, and tests for every rule.**

- **Fresh data.** I used the State's Dec 16, 2026 file (the State's page says it updates every Thursday) and the IRS list posted Dec 8, 2026. I re-ran the whole match on both with the same rules. 33 groups and $168,848.71 are new State rows since the Dec 2 file. Compared with the BUILD 4 ALL submission (Dec 2 State file, Nov 10 IRS list), the number of groups with Confirmed money went from 469 to 487 ($3,977,248.02 now). That second change is bigger because it counts every property that joined or left the Confirmed list (92 joined, 39 left), from the newer IRS list as well as the newer State file. I ran the match from scratch twice and the two outputs were identical.
- **A new accuracy check** on 100 newly matched pairs. Two AI reviewers (not a person), each alone and blind, saw only names, city and ZIP. They called 100 of 100 right and 0 wrong (95% range 96.3%–100%). That is a small sample, and both reviewers said "same" for every pair, so it shows no wrong match was visible from those fields. It is not a statewide rate.
- **A bigger check on Dec 23**, 300 Confirmed pairs, this time with street addresses: AI reviewers called 298 right, 1 wrong (a school matched to its booster club) and 1 unsure (95% range 98.1% to 99.9% of the decided pairs). 152 of the pairs were in earlier checks, so I do not add it to the 287.

### What it does (the old parts, still in the app)
**Search, proof, free claim steps.**

Search for a group or a town. A group page lists each amount with its State ID and a plain sentence on why I think it is that group. Every match is Confirmed or Likely, and only Confirmed is added into the big number. A three-step claim page, a "tell this group" notice, a county and town map, a "this is not us" button, and a page where you type two names and watch the computer decide.

### How I built it
Two public files: the State Controller's unclaimed-property download (the Dec 16, 2026 file, 3,938,391 owner rows) and the IRS list of tax-exempt groups (posted Dec 8, 2026, 205,183 organizations). Plain code cleans names, scores 61,369,488 pairs and sets a tier. Money is added by code only. A privacy filter drops rows that look like a person before anything is saved, and 21 more groups were held back after matching. The pages are made from small data files built ahead of time, so they stay light on a phone. The offer checker is a short list of rules with a test for each one. 1,918 automated tests passed on Dec 23.

### Challenges
- One payment is 38.4% of all the dollars, so a chart of dollars alone would be one bar. I show counts too.
- Being strict makes the number small. I chose a smaller true number over a bigger guess.
- My first accuracy test (Dec 10, 300 pairs, two AI reviewers) found a real bug in my rules: a university matched to a student honor-society chapter. 11 of 13 Confirmed pairs were right (range 57.8%–95.7%). I fixed it without touching other rules. A later test of 150 fresh Confirmed pairs found 147 right, 0 wrong, 3 unsure (range 97.5%–100.0%). The reviewers are AI, not a person.
- Owed is not the first to try this match. A public GitHub project, [ca-unclaimed-nonprofits](https://github.com/zaydmulani09/ca-unclaimed-nonprofits) (Nov 16, 2026), reports $14.2 million for 5,055 California groups. It counts the same name plus the same ZIP or city, on payments of $100 and up. Owed is stricter: the name, the city, and the ZIP or street must all agree, and it reads only the State's "$500 and up" file. So Owed's total is smaller, and probably too low. New York State also [searched its own list for charities](https://ag.ny.gov/press-release/2026/attorney-general-james-and-comptroller-dinapoli-encourage-charities-and) in November 2026: more than 4,000 groups, about $10.8 million. What I add is a stricter match with the reasons shown, the privacy rules, the claim steps and the offer checker.

## Practical Impact & Relevance
**It is hard for a busy treasurer to tell a fair offer from a bad one.**

![The home page's first screen](docs/gf/writeup/01-home.png)
*The first screen: the Confirmed total, the number of nonprofits, and a box to type your group's name.*

![The result after typing Somis](docs/gf/writeup/06-found-money.png)
*Type "Somis": Owed finds the church's money, has the claim kit ready, and gives the next step.*

Many nonprofits run on thin cash. In the Nonprofit Finance Fund's 2025 survey, 52% of the groups that answered had three months of cash or less. When the State is holding a few hundred or a few thousand dollars for them, it matters. Half of the groups Owed found are owed $1,450 or less.

Claiming is free on the State Controller's site. But the State's own brochure says a "finder" may charge up to 10 percent, and the FTC warns that an upfront "processing" fee is a scam. The rules are public, but a busy treasurer may not know where to look.

![A printable claim packet](docs/gf/writeup/03-claim-packet.png)
*The claim packet: a checklist and the State ID, filled in for this group. Claiming is free.*

## Presentation & Clarity
**A short video with a voiceover, plain words, Spanish pages, a "Try it in 60 seconds" box above, and a page of sources with dates.** Limits are stated below, next to the numbers they limit.

## What experts told me, and what I changed
**One expert has answered, and he said I may quote him. He did not review Owed, so nothing here is an endorsement.** John V. Orth, William Rand Kenan, Jr. Professor of Law (emeritus), University of North Carolina, wrote on Dec 22: "The state should handle their unclaimed property the same way it handles unclaimed property belonging to anyone. What the state does should be limited to what the relevant statute says." He did not review or endorse Owed; he wrote that he is not qualified to evaluate my search. **What I changed:** I added a "What the law says" note on /method with links to the statute and the Uniform Law Commission page, and it says plainly that choosing nonprofits was my choice, not a legal difference. Other experts I emailed have not answered; I will ask before quoting anyone.

## Limits (please read)
- **For learning and checking only. Not financial or legal advice.** The checker is a classroom tool and can be wrong.
- Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.
- A match can be wrong. No result does not mean nothing is owed.
- "Up to $397,724.80 in fees" is a ceiling: it assumes every group paid a finder the full 10%. It is not money anyone saved.
- Accuracy numbers come from AI reviewers (two per check, plus a tie-breaker in the newest one), not a person, on small samples. A person has not checked them. Recall is low: Confirmed holds only about 17% of the real matches I can find in my first check; a bigger second check found about 20% (13% to 25%). So the total is probably too low. How I did the first check in the table above: a wide search for look-alike pairs that ignores city and ZIP, then I drew 491 pairs with fixed random seeds (including the best 4 candidates of each of 100 randomly drawn IRS groups), two AI reviewers labeled them blind, and I scaled the labels up by group (docs/VALIDATION.md, section 3).
- The big number is California only; Oklahoma has its own page and is never added in. The Spanish pages have not been read by a native speaker.
- Real people are not shown. Rows that look like a person are removed by rules, and rules can miss one.

## Disclosure
**Pre-existing work.** Owed (BUILD 4 ALL, Dec 5–12, 2026; it won Best Education & Social Impact there): the matcher, privacy rules, search, group pages, claim steps, map, "how it decides", Method page and first Spanish pages. https://devpost.com/software/owed-j7934s
**New for this event (from Dec 17, 2026):** the new parts under Creativity & Innovation and Execution & Functionality, from the git history after Dec 17, 5:30 PM PT. A commit list, not complete, is in docs/gf/DISCLOSURE.md; the git history has every one.
**AI help.** Claude Code (Anthropic) wrote the app code for this event from my plans. Codex (OpenAI) wrote some of the Chrome extension's tests and reviewed code and claims; earlier, in BUILD 4 ALL, it wrote part of the matcher and data code. Claude chat and Claude Code helped me plan and draft text. Blind Claude reviewers (not a person) labeled name pairs in the accuracy checks. I recorded the video voiceover myself. There is no AI in the matcher or the money math, and the site makes no AI call.
**What I made myself.** The idea, the rules and tiers, what to show and what to hold back, the safety wording, and the choice of what is new.
**Third party.** Public State and IRS files; Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis, GSAP, Lenis, three.js, React Three Fiber and drei (motion and 3D). Licenses: Method page credits.

## Sources
- State Controller, Download Unclaimed Property Records: https://sco.ca.gov/upd_download_property_records.html (I used the Dec 16, 2026 file; the State's page says it updates every Thursday)
- IRS, Exempt Organizations Business Master File: https://www.irs.gov/charities-non-profits/exempt-organizations-business-master-file-extract-eo-bmf (posted Dec 8, 2026)
- State Controller, Unclaimed Property Law and Regulations (CCP §1582, Feb 2026): https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf
- State Controller brochure ("you may directly claim your property free of charge."): https://www.sco.ca.gov/Files-EO/ucp_brochure.pdf
- FTC, "How to handle unexpected calls about unclaimed funds" (Mar 30, 2026): https://consumer.ftc.gov/consumer-alerts/2026/03/how-handle-unexpected-calls-about-unclaimed-funds
- Nonprofit Finance Fund, 2025 State of the Nonprofit Sector Survey: https://nff.org/wp-content/uploads/NFF-2025-Survey-Executive-Summary-1.pdf
- Full list with dates and quotes: docs/SOURCES.md
-----

## Built with
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, MiniSearch, GSAP, Lenis, three.js, React Three Fiber, drei, Lucide, qrcode, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis, Chrome Extensions, Claude Code, Codex

## Try-it links
- Live site: https://owed-ashen.vercel.app
- Code repo: https://github.com/Vedu-2011/owed (public)
- Video (2:30 or less): https://youtu.be/pB50a5Devnc (I recorded the voiceover myself)

## Prize picks
Best Practical Impact and Best Innovation. (Prizes are 1st, 2nd, 3rd, Best Innovation, Best Practical Impact.)
