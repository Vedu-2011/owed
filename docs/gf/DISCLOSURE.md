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
How to list it (the final job re-runs this and replaces the list below):

```
cd ~/Hackathons/_worktrees/owed-gf--d
git log gf --since="2026-12-17 17:30 -0800" --no-merges --pretty='- %h %s'
git diff --stat d6a5eed..gf
```

Planned list (placeholder, from docs/gf plan; the final job replaces it with what really shipped):
- [ ] **Where nonprofit money gets lost** page: Confirmed dollars by kind of property, by kind of holder, the biggest holders, claim sizes, and a "how to stop this" list for treasurers.
- [ ] **Is this offer fair?** checker: fee percent, upfront fee, bank-login request and other signs checked against California's 10% cap (Code of Civil Procedure §1582), plus a "what you keep" calculator. Plain rules, no AI.
- [ ] **Fresh data**: the State's Dec 16 file and the newer IRS file, with a "new since Dec 2" count done by code.
- [ ] A new accuracy check on newly matched pairs.
- [ ] Spanish for the new pages.
- [ ] (Only if it ships) a second state.
- [ ] Story files: this disclosure, the Devpost text, a 2:30 video script.
Not new, so I will not call it new: the matcher, the privacy rules, search, group pages, the claim steps, the map, and the first Spanish pages.

## AI help (disclosed)
- **Claude Code (Anthropic) wrote the code**, from my plans and rules. Earlier, in BUILD 4 ALL, Codex (OpenAI) also wrote code. For this event I used Claude Code only.
- **Claude chat helped me plan** and write drafts. I decided what to build, what to hold back, and the words on the site.
- **Blind Claude reviewers** (AI, not a person) labeled name pairs in the accuracy checks. I say "AI reviewers" everywhere. I have not had a person re-score the test.
- **Claude subagents played mock judges** to find weak spots in my plan and pages. They are not real judges and their scores are not results.
- **No AI in the matcher or the money math.** Plain code matches names and adds up dollars. The site makes no AI call and costs $0 to run.
- If an AI voiceover is used in the video, the video says so.

## Third-party resources
- **Public data:** State Controller unclaimed-property file (Dec 2 and Dec 16, 2026) and the IRS Exempt Organizations Business Master File (Nov 10, 2026, and a newer one if refreshed). Both are public files. Sources with dates: docs/SOURCES.md.
- **Law and rules:** California Code of Civil Procedure §1582 (10% cap, no fee before the claim is approved), read in the State Controller's law book (https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf, Feb 2026).
- **Tools:** Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis. Licenses: Credits on the Method page and docs/CREDITS.md.
- **Framing facts:** Nonprofit Finance Fund 2025 survey, NAUPA FY2025 report, Candid 2025 (each with its link in docs/SOURCES.md).

## What I made myself
The idea, the matching rules and tiers, the plan for the test, what to show and what to hold back, the safety wording, and the choice of what is new for this event.

## Limits (say this plainly on every page and in the Devpost)
For learning and checking only. Not financial or legal advice. Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim. A match can be wrong. No result does not mean nothing is owed.

## Not duplicate
The BUILD 4 ALL entry is the matcher and lookup. This entry is the money-safety and money-loss work on top of it, plus fresh data. The Devpost text puts the new work first so a judge never has to guess.
