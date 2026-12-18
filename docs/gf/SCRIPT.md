# SCRIPT v2 — Owed for Global FinTech (gf4, Dec 17, 2026)

Limit 2:30. Voice: **AI voiceover** (the job says so; Vedhanth still has to OK it, because he re-recorded his own for DSH. See NEEDS-VEDHANTH).
The video must say the voiceover is AI. "I", not "we". Numbers are from the Dec 16 State file, Dec 7 IRS list and `insights.json`
(file dates are on the pages). Spoken part: see word count at the bottom. Shots are the files in `docs/gf/gallery/` (see GALLERY-GF.md).

## Spoken script

**[0:00] Hook · shot 01 (home)**
California is holding almost four million dollars for 487 small nonprofits. Most don't know. And some people who offer help take a cut.

**[0:14] Who · shot 01**
I'm a high school student. I built Owed. It finds the money and checks if a finder's offer is fair. The voice is AI.

**[0:26] Before and new · title card**
Owed began at an earlier hackathon, BUILD 4 ALL. This video shows what I built new for this one.

**[0:34] Where money gets lost · shot 02 (/insights)**
First, where does the money get lost? I sorted every confirmed dollar by kind of payment and by who held it. The biggest item is one commission payment, thirty-eight percent of the dollars, so I show counts too. Finders could take up to about three hundred ninety-eight thousand, if every group used one. The page ends with tips for treasurers.

**[1:08] Is this offer fair · shots 03 and 04 (/check)**
Second, the offer checker. A finder wants twenty-five percent of thirteen hundred fourteen dollars. California lets a finder take ten percent at most. The checker says stop, and quotes the law. At ten percent, the group keeps eleven hundred eighty-three dollars. Claiming it free keeps all of it.

**[1:40] A real group · shot 05**
A real group, a church in Simi Valley. The State's record sits next to the IRS record. Claiming is free on the State's site. Never pay anyone to claim.

**[1:55] Phone and Spanish · shots 06, 07, 08**
It works on a phone, and in Spanish.

**[2:03] How it's built, and the limits**
The matching and the money math are plain code. AI helped me write it, and two AI reviewers, not a person, checked my samples. This is for learning only, not legal or financial advice.

**[2:20] Close · shot 01**
Check the group. Check the offer. Keep what's yours.

## Shot list
| Time | Shot | Notes |
|---|---|---|
| 0:00–0:26 | gallery/01-home-banner.png (or live home) | Headline $3,977,248, file date visible |
| 0:26–0:34 | Title card: "Before: BUILD 4 ALL (Dec 5–12). New: Dec 17 on" | Text from DISCLOSURE.md |
| 0:34–1:08 | gallery/02-insights.png, scroll down the page | Zoom on the commission line and the treasurer list |
| 1:08–1:40 | gallery/03-check-verdict.png, then 04-check-sample-offer.png | Type the offer live, press the button |
| 1:40–1:55 | gallery/05-group-page-savings.png | Somis Christian Community Church, $1,314.20 |
| 1:55–2:03 | 08-check-phone.png, 06-spanish-check.png, 07-spanish-insights-phone.png | 2 seconds each |
| 2:03–2:30 | Home, footer lines, end card with the live URL | URL is a placeholder until Vedhanth gives it |

## Where each number comes from
- "almost four million", 487: totals.confirmed $3,977,248.02, 487 groups with cash (index.json, Dec 16 file).
- "thirty-eight percent", one payment: insights top property type Commissions $1,528,861.15, 1 property, 38.4%.
- "about three hundred ninety-eight thousand": finderFee.maxFeesAvoided $397,724.80, a ceiling (10% of Confirmed).
- $1,314.20 → ten percent $131.42 → group keeps $1,182.78 (rounded down in cents). 25% is $328.55, which is $197.13 over the cap.
- Group: Somis Christian Community Church, EIN 770039617 (shot 05).

## Rules for the final cut
- Say "up to" for finder fees. Never "saved" or "will save". Never "first": a similar GitHub data project exists (docs/gf/JUDGES.md).
- The check only runs after the button is pressed (the link alone does not). Press it on camera.
- SavingsLine is not on the group page on `gf` yet, so do not say the page shows a savings line. Re-check before recording.
- Recheck every number against `public-data/live/*.json` the day of recording. Captions on.

Word count (spoken text above): 320 words, about 2.1 minutes at 150 wpm, so about 2:08 of speech with about 20 seconds left for the typing-and-pressing moment in the checker, the title card and pauses. Time a real read-through before recording.
