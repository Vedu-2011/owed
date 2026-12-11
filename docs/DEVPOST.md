# DEVPOST — Owed (BUILD 4 ALL) — DRAFT for the planner and Vedhanth

Written Dec 10, 2026. Everything under the line "--- START OF DEVPOST TEXT ---" is the text to paste. The HTML comments
(`<!-- src: ... -->`) tell the planner where each number comes from. Strip them before pasting (the check script does it:
`npx vitest run tests/docs`). Format: `<!-- src: path -->` means the number just before it is in that file;
`<!-- src: path | token -->` means that exact token is in that file; `<!-- src: run: ... -->` means a command printed it.
Live data is ON for the preview (OWED_DATA=live); the practice-data version is what shows if that switch is off. Re-check every number on the day it is
pasted. The 300-pair test IS scored now (docs/DATA-NOTES.md, Dec 10); the frozen result must stay exactly as written there.

--- START OF DEVPOST TEXT ---

**In short:** Owed checks California's unclaimed-property list against the IRS list of tax-exempt groups and shows a charity, PTA or booster club what the State may be holding for it. It found $3,029,681.92 for 363 groups, counting only the surest matches. Claiming is free.

## Inspiration

In November 2026 I read that California is holding more than $15 billion <!-- src: docs/SOURCES.md | $15 billion --> in unclaimed property, over 84 million separate
items <!-- src: docs/SOURCES.md | 84 million -->. That is the State's own number, not mine. Most of it belongs to people.
But some of it belongs to groups: food banks, church kitchens, PTAs, booster clubs. A PTA treasurer changes, the old
bank account closes, a refund check goes nowhere, and the money ends up at the State. Nobody tells the group.

News reporters checked a few kinds of charity by hand and found money waiting for them. New York says it is sending
letters to more than 4,000 nonprofits <!-- src: docs/SOURCES.md | 4,000 -->. I wanted to know: can one person with a
laptop do that check for every charity in California, show the proof, and keep it honest?

Small groups run on small amounts, and a few hundred dollars can pay for a season of a club or a month of a pantry. So I built Owed.

## What it does

Owed looks for money the State is holding for charities, PTAs and booster clubs. It checks the State's list against the
IRS list of tax-exempt groups.

- **Search.** You type the name of a group or a town. You see what the State is holding for it.
- **Group page.** Each amount is listed with its State ID, plus a plain line that says why I think it is this group.
  Every match is "Confirmed" or "Likely". Anything weaker is not counted at all. I do not list it as "possible".
- **Three steps to claim.** Claiming is free on the State Controller's own site, ClaimIt. No deadline <!-- src: docs/SOURCES.md | no time limit -->. The page walks through
  the steps in plain words. It says what papers to get ready, and it says the State can take up to 180 days to decide <!-- src: docs/SOURCES.md | 180 days -->.
  Paid "finders" can charge at most 10% <!-- src: docs/SOURCES.md | 10% -->. You do not need one.
- **Map.** A page for every county and every town, with the dollars found there. 58 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1835--build-4-all--codex-c--day3-publish.md | 58 counties --> counties and 196 towns <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1835--build-4-all--codex-c--day3-publish.md | 196 -->.
- **How it decides.** A page where you type any two names and watch the computer clean them up, compare them and decide.
  I made it so a ten-year-old could follow it.
- **Method.** A page that lists the data, the dates, the limits, and every tool I used.
- **Spanish.** The home, group, claim and method pages also come in Spanish.

The number on the home page is **$3,029,681.92** <!-- src: public-data/live/index.json --> that is waiting for
**363** <!-- src: public-data/live/index.json --> groups. That counts only Confirmed matches, with each State property
counted once, and it leaves out property that has already been paid out. The State's file is dated December 2, 2026 <!-- src: public-data/live/index.json | 2026-12-02 -->,
the IRS list is dated November 10, 2026 <!-- src: public-data/live/index.json | 2026-11-10 -->. The site shows both dates.

Behind that number: **547** <!-- src: public-data/live/index.json --> properties from **369** <!-- src: public-data/live/index.json --> groups are Confirmed.
(369 groups have a Confirmed match, but 363 of them have more than $0 in cash, so the home page says 363.)
**Likely** is a second, smaller pile: $175,595.22 <!-- src: public-data/live/index.json --> across
42 <!-- src: public-data/live/index.json --> properties and 35 <!-- src: public-data/live/index.json --> groups.
It is shown on the group's page with the word "likely" and is never added into the big number.

One group holds about half of the big number: $1,544,006.13 <!-- src: public-data/live/index.json | 1544006.13 --> is one hospital, mostly a single commission payable.
Without it the total is about $1,485,676 <!-- src: run: 3029681.92 - 1544006.13 --> for 362 groups. The middle group is owed about $1,293 <!-- src: run: median of totalConfirmed over the 363 groups with cash -->,
so most groups should expect hundreds or low thousands, not millions. The map page adds up to about $165,000 less than the home page
because 38 groups have no county on file, so they are on the home page and in search but not on a county.

## How I built it

**The data.** Two public files, both free. From the State Controller, the "$500 and up" download. It has
3,898,892 <!-- src: docs/DATA-NOTES.md --> owner rows for 3,364,790 <!-- src: docs/DATA-NOTES.md --> separate properties.
From the IRS, the California tax-exempt list: 204,755 <!-- src: docs/ORGS-NOTES.md --> rows.
Both are described in the Method page and in my sources file.

**People are never shown.** Most rows in the State file are private people. I keep a row only if the owner name looks
like an organization. That left 283,627 <!-- src: docs/DATA-NOTES.md --> rows. Everything else is thrown away when the
file is loaded. A "care of" name inside an owner line is cut off. After matching, a second check looks for any group
whose name looks like a person's name. It held back 18 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1835--build-4-all--codex-c--day3-publish.md | 18 orgs -->
groups to protect people's privacy. Those groups' money is not in the number above.

**The matcher.** This is the part that is mine, and it is plain code, not AI. For each State row, the code:
1. cleans the name (capital letters, punctuation, short forms like ASSN, FNDN, PTA/PTSA/PTO),
2. makes a short list of possible partners so it never compares everything with everything. It compared
   60,528,273 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1830--build-4-all--codex--claude--day3-match.md --> pairs instead of billions,
3. scores how alike the names and the addresses are,
4. sets a tier. **Confirmed** needs the cleaned names to be equal, the city to be present and the same, and no conflict
   in street or ZIP. **Likely** needs a strong name score and the same city. Everything else is "can't tell" and is not counted.

The rule I held to: money is added up by code only, and when the code cannot tell, it says it cannot tell.
I wrote the rules down first and did not tune them on my own test answers.

**The site.** Next.js and React, with Tailwind for the look. Each group, town and county is a small data file made ahead of time,
so pages load fast on a slow phone. Each group has its own page. A code check reads every data file before it is allowed onto the site.

**Same answer twice.** I ran the whole match from scratch two times. The two output files were identical, row for row
(251,091 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1830--build-4-all--codex--claude--day3-match.md --> rows). Each run took about five minutes
(313 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1830--build-4-all--codex--claude--day3-match.md | 313 s --> seconds) on my laptop. A separate check re-scored every Confirmed (569 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1830--build-4-all--codex--claude--day3-match.md --> ) and Likely
(44 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1830--build-4-all--codex--claude--day3-match.md --> ) row and found 0 mistakes in the rules being applied.
The money adds up to the cent against an independent query. (The 569 and 44 are before the 18 groups were held back.)

**Tests.** 347 <!-- src: run: npx vitest run (Dec 10, 2026) --> automated tests pass, including tests that read the real data files and check that
the totals add up and that no private person's name or any email or phone number is in them.

## Challenges

- **The first file had no clear list of columns.** The State page does not describe them. My data notes list how each field was mapped
  from the file's header and every guess. A field the file does not have stays empty. I did not invent one.
- **Names are messy.** The same group shows up as "Assn", "Association", with a "care of" person, or with a typo.
  Rules that were too loose matched the wrong groups, so I made them strict.
- **Being strict makes the number small.** Of 1,218 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1830--build-4-all--codex--claude--day3-match.md --> properties whose name matched exactly,
  only 569 <!-- src: ~/Hackathons/_coord/handoffs/2026-12-10-1830--build-4-all--codex--claude--day3-match.md --> passed (547 after the privacy check). The rest were held back because the street disagreed, the ZIP disagreed,
  there was no address to check, or two groups could be the owner. I chose to publish the smaller true number.
  There are 700 <!-- src: public-data/live/index.json --> more properties (402 <!-- src: public-data/live/index.json --> groups) where I could not tell. I show only that count.
- **Keeping people out.** Several owner names have a person's name in them ("in trust for", "agent", a family name in the group's name).
  I cut those words and withheld what still looked like a person. This lowered the total on purpose.
- **One group is big.** One group has $1,544,006.13 <!-- src: public-data/live/index.json | 1544006.13 --> of the total, a little over half.
  The other groups are much smaller: the middle group has about $1,293 <!-- src: public-data/live/index.json | 1293 -->
  (counted from the index file). I will say this next to the headline so nobody thinks every group is owed millions. The State's own number for that group is what I show.

## Accomplishments that I'm proud of

- It runs on a whole state, not a demo of five groups, and it gives the same answer every time.
- Every number on the site comes from code that adds up the State's cash, with the file's date next to it.
- Every match shows its proof in plain words, and the safety line is on every page:
  "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim."
- It is free, has no login, works on a phone, and the home, group, claim and method pages come in Spanish.
- I wrote down what could go wrong: the group page has a "this is not us" button so a real group can tell me I got it wrong.

## What I learned

- Matching names is a real computer science problem. Comparing every pair is far too slow, so you first make a short
  list of likely partners, then score only those. That idea is the heart of the "How it decides" page.
- A smaller number you can defend beats a bigger number you cannot.
- "Same name" does not mean "same group". The State's own help page notes that companies can have the same name <!-- src: docs/SOURCES.md | companies can have the same name -->.
- The best test is the one you do not tune on. I drew 300 pairs at random before changing anything. The labels came from two separate, blind Claude reviewers, **not a person**. They agreed on 285 <!-- src: docs/DATA-NOTES.md | 285 of 300 --> of 300 pairs, and the 15 they disagreed on count as "can't tell". I scored 100 of the pairs to check my rules, and changed nothing. Then I scored the other 200 exactly once. Of the 13 Confirmed pairs in that sample, 11 <!-- src: docs/DATA-NOTES.md | 11 times out of 13 --> were the same group and 2 were different (84.6% <!-- src: docs/DATA-NOTES.md | 84.6% -->, range 57.8%–95.7% <!-- src: docs/DATA-NOTES.md | 57.8%–95.7% -->). That is a small sample drawn evenly across score bands, so it is NOT a statewide rate and I do not quote it as one. It also shows the other side: about two in three real matches were left as "can't tell", so Owed finds fewer groups than exist.

## What's next

- Have a person check a bigger sample than 300 pairs, so the accuracy number has a tighter range.
- Look at the 18 held-back groups by hand.
- Add the other State price bands (under $500), and the Thursday file refresh, to see which matched properties get claimed.
- Real native-speaker check of the Spanish pages. Right now the Spanish was written with AI help and checked only by code tests.
- Tell charities. I will not contact anyone until the test is scored and the numbers hold up.

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui and Base UI, Zod (checks every data file), DuckDB and
Parquet (matching on my laptop), Vitest, Playwright and axe-core (browser and accessibility tests), Vercel (hosting),
Upstash Redis (for the "not us" button), Public Sans and Source Serif 4 fonts. Full list with licenses: the credits section of the Method page.

**What I made myself:** the idea, the matching rules and tiers, the plan for the data and the test, every decision about
what to show and what to hold back, and the words on the site. **AI tools:** Claude Code (Anthropic) and Codex (OpenAI)
wrote code from my plans, and Claude chat helped me plan. There is no AI in the matching itself and no paid AI call:
the code decides. Scripts and tests check the results.

## Sources

- State Controller, Download Unclaimed Property Records: https://sco.ca.gov/upd_download_property_records.html (file dated December 2, 2026 <!-- src: public-data/live/index.json | 2026-12-02 -->)
- IRS, Exempt Organizations Business Master File Extract: https://www.irs.gov/charities-non-profits/exempt-organizations-business-master-file-extract-eo-bmf (dated November 10, 2026 <!-- src: public-data/live/index.json | 2026-11-10 -->)
- State Controller, ClaimIt (how to claim, FAQ, investigators): https://claimit.ca.gov/app/claim/how-to-search
- State Controller, Claim Filing Instructions: https://www.sco.ca.gov/upd_claim_property_filing_instruction.html
- State Controller, law and regulations (February 2026): https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf
- Patch, "CA Has $15B In Unclaimed Property": https://patch.com/california/across-ca/ca-has-15-billion-unclaimed-property-could-some-it-be-yours (the State's number, not mine)
- FingerLakes1, New York letters to nonprofits: https://www.fingerlakes1.com/2026/11/23/new-york-finds-10-8-million-in-unclaimed-funds-that-may-belong-to-nonprofits/

**Confirmed vs Likely, in one line:** Confirmed means the cleaned names are equal and the city and street or ZIP do not
disagree. Likely means a strong name match in the same city. Both can still be wrong, which is why the Claim page says
to check the owner on the State's site first.

--- END OF DEVPOST TEXT ---
