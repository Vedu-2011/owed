# DEVPOST — Owed (BUILD 4 ALL) — DRAFT for the planner and Vedhanth

Written Dec 10, 2026; numbers refreshed Dec 10, 2026 (about 10 PM PT) on the fixed data. Everything under the line "--- START OF DEVPOST TEXT ---" is the text to paste. The HTML comments
(`<!-- src: ... -->`) tell the planner where each number comes from. Strip them before pasting (the check script does it:
`npx vitest run tests/docs`). Format: `<!-- src: path -->` means the number just before it is in that file;
`<!-- src: path | token -->` means that exact token is in that file; `<!-- src: run: ... -->` means a command printed it.
Live data is ON for the preview (OWED_DATA=live); the practice-data version is what shows if that switch is off. Re-check every number on the day it is
pasted. The 300-pair test IS scored (docs/DATA-NOTES.md, Dec 10); the frozen result must stay exactly as written there. `npx vitest run tests/docs` checks every src comment against its file and the headline against public-data/live/index.json; keep it green.

--- START OF DEVPOST TEXT ---

**In short:** California is holding unclaimed money for nonprofits, and most of those nonprofits are small. Owed read the State's whole list (3,364,790 <!-- src: public-data/live/stats.json | 3364790 --> properties) and checked it against every nonprofit the IRS lists in California. It found $3,234,207.61 <!-- src: public-data/live/index.json | 3234207.61 --> waiting for 374 <!-- src: public-data/live/index.json --> groups, counting only the surest matches. Half of those groups are owed less than $1,311 <!-- src: run: halfBelow() in lib/ui/small-groups.ts on public-data/live (median 1310.66) -->. Claiming is free.

## Inspiration

In November 2026 I read that California is holding more than $15 billion <!-- src: docs/SOURCES.md | $15 billion --> in unclaimed property, over 84 million separate
items <!-- src: docs/SOURCES.md | 84 million -->. That is the State's own number, not mine. Most of it belongs to people.
But some of it belongs to groups: food banks, clinics, churches, booster clubs, and a few PTAs. A treasurer changes, the old
bank account closes, a refund check goes nowhere, and the money ends up at the State. Nobody tells the group.

New York says it is sending letters to more than 4,000 nonprofits <!-- src: docs/SOURCES.md | 4,000 -->. I wanted to know: can one person with a
laptop do that check for every nonprofit in California, show the proof, and keep it honest?

A few hundred dollars can pay for a season of a club or a month of a pantry, so I built Owed.

## What it does

Owed looks for money the State is holding for nonprofits. It checks the State's list against the IRS list of tax-exempt groups.
I started out calling it a tool for PTAs. The data said otherwise: of the 374 groups with money, only 5 <!-- src: run: count of kind "pta" among groups with cash in public-data/live/index.json --> are PTAs. 

- **Search.** Type a group or a town and see what the State is holding. No result does not mean nothing is owed, and the page links to the State's own search.
- **Group page.** Each amount is listed with its State ID, plus a plain line that says why I think it is this group.
  Every match is "Confirmed" or "Likely". Anything weaker is not counted at all. I do not list it as "possible".
- **Three steps to claim.** Claiming is free on the State Controller's own site, ClaimIt. No deadline <!-- src: docs/SOURCES.md | no time limit -->. The page walks through
  the steps in plain words. It says what papers to get ready, and it says the State can take up to 180 days to decide <!-- src: docs/SOURCES.md | 180 days -->.
  Paid "finders" can charge at most 10% <!-- src: docs/SOURCES.md | 10% -->. You do not need one.
- **Map.** A page for every county and town. 58 <!-- src: run: count of kind "county" in public-data/live/places/index.json --> counties and 198 <!-- src: run: count of kind "town" in public-data/live/places/index.json --> towns.
- **How it decides.** A page where you type any two names and watch the computer clean them up, compare them and decide.
  I made it so a ten-year-old could follow it.
- **Spanish.** The home, group, claim and method pages also come in Spanish.

The number on the home page is **$3,234,207.61** <!-- src: public-data/live/index.json --> that is waiting for
**374** <!-- src: public-data/live/index.json --> groups. That counts only Confirmed matches, with each State property
counted once, and it leaves out property that has already been paid out. The State's file is dated December 2, 2026 <!-- src: public-data/live/index.json | 2026-12-02 -->, the IRS list November 10, 2026 <!-- src: public-data/live/index.json | 2026-11-10 -->, and the site shows both.

Behind that number: **586** <!-- src: public-data/live/index.json --> properties from **380** <!-- src: public-data/live/index.json --> groups are Confirmed.
(380 groups have a Confirmed match, but 374 of them have more than $0 in cash, so the home page says 374.)
**Likely** is a second, smaller pile: $176,125.81 <!-- src: public-data/live/index.json --> across
43 <!-- src: public-data/live/index.json --> properties and 35 <!-- src: public-data/live/index.json --> groups.
It is shown on the group's page with the word "likely" and is never added into the big number.

## Most of these groups are small

- Half of the groups are owed less than $1,311 <!-- src: run: 187th of 374 sorted Confirmed amounts = 1310.66, so half are under $1,311; public-data/live/index.json | 1310.66 -->.
- 237 <!-- src: run: count of groups under $2,000 in public-data/live/index.json --> of the 374 groups are owed less than $2,000.
- But six groups are owed $50,000 or more, and together they hold 60 <!-- src: run: share of dollars held by the groups at $50,000 or more (bucket top in lib/ui/small-groups.ts) -->% of the dollars.
- The biggest single group is one hospital with $1,544,006.13 <!-- src: public-data/live/index.json | 1544006.13 -->, about 48 <!-- src: run: 1544006.13 / 3234207.61 = 47.7% -->% of the total, mostly one kind of property. Without it the total is $1,690,201.48 <!-- src: run: 3234207.61 - 1544006.13 --> for 373 groups.
- $654,912.05 <!-- src: run: sum of Confirmed cash on properties whose claimState is "pending" in public-data/live/orgs --> of the total (about 20%) is on properties where a claim has already been started, across 43 <!-- src: run: count of groups with a pending claim in public-data/live/orgs --> groups. It is still counted, because the State still holds it.

The map page adds up to about $295,000 less than the home page, because 40 <!-- src: run: count of groups with cash and no county in public-data/live/index.json --> groups have no county on file. They are on the home page and in search, but not on a county.

## How I built it

**The data.** Two public files, both free. From the State Controller, the "$500 and up" download. It has
3,898,892 <!-- src: docs/DATA-NOTES.md --> owner rows for 3,364,790 <!-- src: docs/DATA-NOTES.md --> separate properties.
From the IRS, the California tax-exempt list: 204,755 <!-- src: docs/ORGS-NOTES.md --> rows.

**I work to keep private people out.** Most rows in the State file are private people. I keep a row only if the owner name looks
like an organization. That left 283,627 <!-- src: docs/DATA-NOTES.md --> rows. Everything else is thrown away when the
file is loaded. A "care of" name inside an owner line is cut off. After matching, a second check looks for any group
whose name looks like a person's name. It held back 18 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1835--build-4-all--codex-c--day3-publish.md | 18 orgs -->
groups to protect people's privacy. Those groups' money is not in the number above, and neither are 24 properties of theirs.

**The matcher.** This is the part that is mine, and it is plain code, not AI. For each State row, the code:
1. cleans the name (capital letters, punctuation, short forms like ASSN, FNDN, PTA/PTSA/PTO),
2. makes a short list of possible partners so it never compares everything with everything. Checking every group-like row against every nonprofit would be about 58 billion <!-- src: public-data/live/pipeline.json | 58044766420 --> checks. With blocking it compared
   60,528,273 <!-- src: public-data/live/stats.json | 60528273 --> pairs,
3. scores how alike the names and the addresses are,
4. sets a tier. **Confirmed** needs the cleaned names to be equal, the city to be present and the same, and no conflict
   in street or ZIP. **Likely** needs a strong name score and the same city. Everything else is "can't tell" and is not counted.

Money is added up by code only, and when the code cannot tell, it says so. I wrote the rules down first and changed no rule before the test was scored.

**The site.** Next.js and React, with Tailwind. Each group, town and county is a small data file made ahead of time, so pages load fast on a slow phone.

**Same answer twice.** I ran the whole match from scratch two times. The two output files were identical, row for row
(251,091 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1830--build-4-all--codex--claude--day3-match.md --> rows). Each run took about six minutes
(359 <!-- src: public-data/live/pipeline.json | "seconds": 359 --> seconds) on my laptop. A separate check re-scored every Confirmed (608 <!-- src: docs/DATA-NOTES.md --> ) and Likely
(45 <!-- src: docs/DATA-NOTES.md --> ) row and found 0 mistakes in the rules being applied.
(The 608 and 45 are before the 18 groups were held back.)

**Tests.** 437 <!-- src: run: npx vitest run (Dec 10, 2026) --> automated tests pass, including tests that read the real data files and check that
the totals add up and that no private person's name or any email or phone number is in them.

## Challenges

- **My own test found a bug, and I fixed it.** I had two blind Claude reviewers label 300 name pairs, and I scored 200 of them once. 11 <!-- src: docs/DATA-NOTES.md | 11 times out of 13 --> of the 13 Confirmed pairs were right. The 2 that were wrong
  were both a university matched to a student honor-society chapter. The chapter's IRS record carried the campus name in a side field, and my
  rule counted that as proof. It should not: the IRS file itself says that field is not proof. I made a new rule that holds those pairs back
  as "can't tell", and I did not touch any other rule. The fix moved 3 <!-- src: docs/DATA-NOTES.md | 3 Confirmed became --> properties out of Confirmed. It also let 42 <!-- src: docs/DATA-NOTES.md | 42 properties --> properties of real universities in,
  because the chapters had been blocking them. The headline went from $3,029,681.92 <!-- src: docs/DATA-NOTES.md | 3,029,681.92 --> to $3,234,207.61 <!-- src: public-data/live/index.json | 3234207.61 -->. I could not score the frozen 200 again (that is the
  point of a frozen test), so the 84.6% below was measured before the fix.
- **Being strict makes the number small.** Before the fix, of 1,218 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1830--build-4-all--codex--claude--day3-match.md --> properties whose name matched exactly,
  only 569 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1830--build-4-all--codex--claude--day3-match.md --> passed. The rest were held back because the street disagreed, the ZIP disagreed,
  there was no address to check, or two groups could be the owner. I chose to publish the smaller true number.
  There are 647 <!-- src: public-data/live/index.json --> more properties (393 <!-- src: public-data/live/index.json --> groups) where I could not tell. I show only that count.

## Accomplishments that I'm proud of

- It runs on a whole state, not a demo of five groups, and it gives the same answer every time.
- Every match shows its proof in plain words, and the safety line is on every page:
  "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim."
- Each group page has a "this is not us" button, so a real group can tell me I got it wrong.

## What I learned

- A smaller number you can defend beats a bigger one you cannot.
- "Same name" does not mean "same group". The State's own help page says companies can have the same name <!-- src: docs/SOURCES.md | companies can have the same name -->.
- Test on data you did not tune on. I drew 300 pairs, evenly across name-score bands, before changing anything. The labels came from two separate, blind Claude reviewers, **not a person**. They agreed on 285 <!-- src: docs/DATA-NOTES.md | 285 of 300 --> of 300 pairs, and the 15 they disagreed on count as "can't tell". I scored 100 of the pairs to check my rules, and changed nothing. Then I scored the other 200 exactly once. Of the 13 Confirmed pairs in that sample, 11 were the same group and 2 were different (84.6% <!-- src: docs/DATA-NOTES.md | 84.6% -->, range 57.8%–95.7% <!-- src: docs/DATA-NOTES.md | 57.8%–95.7% -->). That is a small sample drawn evenly across score bands, so it is NOT a statewide rate and I do not quote it as one. Also, about two in three real matches were left as "can't tell", so Owed finds fewer groups than exist.

**Accuracy after the fix:** <ACCURACY — filled from bench/results.json v2>

## What's next

- Have a person check a bigger sample than 300 pairs, so the accuracy number has a tighter range.
- Check the 18 held-back groups by hand.
- A native-speaker check of the Spanish pages. They were written with AI help and checked only by code tests.
- Tell nonprofits, but only after a person re-scores the test.

## Connection to computer science

The project is a computing problem: link 204,755 <!-- src: docs/ORGS-NOTES.md --> nonprofits to 3,364,790 <!-- src: docs/DATA-NOTES.md --> unclaimed properties when the only link is a messy name. Checking every pair would be about 58 billion <!-- src: public-data/live/pipeline.json | 58044766420 --> comparisons (the 283,484 group-like State rows against 204,755 nonprofits). So I used blocking: make a short list of likely partners for each name and compare only those. That was 60,528,273 <!-- src: public-data/live/stats.json | 60528273 --> pairs, about six minutes on a laptop. Cleaning names, scoring how alike they are, and choosing when to trust a score are computational thinking. The code gives the same answer every time, and the "can't tell" tier means a group is never told something false. The How it decides page lets anyone watch the steps.

## Accessibility and inclusion

- **Cost.** Free. No login, no account, no ad. Claiming is free on the State's site too.
- **Language.** The home, group, claim and method pages come in Spanish (not the other pages). A native speaker has not checked them yet.
- **Ability.** Built with plain headings and keyboard use in mind. An automatic axe check found 0 serious or critical problems on the pages I tested. It is not a test with a real screen-reader user.
- **Device and internet.** Phone first. The claim and group pages are about 200 <!-- src: run: gzip size of HTML + JS + CSS from a local production build, Dec 10, 2026 (claim 201 KB, how 209 KB, method 205 KB, group page 207 KB; home 294 KB) --> KB over the network (home page 294 KB; fonts and images not counted), so it loads on a slow connection.

## Which prizes it fits

Grand Prize (a real problem, real dollars, a working result on a whole state) and Best Education & Social Impact (small nonprofits find money that is theirs, and the site teaches how name matching works). Not Best AI/ML: the matching is plain code on purpose.

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui and Base UI, Zod (checks every data file), DuckDB and
Parquet (matching on my laptop), Vitest, Playwright and axe-core (browser and accessibility tests), Vercel (hosting),
Upstash Redis (for the "not us" button), Public Sans and Source Serif 4 fonts. Full list with licenses: the credits section of the Method page.

**What I made myself:** the idea, the matching rules and tiers, the plan for the data and the test, what to show and what to hold back, and the words on the site. **AI tools:** Claude Code (Anthropic) and Codex (OpenAI)
wrote code from my plans, and Claude chat helped me plan. Two blind Claude reviewers labeled the 300 test pairs (not a person).
There is no AI in the matching itself and no paid AI call: the code decides. Scripts and tests check the results.

## Sources

- State Controller, Download Unclaimed Property Records: https://sco.ca.gov/upd_download_property_records.html (file dated December 2, 2026 <!-- src: public-data/live/index.json | 2026-12-02 -->)
- IRS, Exempt Organizations Business Master File Extract: https://www.irs.gov/charities-non-profits/exempt-organizations-business-master-file-extract-eo-bmf (dated November 10, 2026 <!-- src: public-data/live/index.json | 2026-11-10 -->)
- State Controller, ClaimIt (how to claim, FAQ, investigators): https://claimit.ca.gov/app/claim/how-to-search
- State Controller, Claim Filing Instructions: https://www.sco.ca.gov/upd_claim_property_filing_instruction.html
- State Controller, law and regulations (February 2026): https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf
- Patch, "CA Has $15B In Unclaimed Property": https://patch.com/california/across-ca/ca-has-15-billion-unclaimed-property-could-some-it-be-yours (the State's number, not mine)
- FingerLakes1, New York letters to nonprofits: https://www.fingerlakes1.com/2026/11/23/new-york-finds-10-8-million-in-unclaimed-funds-that-may-belong-to-nonprofits/

**Confirmed vs Likely, in one line:** Confirmed means the cleaned names are equal and the city and street or ZIP do not
disagree. Likely means a strong name match in the same city. Both can still be wrong, so the Claim page says to check the owner on the State's site first.

--- END OF DEVPOST TEXT ---
