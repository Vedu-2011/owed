# Gallery for the Global FinTech entry (Dec 17, 2026)

Taken from the built app (`next build && next start`, live data dated Dec 16, 2026). Playwright, Chromium.
Desktop 1440×900. Phone 375×812. Script: `_video/gf/shoot.mjs` and `shoot2.mjs`.
Shots 03, 04 and 08 press the "Check" button first. The link alone does not run the check yet (see MOCK-JUDGES-2, fix 1).

| File | Shows | Caption |
|---|---|---|
| gallery/01-home-banner.png | Home page | $3,977,248 that the State holds for 487 California nonprofits. |
| gallery/02-insights.png | /insights (full page) | Where the money gets lost: who holds it, what kind of payment, and how much a finder could take at most. |
| gallery/03-check-verdict.png | /check, 25% fee plus "money up front" ticked | "Stop. This offer breaks the rules." Each reason has a source link and a quote. |
| gallery/04-check-sample-offer.png | /check, the sample offer, 10% on $1,314.20 | The most a finder may charge is $131.42. You keep $1,182.78. Claiming yourself is free. |
| gallery/05-group-page-savings.png | /org/770039617 | Somis Christian Community Church. State record next to IRS record. SavingsLine is not on this page yet on `gf`, so no savings line shows. |
| gallery/06-spanish-check.png | /es/check | The same checker in Spanish (not reviewed by a Spanish speaker). |
| gallery/07-spanish-insights-phone.png | /es/insights at 375 px | Spanish insights on a phone. |
| gallery/08-check-phone.png | /check at 375 px | The checker on a phone, verdict showing. |

The "packet" page was not shot: there is no packet route on this build. The shot list in SCRIPT.md uses only these 8 files.

## Extension shots (gf1 job 130, Dec 20, 2026)
Taken by `npx playwright test -c tests/extension` (real Chromium with the unpacked extension, saved ProPublica page). Files: `docs/gallery/ext-1.png`, `docs/gallery/ext-2.png` (same copies in `public/extension/` for the /extension page).
| File | Shows | Caption |
|---|---|---|
| gallery/ext-1.png | ProPublica page for a matched group | The Owed card on a ProPublica group page: $825.70 waiting, who holds it, the file date, and the claim kit button. |
| gallery/ext-2.png | State Controller-style results table (made-up table, not a saved real page) | In search results, a matched row gets the 10% finder-fee warning and the free-claim link. |
