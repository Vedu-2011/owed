# DISCLOSURE — Owed for Global FinTech 2026

The rules ask for three things: pre-existing work, AI help, third-party resources. This file is the source for the Devpost
"Disclosure" section (docs/gf/DEVPOST.md copies it). Plain words, "I" not "we".

## Before this competition
Owed already existed. I built it Dec 5–12, 2026 for BUILD 4 ALL (https://build4all.devpost.com). Its Devpost page is
https://devpost.com/software/owed-j7934s. The main branch at the start of this event is commit d6a5eed
("Merge next into main: Owed live data"). That version already had:
- **Matching.** The State Controller's unclaimed-property file matched to the IRS list of California nonprofits, with plain-code rules
  and two tiers, Confirmed and Likely. Only Confirmed is added into the headline.
- **Privacy filter.** Rows with a person's name are dropped when the file is loaded, and a second check holds back groups that look like a person.
- **Search** for a group or a town.
- **Group page** with each amount, its State ID and a plain "why I think it is this group" line.
- **Claim page**: the free three-step way to claim on the State's ClaimIt site, with the 10% finder cap mentioned.
- **"Tell this group"** notice and message, and a **"this is not us"** button.
- **Money near you** (ZIP or town), and a **map** page for every county and town.
- **How it decides** page, where anyone can type two names and watch the steps.
- **Method page**, with the accuracy checks (147 of 150 Confirmed pairs right, two blind Claude reviewers, not a person).
- **Spanish** versions of the home, group, claim and method pages.
- **Tests and checks**: 581 automated tests, and an accessibility check with 0 serious problems on the tested pages.
- Headline then: $3,674,775.50 Confirmed for 469 groups (State file dated Dec 2, 2026; IRS file dated Nov 10, 2026).

## Built for this competition (from Dec 17, 2026)
Everything in the git history of the `gf` branch after Thu Dec 17, 2026, 5:30 PM PT counts as new work for this event.
What really shipped, from `git log gf --since="2026-12-17 17:30 -0800" --no-merges` (refreshed Dec 17, 2026, by the story lane):

- **Where nonprofit money gets lost** page (`/insights`, `/es/insights`): Confirmed dollars by kind of property, by kind of holder, the biggest holders, claim sizes, tips for treasurers.
- **Is this offer fair?** checker (`/check`, `/es/check`): fee percent or dollars, up-front fee, bank-login request and other signs, checked against California's 10% cap (Code of Civil Procedure section 1582), with sources and a "what you keep" box. Plain rules, no AI.
- **SavingsLine** component (the most a finder could take, with a link to `/check`). Not on the group page yet on `gf` at the time of writing.
- **Fresh data**: the State's Dec 16 file (Confirmed $3,977,248.02 for 487 groups) with a "new since Dec 2" count done by code (33 groups).
- **A new accuracy check**: 100 newly matched pairs, labeled by two AI reviewers (not a person).
- **Tests** for all of the above, including Playwright and axe checks on the new pages.
- **Story files**: this disclosure, the Devpost text filled from the data files by `docs/gf/fill.ts`, the 2:30 video script, the gallery, two rounds of mock judges.
- Added after that first list (dates from `git log --diff-filter=A`, gf10 job 190, Dec 23): the claim packet (`/check/packet`, Dec 17), Oklahoma (`/ok`, data Dec 17, page Dec 18; shown apart and never added to the California number), the research page (`/research`, Dec 18), the money check-up (`/checkup`, Dec 19), the Chrome extension (`extension/`, Dec 20), and the letter scanner and reply writer on `/check` (`lib/check/letter.ts`, `lib/check/reply.ts`, Dec 18).

Commits when this list was made (newest first; later ones are in the git history of `gf`):

- 929b672 feat: insights schema round 2 — optional stats, health_plan + payments holder kinds, sample + contract tests
- a9c166c feat: pipeline.json for the Dec 16 run (from-scratch second run: 0 rows differ)
- b3dd873 test: holder merge test now checks topHolders; DATA-NOTES wording
- c475c50 docs: DATA-NOTES for the Dec 16 file run and the fresh 100-pair check
- 6cda5c9 feat: publish Dec 16 State file (Confirmed $3,977,248.02, 487 groups) with insights.json and newSince
- 2d85c6f feat: fresh-file support: env dates, OWED_PUBLISH_REPO, fresh accuracy scripts
- 6f24d85 fix: review findings — Spanish decimal comma, $/% read from the fee text, exact-10% cents match the cap, 'a bit more than 10%', honest ok verdict, drop unsourced SSN sentence
- 4eeeb77 test: Playwright + axe for /check and /es/check (phone, keyboard, prefill, errors, 1440)
- 55aaf43 fix: review findings — plural 'other kinds', es number format, bad insights file shows friendly message, keep acronyms
- 535c8cf feat: SavingsLine (10% a finder could take, link to /check?amount=)
- 1bae721 feat: /check + /es/check 'Is this offer fair?' page (GET form, ?amount= prefill, cited findings, what you keep)
- 9bc8ae0 test: Playwright + axe for /insights and /es/insights; neutral size subtitle; screenshots
- 13b109d docs: SOURCES append for Global FinTech (gf4)
- 73f1631 docs: gf EXPERTS list (outreach drafts live in _coord, not sent)
- 9c9abf5 docs: gf SCRIPT word count
- d5e7f2c test: big-sentence, tips, finder line unit tests; fix doubled page title
- a0bc175 docs: gf SCRIPT draft
- 0a1c590 feat: /insights + /es/insights 'Where nonprofit money gets lost' page, nav + home links
- 1ab9d43 feat: offer-checker rules (CCP §1582 cap, scam signs) with cited sources + 37-case table
- 3f63726 feat: insights pipeline (by property type, holder kind, top holders, size) + insights.json on the Dec 2 file
- 083f6a7 docs: gf DEVPOST draft with placeholders
- 9fe38e2 docs: gf MOCK-JUDGES-1 with ranked fix list
- 83e2630 feat: insights.json contract (zod) + made-up sample + sum test
- b7a9086 docs: gf DISCLOSURE.md
- 9d365c5 docs: gf JUDGES wording
- cc0feb3 chore: turn off Vercel git deploys on gf (storage nearly full)
- c6bafaf docs: gf JUDGES.md (criteria, judges, what wins). That file was later removed; see planner notes (private)

Not new, so I will not call it new: the matcher, the privacy rules, search, group pages, the claim steps, the map, and the first Spanish pages.

## AI help (disclosed)
- **Claude Code (Anthropic) wrote the app code for this event** from my plans. **Codex (OpenAI)** wrote some of the Chrome extension's tests and reviewed code and claims; earlier, in BUILD 4 ALL, it wrote part of the matcher and data code. **Claude chat and Claude Code** helped me plan and draft text.
- Where to see it: Codex's tests are in tests/extension/ and its extension review is docs/gf/CODEX-EXT-REVIEW.md. The bullet above is copied word for word into the Devpost text by docs/gf/fill.ts.
- I decided what to build, what to hold back, and the words on the site.
- **Blind Claude reviewers** (AI, not a person) labeled name pairs in the accuracy checks. I say "AI reviewers" everywhere. I have not had a person re-score the test.
- **Claude subagents played mock judges** to find weak spots in my plan and pages. They are not real judges and their scores are not results.
- **No AI in the matcher or the money math.** Plain code matches names and adds up dollars. The site makes no AI call and costs $0 to run.
- The video voiceover is my own recording (no AI voice, rule Dec 22). I recorded the voiceover myself.

## Third-party resources
- **Public data:** State Controller unclaimed-property file (Dec 2 and Dec 16, 2026) and the IRS Exempt Organizations Business Master File (Nov 10, 2026, and a newer one if refreshed). Both are public files. Sources with dates: docs/SOURCES.md.
- **Law and rules:** California Code of Civil Procedure §1582 (10% cap, no fee before the claim is approved), read in the State Controller's law book (https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf, Feb 2026).
- **Tools:** Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, DuckDB, Parquet, MiniSearch, GSAP, Lenis, three.js, React Three Fiber, drei, Lucide, qrcode, Vitest, Playwright, axe-core, Vercel, Upstash Redis. Licenses: Credits on the Method page and docs/CREDITS.md.
- **Framing facts:** Nonprofit Finance Fund 2025 survey, NAUPA FY2025 report, Candid 2025 (each with its link in docs/SOURCES.md).

## What I made myself
The idea, the matching rules and tiers, the plan for the test, what to show and what to hold back, the safety wording, and the choice of what is new for this event.

## Limits (say this plainly on every page and in the Devpost)
For learning and checking only. Not financial or legal advice. Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim. A match can be wrong. No result does not mean nothing is owed.

## Not duplicate
The BUILD 4 ALL entry is the matcher and lookup. This entry is the money-safety and money-loss work on top of it, plus fresh data. The Devpost text puts the new work first so a judge never has to guess.
