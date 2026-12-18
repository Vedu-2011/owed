# DEVPOST — Owed (BUILD 4 ALL) — OLD TEXT, kept for history

**Written for BUILD 4 ALL (Dec 10, 2026). Numbers refreshed Dec 17, 2026 from the Dec 16 State file and the Dec 7 IRS list. The Global FinTech text is docs/gf/DEVPOST.md, not this file.** Wording about what was tested and when is still the Dec 10 wording unless it says Dec 17. Everything under the line "--- START OF DEVPOST TEXT ---" is the text to paste. The HTML comments
(`<!-- src: ... -->`) tell the planner where each number comes from. Strip them before pasting (the check script does it:
`npx vitest run tests/docs`). Format: `<!-- src: path -->` means the number just before it is in that file;
`<!-- src: path | token -->` means that exact token is in that file; `<!-- src: run: ... -->` means a command printed it.
Live data is ON for the preview (OWED_DATA=live); the practice-data version is what shows if that switch is off. Re-check every number on the day it is
pasted. The 300-pair test IS scored (docs/DATA-NOTES.md, Dec 10); the frozen result must stay exactly as written there. `npx vitest run tests/docs` checks every src comment against its file and the headline against public-data/live/index.json; keep it green.

--- START OF DEVPOST TEXT ---

**In short:** California is holding $1,314.20 <!-- src: public-data/live/orgs/770039617.json | 1314.2 --> for Somis Christian Community Church, a small church in Simi Valley. They probably don't know. That is typical: half of the groups are owed less than $1,450 <!-- src: run: median of the 487 Confirmed group amounts in public-data/live/index.json = 1450.00 -->. Owed read the State's list (3,397,770 <!-- src: public-data/live/stats.json | 3397770 --> properties) and checked it against every nonprofit the IRS lists in California. It found $3,977,248.02 <!-- src: public-data/live/index.json | 3977248.02 --> waiting for 487 <!-- src: public-data/live/index.json --> groups, counting only the surest matches.

**How big is the whole pile?** About $873 million <!-- src: public-data/live/stats.json | 873114715.36 --> of the State's list sits under organization-looking names, mostly companies. Owed has proven that $4.0 million <!-- src: public-data/live/stats.json | 3977248.02 --> of it (0.46 <!-- src: public-data/live/stats.json | 0.46 -->%) belongs to specific nonprofits.

## Inspiration

In November 2026 I read that California is holding more than $15 billion <!-- src: docs/SOURCES.md | $15 billion --> in unclaimed property, over 84 million separate
items <!-- src: docs/SOURCES.md | 84 million -->. That is the State's number. Most of it belongs to people.
But some of it belongs to groups: food banks, clinics, churches, and booster clubs. A treasurer changes, the old
bank account closes, a refund check goes nowhere, and the money ends up at the State. Nobody tells the group.

New York says it is sending letters to more than 4,000 nonprofits <!-- src: docs/SOURCES.md | 4,000 -->. I wanted to know: can one person with a
laptop do that check for every nonprofit in California, show the proof, and keep it honest?

So I built Owed.

## What it does

Owed checks the State's list against the IRS list of tax-exempt groups.
I first called it a PTA tool, but of the 487 groups with money, only 12 <!-- src: run: count of kind "pta" among groups with cash in public-data/live/index.json --> are PTAs. 

- **Search.** Type a group or a town and see what the State is holding. No result does not mean nothing is owed, and the page links to the State's own search.
- **Group page.** Each amount is listed with its State ID, plus a plain line that says why I think it is this group.
  Every match is "Confirmed" or "Likely". Anything weaker is not counted at all. I do not list it as "possible".
- **Three steps to claim.** Claiming is free on the State Controller's own site, ClaimIt. No deadline <!-- src: docs/SOURCES.md | no time limit -->. The page walks through
  the steps in plain words. It says what papers to get ready and that the State can take up to 180 days to decide <!-- src: docs/SOURCES.md | 180 days -->.
  Paid "finders" can charge at most 10% <!-- src: docs/SOURCES.md | 10% -->. You do not need one.
- **Tell this group.** Each group page has a notice to print and a message to copy, so someone who knows the group can tell them. Owed never contacts anyone.
- **Money near you.** Type a ZIP code or a town to see groups there and in the county.
- **Map.** A page for every county and town. 58 <!-- src: run: count of kind "county" in public-data/live/places/index.json --> counties and 232 <!-- src: run: count of kind "town" in public-data/live/places/index.json --> towns.
- **How it decides.** A page where you type any two names and watch the computer clean them up, compare them and decide.
- **Spanish.** The home, group, claim and method pages also come in Spanish.

The number on the home page is **$3,977,248.02** <!-- src: public-data/live/index.json --> that is waiting for
**487** <!-- src: public-data/live/index.json --> groups. That counts only Confirmed matches, with each State property
counted once, and it leaves out property that has already been paid out.

Behind that number: **782** <!-- src: public-data/live/index.json --> properties from **493** <!-- src: public-data/live/index.json --> groups are Confirmed.
(493 groups have a Confirmed match; 487 have cash above $0.)
**Likely** is a second, smaller pile: $228,480.99 <!-- src: public-data/live/index.json --> across
53 <!-- src: public-data/live/index.json --> properties and 44 <!-- src: public-data/live/index.json --> groups.
It is shown on the group's page with the word "likely" and is never added into the big number.

## Most of these groups are small

- Half of the groups are owed less than $1,450 <!-- src: run: 244th of 487 sorted Confirmed amounts = 1450.00; public-data/live/index.json | 1450 -->.
- 297 <!-- src: run: count of groups under $2,000 in public-data/live/index.json --> of the 487 groups are owed less than $2,000.
- But eight groups are owed $50,000 or more, and together they hold 55 <!-- src: run: share of dollars held by the groups at $50,000 or more (bucket top in lib/ui/small-groups.ts) -->% of the dollars.
- The biggest single group is one hospital with $1,551,911.13 <!-- src: public-data/live/index.json | 1551911.13 -->, about 39 <!-- src: run: 1551911.13 / 3977248.02 = 39.0% -->% of the total. Without it the total is $2,425,336.89 <!-- src: run: 3977248.02 - 1551911.13 --> for 486 groups.
- $753,010.61 <!-- src: run: sum of Confirmed cash on properties whose claimState is "pending" in public-data/live/orgs --> of the total (about 19%) is on properties where a claim has already been started, across 53 <!-- src: run: count of groups with a pending claim in public-data/live/orgs --> groups. It is still counted, because the State still holds it.


## How I built it

**The data.** Two public files. From the State Controller, the "$500 and up" download. It has
3,938,391 <!-- src: public-data/live/pipeline.json | 3938391 --> owner rows for 3,397,770 <!-- src: public-data/live/pipeline.json | 3397770 --> separate properties.
From the IRS, the tax-exempt list: 205,183 <!-- src: public-data/live/stats.json | 205183 --> organizations (dated Dec 7).

**I work to keep private people out.** Most rows in the State file are private people. I keep a row only if the owner name looks
like an organization. That left 287,207 <!-- src: public-data/live/pipeline.json | 287207 --> rows. Everything else is thrown away when the
file is loaded. A "care of" name inside an owner line is cut off. After matching, a second check looks for any group
whose name looks like a person's name. It held back 21 <!-- src: public-data/live/pipeline.json | "groups": 21 -->
groups to protect people's privacy. Those groups' money is not in the number above, and neither are 24 Confirmed properties of theirs.

**The matcher.** This is the part that is mine, and it is plain code, not AI. For each State row, the code:
1. cleans the name (capital letters, punctuation, short forms like ASSN, FNDN, PTA/PTSA/PTO),
2. makes a short list of possible partners so it never compares everything with everything. Checking every group-like row against every nonprofit would be about 59 billion <!-- src: public-data/live/pipeline.json | 58900447529 --> checks. With blocking it compared
   61,369,488 <!-- src: public-data/live/stats.json | 61369488 --> pairs,
3. scores how alike the names and the addresses are,
4. sets a tier. **Confirmed** needs the cleaned names to be equal, the city to be present and the same, and no conflict
   in street or ZIP. **Likely** needs a strong name score and the same city. Everything else is "can't tell" and is not counted.

Money is added up by code only, and when the code cannot tell, it says so. I wrote the rules down first and changed no rule before the test was scored.

**The site.** Next.js and React, with Tailwind. Each group, town and county is a small data file made ahead of time, so pages load fast on a slow phone.

**Same answer twice.** I ran the whole match from scratch two times and the two output files were identical, row for row.

**Tests.** 732 <!-- src: run: npx vitest run (Dec 17, 2026): 730 pass, 2 skipped on purpose --> automated tests (2 skipped on purpose) pass, including tests that read the real data files and check that
the totals add up and that no private person's name, email or phone number is in them.

## Challenges

- **My own test found a bug, and I fixed it.** Two blind Claude reviewers labeled 300 name pairs, and I scored 200 of them once. 11 <!-- src: docs/DATA-NOTES.md | 11 times out of 13 --> of the 13 Confirmed pairs were right. The 2 that were wrong
  were both a university matched to a student honor-society chapter. The chapter's IRS record carried the campus name in a side field, and my
  rule counted that as proof. It should not: the IRS file itself says that field is not proof. I made a new rule that holds those pairs back
  as "can't tell", and I did not touch any other rule. The fix moved 3 <!-- src: docs/DATA-NOTES.md | 3 Confirmed became --> properties out of Confirmed. It also let 42 <!-- src: docs/DATA-NOTES.md | 42 properties --> properties of real universities in,
  because the chapters had been blocking them. The headline went from $3,029,681.92 <!-- src: docs/DATA-NOTES.md | 3,029,681.92 --> to $3,234,207.61 <!-- src: docs/DATA-NOTES.md | 3,234,207.61 -->, and a later street fix (below) took it to $3,674,775.50 on the Dec 2 file <!-- src: docs/DATA-NOTES.md | 3,674,775.50 -->, and the Dec 16 file made it $3,977,248.02 <!-- src: public-data/live/index.json | 3977248.02 -->. The frozen 200 cannot be scored again, so the 84.6% below was measured before the fix.
- **Being strict makes the number small.** Before the fixes, of 1,218 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1830--build-4-all--codex--claude--day3-match.md --> properties whose name matched exactly,
  only 569 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1830--build-4-all--codex--claude--day3-match.md --> passed. The rest were held back because the street or ZIP disagreed,
  there was no address to check, or two groups could be the owner. I chose to publish the smaller true number.
  Today 577 <!-- src: public-data/live/index.json --> properties (341 <!-- src: public-data/live/index.json --> groups) are "can't tell". I show only that count.

## Accomplishments that I'm proud of

- It runs on a whole state and gives the same answer every time.
- Every match shows its proof in plain words, and the safety line is on every page:
  "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim."
- Each group page has a "this is not us" button.

## What I learned

- "Same name" does not mean "same group". The State's own help page says companies can have the same name <!-- src: docs/SOURCES.md | companies can have the same name -->.
- Test on data you did not tune on. I drew 300 pairs, evenly across name-score bands, before changing anything. Two separate, blind Claude reviewers labeled them, **not a person**. They agreed on 285 <!-- src: docs/DATA-NOTES.md | 285 of 300 --> of 300, and the 15 they split on count as "can't tell". I scored the other 200 exactly once: 11 of the 13 Confirmed pairs were right (84.6% <!-- src: docs/DATA-NOTES.md | 84.6% -->, range 57.8%–95.7% <!-- src: docs/DATA-NOTES.md | 57.8%–95.7% -->). That is a small sample, NOT a statewide rate. About two in three real matches were left as "can't tell", so Owed finds fewer groups than exist.

**Accuracy after the fix:** I drew 150 new random strong (Confirmed) matches the fixed rules had never been scored on, and two AI reviewers checked them blind (not a person). 147 <!-- src: bench/results.json | "right": 147 --> were right, 0 <!-- src: bench/results.json | "different": 0 --> were wrong, and 3 <!-- src: bench/results.json | "cantTell": 3 --> were unsure. The 3 were each a local teacher or parent group matched to its state parent group at the same address. I changed no rule because of them. Likely did worse (16 of 26 right), so it is never added into the big number.

**Street spelling:** I later made the street check read "Main St" and "MAIN STREET" as the same street. Two AI reviewers, each alone, checked 120 <!-- src: bench/results.json | "checked": 120 --> of the newly Confirmed pairs blind: 0 <!-- src: bench/results.json | "different": 0 --> were different. The fresh test stayed at 147 of 150 right.

## What's next

- Have a person check a bigger sample than my AI reviewers did, and the 21 held-back groups.
- A native-speaker check of the Spanish pages.
- Tell nonprofits myself, but only after a person re-scores the test.

## Connection to computer science

The project is a computing problem: link 205,183 <!-- src: public-data/live/stats.json | 205183 --> nonprofits to 3,397,770 <!-- src: public-data/live/stats.json | 3397770 --> unclaimed properties when the only link is a messy name. Blocking (a short list of likely partners per name, instead of 59 billion <!-- src: public-data/live/pipeline.json | 58900447529 --> checks) cut it to 61,369,488 <!-- src: public-data/live/stats.json | 61369488 --> pairs. Cleaning names, scoring how alike they are, and choosing when to trust a score are computational thinking. The How it decides page lets anyone watch the steps.

## Accessibility and inclusion

- **Cost.** Free. No login, no account, no ad. Claiming is free on the State's site too.
- **Language.** The home, group, claim and method pages come in Spanish (not the other pages). A native speaker has not checked them yet.
- **Ability.** Plain headings, made for keyboard use. An automatic axe check found 0 serious or critical problems on the pages I tested. It is not a test with a real screen-reader user.
- **Device and internet.** Phone first. The claim and group pages are about 200 <!-- src: run: gzip size of HTML + JS + CSS from a local production build, Dec 10, 2026 (claim 201 KB, how 209 KB, method 205 KB, group page 207 KB; home 294 KB) --> KB over the network (home page 294 KB; fonts and images not counted), so it loads on a slow connection.

## Which prizes it fits

Grand Prize (real dollars, a working result on a whole state) and Best Education & Social Impact (small nonprofits find money that is theirs, and the site teaches how name matching works).

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui and Base UI, Zod (checks every data file), DuckDB and
Parquet (matching on my laptop), Vitest, Playwright and axe-core (browser and accessibility tests), Vercel (hosting),
Upstash Redis (for the "not us" button), Public Sans and Source Serif 4 fonts. Full list with licenses: the credits section of the Method page.

**What I made myself:** the idea, the matching rules and tiers, the plan for the data and the test, what to show and what to hold back, and the words on the site. **AI tools:** Claude Code (Anthropic) and Codex (OpenAI)
wrote code from my plans, and Claude chat helped me plan. Two blind Claude reviewers labeled the 300 test pairs (not a person).
There is no AI in the matching itself and no paid AI call: the code decides. Scripts and tests check the results.

## Sources

- State Controller, Download Unclaimed Property Records: https://sco.ca.gov/upd_download_property_records.html (file dated December 16, 2026 <!-- src: public-data/live/index.json | 2026-12-16 -->)
- IRS, Exempt Organizations Business Master File Extract: https://www.irs.gov/charities-non-profits/exempt-organizations-business-master-file-extract-eo-bmf (dated December 7, 2026 <!-- src: public-data/live/index.json | 2026-12-07 -->)
- State Controller, ClaimIt (how to claim, FAQ, investigators): https://claimit.ca.gov/app/claim/how-to-search
- Patch, "CA Has $15B In Unclaimed Property": https://patch.com/california/across-ca/ca-has-15-billion-unclaimed-property-could-some-it-be-yours (the State's number, not mine)
- FingerLakes1, New York letters to nonprofits: https://www.fingerlakes1.com/2026/11/23/new-york-finds-10-8-million-in-unclaimed-funds-that-may-belong-to-nonprofits/

Both tiers can still be wrong, so the Claim page says to check the owner on the State's site first.

--- END OF DEVPOST TEXT ---
