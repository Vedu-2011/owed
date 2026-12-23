# QA gate G3d — before the next production deploy

Commit tested: **8d4727603df951b42101c88279eaa6a403a41d91**. Run Dec 23, 2026 (from 1:08 PM PT) on the Mac mini.
While I was testing, gf moved to ae3ce3b. That adds one file, `docs/gf/STATES-SCAN.md`, and changes no app code or data.
This report is the only thing I added.

## Verdict: **GO** for 8d47276
The later gf tip is the same app plus docs. I did not deploy. The planner deploys, after Vedhanth sees the change list below.

## Checks on 8d47276 (local production build, `OWED_DATA=live`, load average about 27 to 92 on 8 cores)

| Check | Result |
|---|---|
| typecheck, `next build` | PASS |
| vitest, full | PASS: 104 files, 1,352 passed, 2 skipped |
| Playwright `tests/ui` | PASS: 154, 1 skipped (PTA short form: no group in the data fits) |
| Playwright `tests/check` | PASS: 63 |
| Playwright `tests/method` | PASS: 9 |
| Playwright `tests/a11y` config (axe, `tests/e2e-gf`, judge path) | PASS: 69 |
| axe on `/`, `/es`, `/check`, `/org/770039617`, `/method` at 390 and 1440 | 0 violations of any level, 0 console errors, no sideways scroll |
| `scripts/gf/total-check.mjs` | PASS: every place agrees on $3,977,248.02 and 487 groups. Its live-site part reads production, not this build |
| `scripts/live-headline-check.mjs` against this build | PASS: 63 lines, 0 FAIL |

## Content

| Check | Result |
|---|---|
| "[VEDHANTH", "[YOUTUBE", TODO, lorem, "a person labeled" | None in site text or this event's write-ups. They remain only in old QA and audit docs, tests and scripts |
| Recall | Leads with about 17% in the write-ups, README, paper, card 12, script and site. Home, `/es` and `/method` show only 17%. `/research` and `/es/research` add about 20% second |
| https://youtu.be/pB50a5Devnc | In the final pack (4 places) and the other Devpost files. YouTube finds the video |
| `judge-read-app` | Not merged |

## What looks different: production now → this build
Production's wording matches commit 4408b15. I did not confirm its commit in Vercel.

**No new colors, fonts or layout seen.** Almost every change is wording. The first screens of `/check`, `/org` and `/method` are pixel-identical at both sizes.
Side-by-side pictures (production left, this build right) are on the Mac mini: `~/Hackathons/_coord/design/owed-g3d/SIDE-<page>-<390 or 1440>-<top or full>.png`.

**Home, `/` (and the same in Spanish)**
- Motion: the big total counts up faster (0.6 s, was 1.15 s).
- Motion: on a laptop, the total no longer jumps down onto the headline when you start to scroll.
- The line on what Confirmed means now says name and town matched, "and the ZIP code or street too".
- "Half are owed less" → "Half are owed that much or less".
- "confirmed matches I checked by name and town" → "Confirmed matches: same name, same town, and the same ZIP code or street."
- Step 3: "My guide shows what to bring" → "My guide shows each step".
- Matching step: the town has to match, "and the ZIP code or street too".
- "Records in a person's name are never published" → "Records that look like a person's are left out".
- "Owed has proven that $4M belongs to nonprofits" → "has matched $4M to nonprofits". "only counts matches it can prove" → "only counts Confirmed matches".
- New line under the map: the county counts include 6 groups with a Confirmed record but no dollar amount in the State's file.
- Closing: "I show you the 3 steps. The State tells you which papers it needs."

**Spanish home, `/es`, also**
- The search box hint is now "Nombre de un grupo o ciudad". The old one was cut off on phones. The ZIP hint is "95814 o Fresno".
- Smoother Spanish in about ten places, such as "Cuentas por pagar" instead of the English "Accounts payable".

**`/check`**: one line. "My step-by-step guide shows what to bring" → "My guide shows each step".

**`/org/770039617`**: one line. "Most groups don't know this money exists" → "This group may not know about this money".

**`/method`**
- New yellow box: "Why I built it".
- "a person labeled the pairs" → "AI reviewers labeled the pairs, not a person".
- "What I built myself" now says AI tools wrote the code, pages and tests from my plans.
- The place rule is rewritten: the city must match, plus the ZIP code or street.
- Clearer words for Confirmed and Can't tell.
- "0 private people published" → "0 private people found".
- New notes: the 6 groups with no dollar amount, and Oklahoma never being added to the big number.
- Small wording changes in the lines on Upstash and GitHub.

**`/claim` and `/es/claim`** (from the code, no pictures): the list of six papers to bring (photo ID, board resolution, EIN letter and so on) is gone.
The page now shows the same general lines as the claim kit, plus the State's own words. This is the biggest wording change outside the five pages.

**Language switch:** it now also shows on `/explore`, `/extension` and the group notice pages.

**`/research` and `/es/research`** (from the code and page text, no pictures): a second recall sentence gives the bigger check, about 20%. Tables and dates on the Spanish page are now in Spanish.

**Spanish pages in general:** "we" became "I" in places, and many lines are reworded.

**Smaller wording changes, from the code only:** `/how`, `/explore`, `/extension`, `/checkup`, `/insights`, place pages, group notices, Oklahoma group pages, the 404 page, and the reply, rules and kit wording in `/check`.
The extension download and four files in the data download (CODEBOOK, REPRODUCE, VALIDATION, SHA256SUMS) changed too.

## Open, none blocks the deploy
1. **Accuracy wording (planner's call).** Card 12, the README and the write-ups say 287 decided pairs in three checks, 0 wrong. A newer 300-pair check found 1 wrong, 298 right and 1 can't tell (`docs/VALIDATION.md`, row 7). The old line is true for its three checks, but a judge who reads both may ask. My pick: add the newer result next to it, not into the 287 (152 of its pairs overlap).
2. `/method` says "888 tests pass". This run passed 1,352. Production has the same old number.
3. On a laptop, the still check and the 3D check can overlap for a moment while the 3D one loads. Production does it too. In `SIDE-home-1440-top.png` only this build happens to show it (a second card behind the $1,314). It is timing, not a design change.
4. `DEVPOST-FINAL-PACK.md` line 195 says the bigger recall check leads. It is an old note outside the paste fields.

## Not run, or not looked at
- Lighthouse and the full link crawl (not in this job; last run in G3c).
- A real phone. The 390 pictures come from a headless browser.
- By eye, I looked at the home and `/es` first screens at both sizes, the `/method` first screen at 1440, and small whole-page views of home, `/es` and `/method` at 1440. The rest was compared by script only.
- The axe and total-check results were read on screen. I saved no log for them.
- I did not look up which 2 vitest tests were skipped. G3c also had 2, for files that are not on the mini.

## Review
A fresh Claude (Sonnet) reviewer checked this report against the logs, page texts, pictures and code diff. No Codex, by the temporary rule.
It agreed with GO and found 7 problems in the report: a missing `/claim` change, the language switch, an incomplete page list, two claims that were too broad, the unexplained second card, and this empty section. I checked them and fixed all 7. It did not rerun any tests.
