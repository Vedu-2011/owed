# Gallery cards (Devpost) — Global FinTech

Made by `node scripts/gallery-cards/render.ts`. 1600×900 PNG, in judge order. Every number is read from the data files at
render time (through `docs/gf/fill.ts`, plus DISCLOSURE.md for the old BUILD 4 ALL numbers and DATA-NOTES.md for Oklahoma).
App pictures come from `docs/gf/gallery-cards/shots/` (remake with `BASE_URL=http://localhost:<port> node scripts/gallery-cards/shots.ts`
while the app runs with OWED_DATA=live). Rerun after any data change. Upload in this order (file number = upload position;
on Dec 22 the cards were renumbered so "what is new" is 3rd and the Chrome extension 5th, MOCK-JUDGES-5 #14). Paste each caption under its image.

**Upload list = these 13 cards only** (Dec 22 gallery rule: 8 to 13 designed images, card 1 = one huge real number on a bold color).
No card was dropped: the set was already 13. The 8 raw screenshots in docs/gf/gallery/ (GALLERY-GF.md) and the 2 extension shots
are NOT uploaded: they are older, undesigned screenshots of the same pages and would push the gallery past 13.
Every card keeps its footer at least 12% above the bottom edge (Devpost crops the bottom); the thumbnail's lowest line is 12% up.

| File | Caption |
|---|---|
| gallery-cards/01-hook.png | California is holding $3,977,248.02 for 487 nonprofits (Confirmed matches only). $753,010.61 of it already has a claim started, says the State's file. Half of them are owed $1,450 or less. One group holds $1,551,911 (39%). Without it: $2,425,337 for 486 groups. Owed finds the money, checks finder offers and shows how to claim it for free. |
| gallery-cards/02-how-it-works.png | How it works. The State's file (3,938,391 rows, 3,397,770 distinct properties, because one property can list several owners) is matched to the IRS list of 205,183 California nonprofits. 61,369,488 name pairs are scored by plain code, and only matches with proof are called Confirmed. Then Owed shows the free way to claim. |
| gallery-cards/03-before-after.png | I built Owed Dec 5–12, 2026 for BUILD 4 ALL ($3,674,775.50 for 469 groups in the State file I used then, Dec 2, 2026; 581 tests). For this competition I added the offer checker, the letter scanner and reply writer, the Chrome extension, the claim packet, the money check-up, the "where money gets lost" page, the "who is left behind" study, Oklahoma, fresh data ($3,977,248.02 for 487 groups in the State file I used, Dec 16, 2026) and more tests (1,918 in total now). |
| gallery-cards/04-offer-checker.png | The offer checker. A finder asks for 25% of $1,314.20. California caps finder fees at 10%, so the most they may take is $131.42. The checker uses plain rules with sources and no AI. |
| gallery-cards/05-extension.png | The Chrome extension. Owed shows up where treasurers already look: on a ProPublica Nonprofit Explorer page for a California group, a card says how much the State is holding, who reported it, the date of the State file I used, and gives a "Make my claim kit" button. It also adds the 10% finder-fee warning to State Controller search results. It's free with no sign-up, makes no network calls, needs no extra permissions and runs on four sites only. It isn't in the Chrome Web Store yet, so you load it unpacked. Picture: the real ProPublica page for one matched group. |
| gallery-cards/06-reply-writer.png | The reply writer (on "Is this offer fair?"). After a bad offer, Owed writes a short, polite "no thank you" that cites the 10% cap and asks for the State property ID. You copy it and send it yourself. The text is fixed, there's no AI, and nothing leaves the browser. |
| gallery-cards/07-claim-packet.png | The claim packet (/check/packet). One printable page for a group: each payment with its State ID and who sent it, the total ($1,314.20 for this group), the most a finder could take ($131.42), and the free steps on the State's site. |
| gallery-cards/08-checkup.png | The money check-up (/checkup) for treasurers. Seven yes / no / not sure questions turn into a short to-do list, each tip with a number from the State's file and a source. English and Spanish, no AI, nothing stored. |
| gallery-cards/09-phone.png | Every page is built for a 375-pixel phone screen. Here is the offer checker on a phone: the verdict says the fee is over California's 10% limit and shows what you keep if you claim it yourself ($1,314.20). A treasurer can check an offer while the finder is still on the line. |
| gallery-cards/10-where-lost.png | Where the money gets lost. One single commission payment ($1,528,861.15, to one group) is 38.4% of Confirmed dollars. The most common kind is Accounts Payable: 149 payments, $540,099. Companies reported this money to the State; the State has it now. The top 10 companies reported 62.5% (range 41.4% to 83.0%), and 25.1% came from companies whose kind I could not tell from the name. |
| gallery-cards/11-left-behind.png | Who is left behind. Of 205,183 California nonprofits, big ones (income of 50 million dollars or more) are far more likely to have Confirmed money (6.1%) than groups reporting no income (0.11%). Adjusted odds ratio 22 (range 13 to 37). I used only the State's $500-and-up file, so smaller payments are not counted. These numbers show a pattern, but they don't show a cause. |
| gallery-cards/12-accuracy-recall.png | How accurate it is, and how much it misses. Two AI reviewers (not a person) called 100 of 100 new matches right (95% range 96.3% to 100%). But the Confirmed list holds only about 17% of the real matches I can find in my first check (95% range 3.5% to 23.5%); a bigger second check (1,873 pairs) found about 20% (13% to 25%). So the headline is a floor. The 287 decided pairs with 0 wrong = 147 + 100 + 40 from three checks; the 3 of 150 not counted were "Can't tell", not wrong. A newer 300-pair check, also by two AI reviewers (152 of the pairs had been checked before): 298 right, 1 wrong, 1 unsure. |
| gallery-cards/13-oklahoma.png | A second state (/ok). The same code ran on Oklahoma's file: $387,614.27 in Confirmed matches for 165 groups. One hospital holds 70% of it. A blind check found 99 right, 0 wrong and 1 unsure out of 100. Oklahoma's file has no claim status, so the page says "reported", and it is never added to the California number. |

## Video thumbnail

docs/gf/thumbnail.png (1500×1000, THUMBNAIL-STANDARD) and docs/gf/thumbnail.jpg (upload copy): "$3,977,248: California is holding it for 487 nonprofits. Confirmed matches only. Find yours. (The State file I used, Dec 16, 2026)"
Picture inside it: the /check verdict (one box, bullets, collapsed "One exception"), shot Dec 23 from a local `OWED_DATA=live` build of gf
because production is behind gf (`ONLY=thumb BASE_URL=http://localhost:3039 node scripts/gallery-cards/shots.ts`). After the production deploy it can be
re-shot from https://owed-ashen.vercel.app with the same command; the page is the same code.
Use it as the Devpost project image and, cropped to 1280×720, the YouTube thumbnail. Top-left corner is left empty for Devpost's WINNER ribbon.
It matches card 1: same green (#0E5A3A), same huge serif number, same cream text.
