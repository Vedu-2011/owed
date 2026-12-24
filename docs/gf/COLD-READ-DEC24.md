# Cold read, Dec 24, 2026 (write-up at 716277e, live site, 13 cards, YouTube video)

Three AI reviewers read it cold, each alone. They are not real judges. The write-up was not changed. Do not merge this file: the repo root and docs/gf already look cluttered to a judge.

## Scores (out of 10, 40 in total)
| Reviewer | Creativity | Execution | Practical Impact | Presentation | Total |
|---|---|---|---|---|---|
| Technical judge | 7 | 8 | 7 | 6 | 28 |
| Unclaimed-property expert | 7 | 8 | 7 | 6 | 28 |
| 60 seconds on a phone | 7 | 8 | 7 | 6 | 28 |

The technical reviewer was not fully cold: one search showed it single lines from older mock-judge files.

## Ranked list, biggest gain first

### 1. A match my own check called wrong is still shown as Confirmed (20 to 30 min, app + deploy)
Live: https://owed-ashen.vercel.app/org/562533621 says "Confirmed match" and "Your claim kit is ready". The State owner is a high school, the group shown is its booster club ($1,000). `analysis/accuracy-300/REPORT.md` calls the pair "different" (A282). The unsure pair (A156, /org/943357670, $2,219.95) is shown the same way. Both are in the extension data too.
- Smallest fix: on those two pages, hide the claim kit and say "My newest check could not confirm this match. Ask the State before you claim." Same in the extension.
- Do not drop the $1,000 from the total now: it would become $3,976,248.02 for 486 groups, and every card, page and the video would need a redo.
- Do not write that the page is flagged until the fix is live.

### 2. The best demo is not a step in "Try it" (3 min, words)
Old:
> *Type "Somis", get the claim kit.*
> 1. **Check a finder's offer** (made-up): [same link]
> 2. **Print a claim packet:** [same link]
> 3. **Where money gets lost:** https://owed-ashen.vercel.app/insights
> 4. **Chrome extension:** https://owed-ashen.vercel.app/extension shows a group's money on ProPublica

New:
> *Type "Somis".*
> 1. **Find a group:** type Somis at https://owed-ashen.vercel.app
> 2. **Check a finder's offer** (made-up): [same link]
> 3. **Print a claim packet:** [same link]
> 4. **Chrome extension** (computer only): https://owed-ashen.vercel.app/extension

The insights link moves to its picture. Old: `*Lost money by kind, with counts.*` New: `*[Where money gets lost](https://owed-ashen.vercel.app/insights)*`

### 3. The accuracy row hides the newest check at the end (5 min, words)
Old:
> **100 of 100 right, 0 wrong** (two AI reviewers, not a person); 95% range 96.3% to 100%. After a bug fix, three checks: 0 wrong in 287 decided pairs (98.7% to 100%), 3 unsure. A newer 300-pair check (152 rechecked): 298 right, 1 wrong, 1 unsure

New:
> **298 of 300 right, 1 wrong** (two AI reviewers, not a person), 1 unsure, in my newest check (152 rechecked). After a bug fix, three earlier checks: 0 wrong in 287 decided pairs (98.7% to 100%), 3 unsure; one was 100 of 100, 95% range 96.3% to 100%

The old row also reads as if the 100 were separate from the 287. They are inside it (147 + 100 + 40, VALIDATION.md).

### 4. "Finder" is never explained (2 min, words)
Old:
> A finder's offer to recover this money for a cut is a financial contract, so Owed checks it against California's 10% cap and flags up-front fees.

New:
> A finder offers to get this money back for a cut. That is a financial contract, so Owed checks it against California's 10% cap and flags up-front fees.

### 5. "California only" clashes with the Oklahoma row (1 min, words)
Old: `California only. No native speaker has read the Spanish.`
New: `The total is California only. No native speaker has read the Spanish.`

### 6. The other project is compared unfairly (2 min, words)
Its file starts at 100 dollars, mine at 500 (docs/SOURCES.md, look-alike line).
Old: `reports $14.2 million with a looser rule: name plus ZIP or city.`
New: `reports $14.2 million from smaller payments too, with a looser rule: name plus ZIP or city.`

### 7. "Owed adds 112" does not say how (1 min, words)
Old: `Owed adds 112. Name search`
New: `Owed adds 112, often by ignoring "Inc". Name search`
My own rough recount on the public CSV: 379 of 487 names match as typed, 446 once endings like Inc and Corp, and The, are ignored. That recount is only here, so no count is in the new sentence.

### 8. Card 11 says something false, cards 5 and 10 use the wrong word (15 min, redraw 3 cards)
- Card 11 picture. Old: "The State only lists payments of about $500 and up". New: "I used only the State's $500-and-up file". The State also posts smaller files (docs/SOURCES.md line 7).
- Card 5 picture and caption. Old: "held by" and "who holds it". New: "reported by" and "who reported it". The State holds the money. The live extension already says "sent to the State by".
- Card 10 headline. Old: "One payment and a few companies hold most of it." New: "One payment and a few companies account for most of it."

### 9. "Holds" makes it sound as if the group has the money (3 min for the write-up, plus one test edit)
Old: `One group holds $1,551,911 (39%)` New: `One group is owed $1,551,911 (39%)`
Old: `one hospital holds 70% of it` New: `one hospital is owed 70% of it`
`tests/docs/gf-devpost.test.ts` checks both old phrases, so change them there too. The home page and cards 1 and 13 say "holds" as well (15 min more).

### 10. The video and card 3 show different test counts (2 min)
The video shows "1,179 automated tests" at about 1:52 (Dec 19 count). Card 3 and /method say 1,918. Not worth a new upload. Add to the YouTube description: "The test count in the video is from Dec 19. It is 1,918 now."
The video also says all 100 checked matches were right and does not mention the newer 300 (1 wrong), and calls Somis "a small church", which no file proves. Fix both only if the video is ever redone.

### 11. The checker accepts an impossible amount (30 min, app)
/check?amount=999999&fee=5&org=770039617 says "Nothing I checked breaks the rules" and "keep $999,999.00", though the State lists $1,314.20 for that group. Add a line when the offer is far above the group's own total.

### 12. The letter reader can take an up-front fee as the money owed (30 min, app)
A letter with a 25% fee, "Pay $200 up front" and no other amount reads $200 as the money found. The verdict is still "Stop", so the harm is small, but the dollar math is wrong.

### 13. The GitHub page looks unfinished (5 min)
Description and website are empty. Suggested description: "Finds unclaimed money California holds for nonprofits, and checks finders' offers against the 10% cap." Website: https://owed-ashen.vercel.app. Judges also see PLANNER-START.md, HANDOFF.md, gitignore-extra and test-results/ in the root.

### 14. Decision: name the claim papers? (30 to 45 min, app)
The packet says to look up the papers on claimit.ca.gov. The list was taken out on Dec 23 because the State's 2018 guide looked gone. It opens again: https://sco.ca.gov/Files-UPD/02gClaimFilingBusinessInstructions.pdf (it asks for a notary at $1,000 or more; another State page says $10,000). If it goes back in, link it, say it is from 2018, and say the two pages differ.

## Word count
Changes 2 to 7 together: 898 words. With 9: 900. The limit is 900 and the write-up is at 900 now. To make room, three small cuts:
- Old: `*Money found, claim kit ready.*` New: `*Money found.*`
- Old: `**New for this event:** "Built for this competition" list (git, after Dec 17, 5:30 PM PT; docs/gf/DISCLOSURE.md).` New: `**New:** the list above (git, after Dec 17, 5:30 PM PT).`
- The Try it caption and the extension's "shows a group's money on ProPublica" (in 2 above).

I tried 2 to 7, then 2 to 7 plus 9, in a scratch copy: tests/docs passed 105 of 105 both times. Ready patches: `_coord/reviews/owed-cold-dec24/A-words.patch` (2 to 7), then `B-is-owed.patch` (9). After applying, run `node docs/gf/fill.ts`. DEVPOST.md is made from the two templates, so an edit typed straight into DEVPOST.md fails the test.

## Leave alone
Tagline. Card 1's number. The Somis opener. The 39% one-group line. The 17% floor and card 12's title. Card 4 and the red "Stop" page with the law quoted. The home screen. "Two AI reviewers, not a person". The limits section. Before and new work. The AI disclosure. "Nothing here is an endorsement".

## What I checked
- Judge path, live, 375 and 1440: every step passed. 11 pages, all 200, no console errors, no sideways scroll. The extension zip downloads; I did not install it.
- Links: every write-up link opens except the Devpost project page and the event pages, which show a robot check to scripts. A person should click those once. Four links on the site itself do the same (Devpost, one State page, two law pages).
- Numbers: the site, write-up, cards and captions agree on every main number. The mismatches are items 8 and 10.
- tests/docs/gf-devpost.test.ts on 716277e, unchanged: 20 of 20 pass. scripts/gf/total-check.mjs: all pass.

## Not checked
The live rules page and close time (blocked; the saved copy says Sat Dec 26, 11:45 PM Pacific). A real phone. Safari. The extension inside Chrome. The video's sound. Every second of the video: I looked at about 20 moments.
