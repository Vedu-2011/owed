# DEVPOST-PASTE — Owed (BUILD 4 ALL) — OLD TEXT, kept for history

**Written for BUILD 4 ALL; numbers refreshed Dec 17, 2026 from the Dec 16 data. The Global FinTech paste is docs/gf/DEVPOST-PASTE.md.** Made from docs/DEVPOST.md. Change numbers there first (`npx vitest run tests/docs`). <ANGLE BRACKETS> are filled in at submit.

## Field: Project name
Owed

## Field: Tagline (60 characters or less)
Find the money California is holding for your nonprofit

## Field: About the project (paste everything between the two lines)
-----
**In short:** California is holding $1,314.20 for Somis Christian Community Church, a small church in Simi Valley. They probably don't know. That is typical: half of the groups are owed less than $1,450. Owed read the State's list (3,397,770 properties) and checked it against every nonprofit the IRS lists in California. It found $3,977,248.02 waiting for 487 groups, counting only the surest matches.

**How big is the whole pile?** About $873 million of the State's list sits under organization-looking names, mostly companies. Owed has proven that $4.0 million of it (0.46%) belongs to specific nonprofits.

## Inspiration

In November 2026 I read that California is holding more than $15 billion in unclaimed property, over 84 million separate
items. That is the State's number. Most of it belongs to people.
But some of it belongs to groups: food banks, clinics, churches, and booster clubs. A treasurer changes, the old
bank account closes, a refund check goes nowhere, and the money ends up at the State. Nobody tells the group.

New York says it is sending letters to more than 4,000 nonprofits. I wanted to know: can one person with a
laptop do that check for every nonprofit in California, show the proof, and keep it honest?

So I built Owed.

## What it does

Owed checks the State's list against the IRS list of tax-exempt groups.
I first called it a PTA tool, but of the 487 groups with money, only 12 are PTAs. 

- **Search.** Type a group or a town and see what the State is holding. No result does not mean nothing is owed, and the page links to the State's own search.
- **Group page.** Each amount is listed with its State ID, plus a plain line that says why I think it is this group.
  Every match is "Confirmed" or "Likely". Anything weaker is not counted at all. I do not list it as "possible".
- **Three steps to claim.** Claiming is free on the State Controller's own site, ClaimIt. No deadline. The page walks through
  the steps in plain words. It says what papers to get ready and that the State can take up to 180 days to decide.
  Paid "finders" can charge at most 10%. You do not need one.
- **Tell this group.** Each group page has a notice to print and a message to copy, so someone who knows the group can tell them. Owed never contacts anyone.
- **Money near you.** Type a ZIP code or a town to see groups there and in the county.
- **Map.** A page for every county and town. 58 counties and 232 towns.
- **How it decides.** A page where you type any two names and watch the computer clean them up, compare them and decide.
- **Spanish.** The home, group, claim and method pages also come in Spanish.

The number on the home page is **$3,977,248.02** that is waiting for
**487** groups. That counts only Confirmed matches, with each State property
counted once, and it leaves out property that has already been paid out.

Behind that number: **782** properties from **493** groups are Confirmed.
(493 groups have a Confirmed match; 487 have cash above $0.)
**Likely** is a second, smaller pile: $228,480.99 across
53 properties and 44 groups.
It is shown on the group's page with the word "likely" and is never added into the big number.

## Most of these groups are small

- Half of the groups are owed less than $1,450.
- 297 of the 487 groups are owed less than $2,000.
- But eight groups are owed $50,000 or more, and together they hold 55% of the dollars.
- The biggest single group is one hospital with $1,551,911.13, about 39% of the total. Without it the total is $2,425,336.89 for 486 groups.
- $753,010.61 of the total (about 19%) is on properties where a claim has already been started, across 53 groups. It is still counted, because the State still holds it.


## How I built it

**The data.** Two public files. From the State Controller, the "$500 and up" download. It has
3,938,391 owner rows for 3,397,770 separate properties.
From the IRS, the tax-exempt list: 205,183 organizations (dated Dec 7).

**I work to keep private people out.** Most rows in the State file are private people. I keep a row only if the owner name looks
like an organization. That left 287,207 rows. Everything else is thrown away when the
file is loaded. A "care of" name inside an owner line is cut off. After matching, a second check looks for any group
whose name looks like a person's name. It held back 21
groups to protect people's privacy. Those groups' money is not in the number above, and neither are 24 Confirmed properties of theirs.

**The matcher.** This is the part that is mine, and it is plain code, not AI. For each State row, the code:
1. cleans the name (capital letters, punctuation, short forms like ASSN, FNDN, PTA/PTSA/PTO),
2. makes a short list of possible partners so it never compares everything with everything. Checking every group-like row against every nonprofit would be about 59 billion checks. With blocking it compared
   61,369,488 pairs,
3. scores how alike the names and the addresses are,
4. sets a tier. **Confirmed** needs the cleaned names to be equal, the city to be present and the same, and no conflict
   in street or ZIP. **Likely** needs a strong name score and the same city. Everything else is "can't tell" and is not counted.

Money is added up by code only, and when the code cannot tell, it says so. I wrote the rules down first and changed no rule before the test was scored.

**The site.** Next.js and React, with Tailwind. Each group, town and county is a small data file made ahead of time, so pages load fast on a slow phone.

**Same answer twice.** I ran the whole match from scratch two times and the two output files were identical, row for row.

**Tests.** 732 automated tests (2 skipped on purpose) pass, including tests that read the real data files and check that
the totals add up and that no private person's name, email or phone number is in them.

## Challenges

- **My own test found a bug, and I fixed it.** Two blind Claude reviewers labeled 300 name pairs, and I scored 200 of them once. 11 of the 13 Confirmed pairs were right. The 2 that were wrong
  were both a university matched to a student honor-society chapter. The chapter's IRS record carried the campus name in a side field, and my
  rule counted that as proof. It should not: the IRS file itself says that field is not proof. I made a new rule that holds those pairs back
  as "can't tell", and I did not touch any other rule. The fix moved 3 properties out of Confirmed. It also let 42 properties of real universities in,
  because the chapters had been blocking them. The headline went from $3,029,681.92 to $3,234,207.61, and a later street fix (below) took it to $3,674,775.50 on the Dec 2 file, and the Dec 16 file made it $3,977,248.02. The frozen 200 cannot be scored again, so the 84.6% below was measured before the fix.
- **Being strict makes the number small.** Before the fixes, of 1,218 properties whose name matched exactly,
  only 569 passed. The rest were held back because the street or ZIP disagreed,
  there was no address to check, or two groups could be the owner. I chose to publish the smaller true number.
  Today 577 properties (341 groups) are "can't tell". I show only that count.

## Accomplishments that I'm proud of

- It runs on a whole state and gives the same answer every time.
- Every match shows its proof in plain words, and the safety line is on every page:
  "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim."
- Each group page has a "this is not us" button.

## What I learned

- "Same name" does not mean "same group". The State's own help page says companies can have the same name.
- Test on data you did not tune on. I drew 300 pairs, evenly across name-score bands, before changing anything. Two separate, blind Claude reviewers labeled them, **not a person**. They agreed on 285 of 300, and the 15 they split on count as "can't tell". I scored the other 200 exactly once: 11 of the 13 Confirmed pairs were right (84.6%, range 57.8%–95.7%). That is a small sample, NOT a statewide rate. About two in three real matches were left as "can't tell", so Owed finds fewer groups than exist.

**Accuracy after the fix:** I drew 150 new random strong (Confirmed) matches the fixed rules had never been scored on, and two AI reviewers checked them blind (not a person). 147 were right, 0 were wrong, and 3 were unsure. The 3 were each a local teacher or parent group matched to its state parent group at the same address. I changed no rule because of them. Likely did worse (16 of 26 right), so it is never added into the big number.

**Street spelling:** I later made the street check read "Main St" and "MAIN STREET" as the same street. Two AI reviewers, each alone, checked 120 of the newly Confirmed pairs blind: 0 were different. The fresh test stayed at 147 of 150 right.

## What's next

- Have a person check a bigger sample than my AI reviewers did, and the 21 held-back groups.
- A native-speaker check of the Spanish pages.
- Tell nonprofits myself, but only after a person re-scores the test.

## Connection to computer science

The project is a computing problem: link 205,183 nonprofits to 3,397,770 unclaimed properties when the only link is a messy name. Blocking (a short list of likely partners per name, instead of 59 billion checks) cut it to 61,369,488 pairs. Cleaning names, scoring how alike they are, and choosing when to trust a score are computational thinking. The How it decides page lets anyone watch the steps.

## Accessibility and inclusion

- **Cost.** Free. No login, no account, no ad. Claiming is free on the State's site too.
- **Language.** The home, group, claim and method pages come in Spanish (not the other pages). A native speaker has not checked them yet.
- **Ability.** Plain headings, made for keyboard use. An automatic axe check found 0 serious or critical problems on the pages I tested. It is not a test with a real screen-reader user.
- **Device and internet.** Phone first. The claim and group pages are about 200 KB over the network (home page 294 KB; fonts and images not counted), so it loads on a slow connection.

## Sources

- State Controller, Download Unclaimed Property Records: https://sco.ca.gov/upd_download_property_records.html (file dated December 16, 2026)
- IRS, Exempt Organizations Business Master File Extract: https://www.irs.gov/charities-non-profits/exempt-organizations-business-master-file-extract-eo-bmf (dated December 7, 2026)
- State Controller, ClaimIt (how to claim, FAQ, investigators): https://claimit.ca.gov/app/claim/how-to-search
- Patch, "CA Has $15B In Unclaimed Property": https://patch.com/california/across-ca/ca-has-15-billion-unclaimed-property-could-some-it-be-yours (the State's number, not mine)
- FingerLakes1, New York letters to nonprofits: https://www.fingerlakes1.com/2026/11/23/new-york-finds-10-8-million-in-unclaimed-funds-that-may-belong-to-nonprofits/

Both tiers can still be wrong, so the Claim page says to check the owner on the State's site first.
-----

## Field: Built with (tags, comma separated)
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis

### Credit paragraph (add to the end of "About the project")
Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui and Base UI, Zod (checks every data file), DuckDB and
Parquet (matching on my laptop), Vitest, Playwright and axe-core (browser and accessibility tests), Vercel (hosting),
Upstash Redis (for the "not us" button), Public Sans and Source Serif 4 fonts. Full list with licenses: the credits section of the Method page.

**What I made myself:** the idea, the matching rules and tiers, the plan for the data and the test, what to show and what to hold back, and the words on the site. **AI tools:** Claude Code (Anthropic) and Codex (OpenAI)
wrote code from my plans, and Claude chat helped me plan. Two blind Claude reviewers labeled the 300 test pairs (not a person).
There is no AI in the matching itself and no paid AI call: the code decides. Scripts and tests check the results.

## Field: Try-it links
- Live site: <LIVE URL>
- Code repo: <REPO URL or none>
- Demo video (unlisted YouTube, 3:00 or less): <VIDEO URL>

## Field: Prize picks
- Grand Prize and Best Education & Social Impact. Not Best AI/ML (the matching is plain code on purpose).

## Field: Image gallery
Files and captions: docs/GALLERY.md. Put 01-home-desktop.png first.
