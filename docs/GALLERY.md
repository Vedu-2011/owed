# GALLERY — 10 screenshots for the Devpost page

Written Dec 10, 2026. Take them later from the live preview (live data ON), saved to docs/screenshots/devpost/.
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
| 9 | Method `/method` | 1440 | The data dates, the limits list, and the limits and the 300-pair test result (two blind Claude reviewers, not a person). |
| 10 | Spanish home `/es` | 375 | The Spanish headline, the Spanish safety line, and the language switch back to English. |

## After taking them
- Open each at full size and read it as a stranger: no clipped text, no blank area, no error message.
- Compare the numbers in shots 1 and 2 with docs/DEVPOST.md the same day.
- Put shot 1 first on Devpost (it is the thumbnail), then 3, 5, 6, 8, the rest.

## Taken Dec 10, 2026 (live data, local build, port 3005) — files in docs/gallery/devpost/
Phone shots 375 px, desktop 1440 px, all at 2x. Demo group = a made-up-free real group name from the IRS list (an organization,
no person): Santa Clarita Health Care Association Inc, Valencia — 11 strong matches, $8,146.80 (public-data/live/orgs/953921194.json).
Numbers below come from public-data/live (file dated Dec 2, 2026; IRS Nov 10, 2026).

| # | File | Caption |
|---|---|---|
| 1 | 01-home-desktop.png | $3,029,682 found for 363 charities and PTAs. The biggest group holds $1,544,006 (51%); $175,595 more may belong to 35 groups and is not counted. |
| 2 | 02-home-phone.png | The same home page on a phone, with the search box and button. |
| 3 | 03-group-phone.png | One group's page: $8,146.80 in strong matches, the State's property ID and why we think it is them. |
| 4 | 04-group-list-desktop.png | The last property, the "Why we think this is you" box, and the free "See the 3 steps to claim" button. |
| 5 | 05-claim-desktop.png | Three steps to claim for free on the State's site. There is no deadline. |
| 6 | 06-map-desktop.png | California counties shaded by strong-match dollars, with the table beside it. |
| 7 | 07-place-phone.png | Valencia: $8,147 in strong matches for 1 group. |
| 8 | 08-how-desktop.png | Two made-up names go through tidy, compare, check the place, decide, and come out Confirmed. |
| 9 | 09-method-desktop.png | The two public files with their dates, how matching works, the three tiers and what is left out. |
| 10 | 10-spanish-home-phone.png | The Spanish home page with the safety line and a link back to English. |

## Honest notes from the check
- Shot 6: the map's tooltips are native (they do not show in a picture), so the table carries the dollars. Its headline, $2,864,527, covers 331 groups
  that have a county. Home says $3,029,682 for 363 groups. The 32 groups with no county are the gap (sums of public-data/live agree). Do not
  put shots 1 and 6 side by side without saying so, or ask the lead to add "plus groups with no county" on /places.
- Shot 4: shows the end of the list, not the amounts of every property (amounts are in shot 3); the page is long.
- Shots 5, 8 and 9 are tall (long pages). Shot 9 shows the limits list; "Not scored yet" is further down the page and is not in the picture.
- Shot 10: the search box placeholder is cut off on a phone ("Escriba una organización, PTA …"). It is the page, not the screenshot.
- Tier words are one set now: "Confirmed match" and "Likely match" on every page (was "Strong match" on group pages before Dec 10).
- Retaken after the honest headline landed on next (275b8e0 / ad24de2), so shots 1, 2 and 10 show the new lines.
