# Gallery cards (Devpost) — Global FinTech

Made by `node scripts/gallery-cards/render.ts`. 1600×900 PNG. Every number is read from the data files at render time
(through `docs/gf/fill.ts`, plus DISCLOSURE.md for the old BUILD 4 ALL numbers). Rerun after any data change.

| File | Caption |
|---|---|
| gallery-cards/01-problem.png | California holds $3,977,248.02 for 487 nonprofits that never claimed it. Half of them are owed $1,450 or less. This is a floor, not the full amount. |
| gallery-cards/02-offer-checker.png | The offer checker. A finder asks for 25% of $1,314.20 plus money up front. California caps finder fees at 10%, so the most they may take is $131.42. Plain rules with sources, no AI. |
| gallery-cards/03-where-lost.png | Where the money gets lost. Commissions are 38.4% of Confirmed dollars, one holder kind called "other" is 36.7%, and the top 10 holders have 62.5% (range 41.4% to 83.0%). |
| gallery-cards/04-left-behind.png | Who is left behind. Of 205,183 California nonprofits, big ones (income of 50 million dollars or more) are far more likely to have Confirmed money (6.1%) than groups reporting no income (0.11%). Adjusted odds ratio 22 (range 13 to 37). Partly because the file only lists payments of about 500 dollars and up. Associations, not causes. |
| gallery-cards/05-accuracy-recall.png | Accuracy and recall, honestly. Two AI reviewers (not a person) called 100 of 100 new matches right (95% range 96.3% to 100%). But the Confirmed list holds only about 17% of the real matches I can find, so the headline is a floor. |
| gallery-cards/06-before-after.png | Before and after. Owed was built Dec 5–12, 2026 for BUILD 4 ALL ($3,674,775.50 for 469 groups, 581 tests). For this competition I added the offer checker, the "where money gets lost" page, the "who is left behind" study, fresh data ($3,977,248.02 for 487 groups) and 888 tests. |
