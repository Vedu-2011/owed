# GALLERY — 11 screenshots for the Devpost page

> **Written for BUILD 4 ALL. Screenshots and the numbers in these captions are from the Dec 2 file (taken Dec 11) and were NOT retaken.** Dec 16 numbers: $3,977,248.02 for 487 groups, half under $1,450 (public-data/live/index.json, Dec 17). The Global FinTech shots are in docs/gf/gallery/ with captions in docs/gf/GALLERY-GF.md.

Written Dec 10, 2026. Retaken Dec 10 on the final data (see the bottom); saved to docs/gallery/devpost/.
Phone shots at 375 px wide, desktop shots at 1440 px. PNG. No real person's name, email or phone in any shot; if a
group page shows one, pick another group. Use the same demo group in shots 2–4 and 8.
Alt text for each is the "Must show" line, in plain words.

| # | Page | Width | Must be visible |
|---|---|---|---|
| 1 | Home `/` | 1440 | The headline dollars and the group count, the file dates under it, the search box, the safety line in the footer. |
| 2 | Home `/` | 375 | Same headline on a phone, search box and its button big enough to tap. |
| 3 | A group page `/org/<ein>` | 375 | Group name, each amount, the State property ID, the "why we think this is you" line, the Confirmed word. |
| 4 | Same group page, scrolled | 1440 | The list of properties with amounts and the "See the 3 steps to claim" button. |
| 5 | Claim page `/claim` | 1440 | The three steps, "free", "no deadline", and the safety line "Owed is not the State…". |
| 6 | Map `/places` | 1440 | The California county map with dollars on hover for one county; the legend. |
| 7 | A place page `/place/<slug>` | 375 | The town or county name, its dollars, the list of groups found there. |
| 8 | How it decides `/how` | 1440 | Two names typed in, and the clean → compare → decide steps with the result. |
| 9 | Method `/method` | 1440 | The data dates, the limits list and the 300-pair test result (two blind Claude reviewers, not a person). |
| 10 | Spanish home `/es` | 375 | The Spanish headline, the Spanish safety line, and the language switch back to English. |

## After taking them
- Open each at full size and read it as a stranger: no clipped text, no blank area, no error message.
- Compare the numbers in shots 1 and 2 with docs/DEVPOST.md the same day.
- Put shot 1 first on Devpost (it is the thumbnail), then 3, 5, 6, 8, the rest.

## Taken Dec 10, 2026 (final data, production build, live data, port 3015) — files in docs/gallery/devpost/
Phone shots 375 px, desktop 1440 px, all at 2x. All from `OWED_DATA=live npm run build && PORT=3015 npm start` (port 3005 was busy with another lane), no Next badge.
Demo group = Oak Instrumental Music Booster Club, Los Alamitos (EIN 330791818): an organization, Confirmed $1,000.00, one record.
Numbers come from public-data/live (State file Dec 2, 2026; IRS Nov 10, 2026); every number is traced in docs/DEVPOST.md.
Look at order on Devpost: 1, 11, 3, 5, 6, 8, then the rest.

| # | File | Caption |
|---|---|---|
| 1 | 01-home-desktop.png | $3,674,776 that the State is holding for 469 California nonprofits. Half of them are owed less than $1,402. $737,264 already has a claim started. |
| 2 | 02-home-phone.png | The same home page on a phone, with the search box and button. |
| 3 | 03-group-phone.png | A small group: $1,000.00 in a Confirmed match for a music booster club, with the free "How to claim this" bar. |
| 4 | 04-group-list-desktop.png | The same group on a desktop: the property, why we think it is them, and the free claim steps. |
| 5 | 05-claim-desktop.png | Three steps to claim for free on the State's site. There is no deadline. |
| 6 | 06-map-desktop.png | California counties shaded by Confirmed dollars. 46 groups with $308,529 have no county and are said to be left out. |
| 7 | 07-place-phone.png | Los Alamitos: $8,489 in Confirmed matches for 2 groups. |
| 8 | 08-how-desktop.png | Two made-up names go through tidy, compare, check the place, decide, and come out Confirmed. |
| 9 | 09-method-desktop.png | The two public files with their dates, how matching works, the test result and what is left out. |
| 10 | 10-spanish-home-phone.png | The Spanish home page with the same numbers and a link back to English. |
| 11 | 11-small-groups-desktop.png | "Most groups are owed a small amount": 292 of 469 groups are owed under $2,000; the 6 groups owed $50,000 or more hold 53% of the dollars; six real small groups with "See the proof". |

## Honest notes from the check
- Shot 6: the map's tooltips are native (they do not show in a picture); the page text says the map total ($3,366,247) is lower than home ($3,674,776) because 46 groups have no county. Do not put shots 1 and 6 side by side without that line.
- Shot 3: the phone's sticky "How to claim this" bar covers the bottom of the picture, as it does on a real phone.
- Shots 4, 5, 8 and 9 are tall full-page pictures (long pages).
- Shot 10: the phone picture ends in the middle of the Spanish home numbers; the search box is below the fold. It is the page, not the screenshot.
- Shot 11 shows the bar widths scaled by group count, not dollars; the dollars are written beside each bar.
- Tier words are one set: "Confirmed match" and "Likely match" on every page.
- The old set (before the fixed data, $3,029,682) was replaced; it is in git history if needed.

## Retaken Dec 11, 2026 (production build, OWED_DATA=live, port 3005, stopped by port after)
Shots 1, 2 (home, 1440 and 375) and 9 (`/method`, scrolled to "The honest test": 147 of 150 Confirmed right, 0 different, 3 can't tell). Same files in docs/gallery/devpost/.

## Retaken Dec 11, 2026 after the street fold (all 11 shots)
The street fold moved the headline from $3,234,208 / 374 groups to $3,674,776 / 469 groups, so the earlier Dec 10 and Dec 11 files were stale. All 11 files in docs/gallery/devpost/ were retaken from `OWED_DATA=live next start -p 3005` (production build), 1440 px desktop and 375 px phone, 2x.
Same demo group (Oak Instrumental Music Booster Club, EIN 330791818, $1,000.00) and same place (Los Alamitos, $8,489, 2 groups); both unchanged by the fold.
Checked by eye: shot 1 ($3,674,776, 469 groups, $1,402, $737,264, 0.43%), 6 (map $3,366,247; 46 groups with $308,529 left out), 9 (/method honest test: 147 of 150, 0 different), 10 (Spanish, same numbers), 11 (292 of 469; 6 groups hold 53%).
Known and left alone (feature freeze): /method step 3 still says "Street addresses are not compared" and shot 9's section is about the earlier test; the street check is described lower on that page.

## Global FinTech gallery order (updated Dec 22, 2026) — 13 cards in docs/gf/gallery-cards/, captions in docs/gf/GALLERY-CARDS.md
Upload order = file number (renumbered Dec 22 for MOCK-JUDGES-5 #14): 01 hook, 02 how it works, **03 what is new for this competition** (a rules question, so early), 04 offer checker, **05 Chrome extension** (the companion), 06 reply writer, 07 claim packet, 08 check-up, 09 phone, 10 where lost, 11 left behind, 12 accuracy, 13 Oklahoma.
Card 05 uses a real ProPublica page with the extension running (docs/gallery/ext-1.png, cropped). ext-2.png is NOT used: its table is made up, not a real State Controller page. If Devpost allows fewer than 12, cut from the end of the list, never 03 or 05.
