# Gallery cards (Devpost) — Global FinTech

Made by `node scripts/gallery-cards/render.ts`. 1600×900 PNG, in judge order. Every number is read from the data files at
render time (through `docs/gf/fill.ts`, plus DISCLOSURE.md for the old BUILD 4 ALL numbers and DATA-NOTES.md for Oklahoma).
App pictures come from `docs/gf/gallery-cards/shots/` (remake with `BASE_URL=http://localhost:<port> node scripts/gallery-cards/shots.ts`
while the app runs with OWED_DATA=live). Rerun after any data change. Upload in this order; paste each caption under its image.

| File | Caption |
|---|---|
| gallery-cards/01-hook.png | California is holding $3,977,248.02 for 487 nonprofits that never claimed it (Confirmed matches only). Half of them are owed $1,450 or less. Owed finds the money, checks finder offers and shows how to claim it for free. |
| gallery-cards/02-how-it-works.png | How it works. The State's file (3,938,391 rows) is matched to the IRS list of 205,183 nonprofits. 61,369,488 name pairs are scored by plain code, and only matches with proof are called Confirmed. Then Owed shows the free way to claim. |
| gallery-cards/03-offer-checker.png | The offer checker. A finder asks for 25% of $1,314.20. California caps finder fees at 10%, so the most they may take is $131.42. Plain rules with sources, no AI. |
| gallery-cards/04-reply-writer.png | The reply writer (on "Is this offer fair?"). After a bad offer, Owed writes a short, polite "no thank you" that cites the 10% cap and asks for the State property ID. You copy it and send it yourself. Fixed text, no AI, nothing leaves the browser. |
| gallery-cards/05-claim-packet.png | The claim packet (/check/packet). One printable page for a group: each payment with its State ID and who sent it, the total ($1,314.20 for this church), the most a finder could take ($131.42), and the free steps on the State's site. |
| gallery-cards/06-checkup.png | The money check-up (/checkup) for treasurers. Seven yes / no / not sure questions turn into a short to-do list, each tip with a number from the State's file and a source. English and Spanish, no AI, nothing stored. |
| gallery-cards/07-phone.png | Phone first. Every page is built for a 375-pixel phone screen: the headline, a group's page with its amount, and the offer verdict. A treasurer can check an offer while the finder is still on the line. |
| gallery-cards/08-where-lost.png | Where the money gets lost. Commissions are 38.4% of Confirmed dollars, one holder kind called "other" is 36.7%, and the top 10 holders have 62.5% (range 41.4% to 83.0%). |
| gallery-cards/09-left-behind.png | Who is left behind. Of 205,183 California nonprofits, big ones (income of 50 million dollars or more) are far more likely to have Confirmed money (6.1%) than groups reporting no income (0.11%). Adjusted odds ratio 22 (range 13 to 37). Partly because the file only lists payments of about 500 dollars and up. Associations, not causes. |
| gallery-cards/10-accuracy-recall.png | Accuracy and recall, honestly. Two AI reviewers (not a person) called 100 of 100 new matches right (95% range 96.3% to 100%). But the Confirmed list holds only about 17% of the real matches I can find, so the headline is a floor. |
| gallery-cards/11-oklahoma.png | A second state (/ok). The same code ran on Oklahoma's file: $387,614.27 in Confirmed matches for 165 groups. A blind check found 99 right, 0 wrong and 1 unsure out of 100. Oklahoma's file has no claim status, so the page says "reported", and it is never added to the California number. |
| gallery-cards/12-before-after.png | Before and after. Owed was built Dec 5–12, 2026 for BUILD 4 ALL ($3,674,775.50 for 469 groups, 581 tests). For this competition I added the offer checker, the letter scanner and reply writer, the claim packet, the money check-up, the "where money gets lost" page, the "who is left behind" study, Oklahoma, fresh data ($3,977,248.02 for 487 groups) and 1,179 tests. |
| gallery-cards/13-extension.png | The Chrome extension. Owed shows up where treasurers already look: on a ProPublica Nonprofit Explorer page for a California group, a card says how much the State is holding, who holds it, the file date, and gives a "Make my claim kit" button. It also adds the 10% finder-fee warning to State Controller search results. Free, no sign-up, no network calls, no permissions. Load unpacked (not in the Chrome Web Store yet). Picture: the real ProPublica page for one matched group. |

## Video thumbnail

docs/gf/thumbnail.png (1280×720): "Owed · $3,977,248 held for 487 California nonprofits". Use it as the YouTube thumbnail.
