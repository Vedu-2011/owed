# Judge's-eyes test — every link in the Devpost pack (job 230, Dec 23, 2026)

How: `node scripts/gf/judge-eyes.mjs` opens every link in docs/gf/DEVPOST-FINAL-PACK.md in a fresh, logged-out
Playwright Chromium (headless, sound stubbed) at phone 390x844 and laptop 1440x900, waits 3 s, saves the first screen,
and checks: HTTP status, sideways overflow, "[" / TODO / placeholder text, "Loading", NaN/undefined, cut-off text.
Every screenshot was looked at by eye. Target: production https://owed-ashen.vercel.app (deployed from gf 4408b15).
Screenshots are in `_shots/judge-eyes/` (not committed).

## Links

| Link | Phone 390 | Laptop 1440 | Result | Fix |
|---|---|---|---|---|
| https://owed-ashen.vercel.app (home) | 200 | 200 | PASS after fix | Laptop: first scroll pushed $3,977,248 ~100 px down onto "CONFIRMED, held". Fixed on branch (lib/motion/intro.ts). ES phone search placeholder cut off ("…o una c"): already fixed on gf (d645d6a). Both live at next deploy. |
| /check | 200 | 200 | PASS | "[Your name]" / "[Group name]" are the reply template's fill-in brackets, on purpose. |
| /check?amount=1314.20&org=770039617&fee=25&upfront=1&ex=1 | 200 | 200 | PASS | — |
| /check/packet?org=770039617 | 200 | 200 | PASS | — |
| /insights | 200 | 200 | PASS | — |
| /extension | 200 | 200 | PASS | — |
| /research | 200 | 200 | PASS after fix | Production leads with "about 17% (3.5% to 23.5%)"; the write-up says "about 20% (13% to 25%)". Fixed on branch: leads with the larger Dec 23 check (20%, 13% to 25%) and names 17% as the first, smaller check, EN + ES. Live at next deploy. "[Data set and code]" is the APA citation; "null" is text explaining hidden cells. |
| /method | 200 | 200 | PASS after fix | Same 17% → 20% recall number (cherry-picked from judge-read-app). Live at next deploy. |
| https://github.com/Vedu-2011/owed | 200 | 200 | PASS | Optional: repo shows "No description, website, or topics". One line: `gh repo edit Vedu-2011/owed --description "Finds money California holds for small nonprofits" --homepage https://owed-ashen.vercel.app` |
| github …/gf/docs/gf/DISCLOSURE.md | 200 | 200 | PASS | — |
| github …/gf/docs/gf/REPRODUCE-MINI.md | 200 | 200 | PASS | — |
| raw …/writeup/01-home.png | 200 | 200 | PASS | — |
| raw …/writeup/02-check-verdict.png | 200 | 200 | PASS | — |
| raw …/writeup/03-claim-packet.png | 200 | 200 | PASS | — |
| raw …/writeup/04-insights.png | 200 | 200 | PASS | — |
| raw …/writeup/05-proof.png | 200 | 200 | PASS after fix | Caption said "about 17%". Re-shot on branch from a local gf build: now "about 20% (13% to 25%)". Goes to GitHub when gf is pushed with this branch merged. |
| https://patch.com/…/ca-has-15-billion-unclaimed-property… | 200 | 200 | PASS | — |
| https://youtu.be/pB50a5Devnc | 200 | 200 | PASS | Unlisted, 2:17, title "Owed: $3.98M California owes small nonprofits, found in seconds". A "[Symphony Orchestra Version]" hit came from a YouTube recommendation, not our video. |
| https://devpost.com/software/owed-j7934s | 403 | 403 | FAIL (bot wall only) | Devpost's Cloudflare blocks headless browsers. Not ours to fix. Open it once in a normal browser before submit (the pack already notes it is 200 in a browser). |
| https://global-fintech-2026.devpost.com/ | 403 | 403 | FAIL (bot wall only) | Same Cloudflare check. Same one-line fix: open in a normal browser. |

No page had sideways overflow at either size. No page was still loading after 3 s. Numbers on the pages match
docs/gf/CLAIMS-AUDIT.md ($3,977,248 · 487 groups · $1,314.20 example · 25% fee → $985.65 kept), except the recall
number fixed above.

## "Try it in 60 seconds", walked exactly

`node scripts/gf/judge-eyes-walk.mjs` (production): home → type "somis" → pick SOMIS CHRISTIAN COMMUNITY CHURCH →
found money → open claim kit → board note → next step (ClaimIt link).

| Run | Found money | Claim kit | Board note | Next step | Total |
|---|---|---|---|---|---|
| EN phone | "$1,314.20 … (1 payment, Confirmed)" | /check/packet?org=770039617 | "Note for your board" in view | claimit.ca.gov 200 | 12.3 s |
| EN laptop | same | same | same | same | 14.3 s |
| ES phone | "Lo encontré … (1 pago, Confirmado)" | /es/check/packet?org=770039617 | "Nota para su junta" in view | claimit.ca.gov 200 | 11.3 s |
| ES laptop | same | same | same | same | 13.8 s |

All steps PASS in both languages, well under 60 s. About 8 s of each total is the script waiting after the browser
Back button (the search result is gone after Back, so it reopens the note by its link); a person clicking straight
through needs about 4 s plus typing.

## Fixes made on branch judge-eyes

**Changed later on Dec 23 (job 630):** the recall parts of this page are out of date. 17% (first check) leads again on the site, the write-up
and picture 05, and the bigger check (about 20%, 13% to 25%) comes second, because the recorded video says 17%.

1. /research, home, /method: recall leads with the larger check, 20% (13% to 25%); 17% named as the first, smaller check. EN + ES.
2. Home hero (all sizes, worst at laptop): parallax recorded the intro's start pose, so the first scroll dropped the
   total onto the headline. Now uses a fixed start.
3. Write-up picture 05 re-shot with the 20% caption (02 and 04 re-cut from the same pages).

Everything in 1–2 reaches judges only after the planner deploys gf to production.
