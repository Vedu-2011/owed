# DEVPOST FINAL PACK — Owed for Global FinTech Innovation Challenge 2026

Made by `node scripts/gf/final-pack.mjs --check-links` from docs/gf/DEVPOST.md (filled from the data files by docs/gf/fill.ts), docs/gf/GALLERY-CARDS.md and package.json. Do not edit by hand: fix the source file and re-run. Fields are in the order Devpost shows them. Submit only after Vedhanth says so (target Sat Dec 26, 12 PM PT; Devpost closes Dec 26, 11:45 PM PT; feature freeze Thu Dec 24, 8 PM PT).

## Before you paste: what only Vedhanth can do
1. **Your "why" line** is filled in, from your BUILD 4 ALL text. Read it once and check it sounds like you.
2. **Video.** Upload the final cut to YouTube and paste its link where it says [YOUTUBE LINK FROM VEDHANTH] (field 7 and the Try-it links). Newest cut in the worktree: _video/gf/owed-gf-v5.mp4 (your own voice).
3. **Production must match the pack (planner, before you paste).** owed-ashen.vercel.app still runs an older build than the gf branch (what differs: docs/gf/CLAIMS-AUDIT.md, "Production"). The About text and video show the newer site, so the merge + deploy has to land first. Then re-run `node scripts/gf/final-pack.mjs --check-links`.
4. **Optional prize: Most Secure Build (ArgosX).** Decided only by the ArgosX leaderboard. It needs a team account (yours, a parent's OK under 18) and a Pro scan started before Dec 26, 11:45 PM PT (scans take 60–90 min). Skip it if you don't want an account.

## 1. Project name
```
Owed
```

## 2. Elevator pitch / tagline (53 of 60 characters)
```
$3.98M the State holds for 487 nonprofits: claim free
```

## 3. Thumbnail (project image)
Upload docs/gf/thumbnail.jpg (1500×1000; same picture as gallery card 1's number, top-left corner kept empty for Devpost's ribbon).

## 4. About the project (6039 characters; paste everything between the two lines)
Pictures and doc links are full GitHub links on the `gf` branch so they show on Devpost. Check the Devpost preview: every picture should appear.
-----
**Aiming for: Best Practical Impact.**

**Why this is fintech:** Owed checks a financial contract, a finder's fee, against California's 10% cap, flags up-front fees, and helps a group claim free.

**Owed won Best Education & Social Impact at BUILD 4 ALL (Dec 2026).** 

The treasurer of Somis Christian Community Church in Simi Valley can open Owed, search the group's name and see $1,314.20 that the State holds for it, with the proof. Then check a finder's offer, print the claim kit and file for free on the State's site. Owed does this for **487 nonprofits: $3,977,248.02**. One group holds $1,551,911 (39%); without it, $2,425,337 for 486 groups.

**Why I built it:** In November 2026 I read that California is holding [more than $15 billion](https://patch.com/california/across-ca/ca-has-15-billion-unclaimed-property-could-some-it-be-yours) in unclaimed property, some of it for food banks and churches, and I wondered if one person with a laptop could check it for every nonprofit. **So I built Owed: it finds small nonprofits' money, shows proof, and checks whether a finder's offer is fair.**

![Owed home page: the big number and the search box](https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/01-home.png)

### Try it in 60 seconds
1. **Check a finder's offer** (made-up example: 25% fee, money up front): https://owed-ashen.vercel.app/check?amount=1314.20&org=770039617&fee=25&upfront=1&ex=1
2. **Print a claim packet** for the same group: https://owed-ashen.vercel.app/check/packet?org=770039617
3. **See where nonprofit money gets lost:** https://owed-ashen.vercel.app/insights

### Results
| What | Result |
|---|---|
| Confirmed money the State holds | **$3,977,248.02** for **487** groups (State file Dec 16, 2026). $753,010.61 of it already has a claim started |
| Accuracy | **100 of 100 right, 0 wrong** (two AI reviewers, not a person) |
| Floor | Confirmed holds only about 17% of the real matches I can find (95% range 3.5% to 23.5%), so $3,977,248.02 is a floor. A larger Dec 23 check (1,873 pairs, two blind AI reviewers) found 20.2% (95% range 13.0% to 25.4%). |
| Second state, Oklahoma | $387,614.27 for 165 groups; 99 of 100 checked pairs right, 0 wrong. "Reported", not "unclaimed" (its file has no claim status) |

**Before this competition:** I built Owed Dec 5–12, 2026 for BUILD 4 ALL: it matches the State's unclaimed-property file to the IRS nonprofit list, with proof and free claim steps. **Built for this competition (from Dec 17, 2026):** an "Is this offer fair?" checker for finder fees, a letter scanner and reply writer, a claim packet, a money check-up, a Chrome extension, a page on where nonprofit money gets lost, fresh data, a new accuracy check, a research page, Oklahoma, more Spanish pages. **AI:** Claude Code and Codex wrote the code; no AI in the money math.

**Judge's map:** **Creativity:** `/check`, `/research`. **Execution:** `/method`, the live site. **Practical Impact:** `/check/packet`. **Presentation:** the video, Spanish pages.


## Creativity & Innovation
**A finder offers to "recover" a group's money for a cut. Fair?**

![The checker's verdict on a real group](https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/02-check-verdict.png)

`/check` (also in Spanish) takes the amount and the fee, and asks about money up front, a bank login or a Social Security number. It checks California's 10 percent cap (Code of Civil Procedure §1582) and says "Stop", "Be careful" or "Nothing you told me breaks the rules". On $1,314.20 a finder may charge at most $131.42; the group keeps at least $1,182.78. Plain rules, no AI. Never pay anyone to claim.

![Where nonprofit money gets lost (/insights)](https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/04-insights.png)

- **Who is left behind** (`/research`): gaps by size, age and field.

## Execution & Functionality
- **Fresh data:** I re-ran the match on the State file of Dec 16, 2026 and the IRS list of Dec 7, 2026: 33 groups and $168,848.71 are new State rows since the Dec 2 file.
- **A new accuracy check** on 100 pairs. Two AI reviewers (not a person), blind, saw only names, city and ZIP.

![A match with its proof](https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/05-proof.png)

## Practical Impact & Relevance
**Half of the groups are owed $1,450 or less.** 52% of nonprofits surveyed hold about three months of cash or less (Nonprofit Finance Fund, 2025).

![A printable claim packet](https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/03-claim-packet.png)

## Presentation & Clarity
Short video, plain words, Spanish pages.

## What experts told me, and what I changed
John V. Orth (UNC Law, emeritus) said I may quote him: the state "should handle their unclaimed property the same way it handles unclaimed property belonging to anyone." He did not review Owed, so nothing here is an endorsement. I added a /method law note.

## The plain limit
**The big number is a floor, and a match can be wrong.** "Up to $397,724.80 in fees" is a ceiling (every group pays a finder 10%), not money anyone saved. Owed is not the first to try this match (a public GitHub project, Nov 16, 2026). **For learning and checking only. Not financial or legal advice.** California only (Oklahoma is separate). Spanish pages not read by a native speaker.

## Disclosure
**Pre-existing work:** Owed from BUILD 4 ALL (Dec 5–12, 2026): https://devpost.com/software/owed-j7934s. **New for this event:** everything in "Built for this competition" above, from the git history after Dec 17, 5:30 PM PT (https://github.com/Vedu-2011/owed/blob/gf/docs/gf/DISCLOSURE.md).
**AI help:** Claude Code (Anthropic) and Codex (OpenAI) wrote the code from my plans; blind Claude reviewers (not a person) labeled pairs; I recorded the voiceover myself. The site makes no AI call. **I made myself:** the idea, the rules, the safety wording.
**Third party:** public State and IRS files; the tools in "Built with" plus Base UI, MiniSearch, React Three Fiber and drei.

-----

## 5. Built with (21 tags; type each and press Enter)
```
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Base UI, Zod, MiniSearch, GSAP, Lenis, three.js, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis, Chrome Extensions, Claude Code, Codex
```
Proof each one is really used: Next.js (package.json next 16.5) · React (package.json react 19.3) · TypeScript (package.json typescript 5) · Tailwind CSS (package.json tailwindcss 4.3) · shadcn/ui (package.json shadcn; components/ui/) · Base UI (package.json @base-ui/react; components/ui/button.tsx) · Zod (package.json zod 4; lib/schema/) · MiniSearch (package.json minisearch; lib/ui/search.ts) · GSAP (package.json gsap; lib/motion/) · Lenis (package.json lenis; lib/motion/run-home.ts) · three.js (package.json three; components/three/) · DuckDB (pipeline/load/controller.ts) · Parquet (pipeline/orgs/load.mts) · Vitest (package.json vitest 5) · Playwright (package.json @playwright/test) · axe-core (package.json @axe-core/playwright) · Vercel (hosts owed-ashen.vercel.app) · Upstash Redis (package.json @upstash/redis; lib/notus/redis.ts) · Chrome Extensions (extension/ (load unpacked)) · Claude Code (wrote the app code from my plans (disclosed)) · Codex (tests/extension/; docs/gf/CODEX-EXT-REVIEW.md (disclosed)).

## 6. "Try it out" links
- Live site: https://owed-ashen.vercel.app
- Code repo: https://github.com/Vedu-2011/owed (public)
- Video (2:30 or less): [YOUTUBE LINK FROM VEDHANTH]

## 7. Video demo link
```
[YOUTUBE LINK FROM VEDHANTH]
```

## 8. Image gallery (13 files, upload in this order; paste each caption under its image)
Do not upload docs/gf/gallery/ (old raw screenshots) or docs/gf/writeup/ (those are inside the About text).

| # | File | Caption |
|---|---|---|
| 1 | docs/gf/gallery-cards/01-hook.png | California is holding $3,977,248.02 for 487 nonprofits (Confirmed matches only). $753,010.61 of it already has a claim started, says the State's file. Half of them are owed $1,450 or less. One group holds $1,551,911 (39%). Without it: $2,425,337 for 486 groups. Owed finds the money, checks finder offers and shows how to claim it for free. |
| 2 | docs/gf/gallery-cards/02-how-it-works.png | How it works. The State's file (3,938,391 rows, 3,397,770 distinct properties, because one property can list several owners) is matched to the IRS list of 205,183 nonprofits. 61,369,488 name pairs are scored by plain code, and only matches with proof are called Confirmed. Then Owed shows the free way to claim. |
| 3 | docs/gf/gallery-cards/03-before-after.png | Before and after. Owed was built Dec 5–12, 2026 for BUILD 4 ALL ($3,674,775.50 for 469 groups in the State file of Dec 2, 2026, 581 tests). For this competition I added the offer checker, the letter scanner and reply writer, the claim packet, the money check-up, the "where money gets lost" page, the "who is left behind" study, Oklahoma, fresh data ($3,977,248.02 for 487 groups in the State file of Dec 16, 2026) and more tests (1,327 in total now). |
| 4 | docs/gf/gallery-cards/04-offer-checker.png | The offer checker. A finder asks for 25% of $1,314.20. California caps finder fees at 10%, so the most they may take is $131.42. Plain rules with sources, no AI. |
| 5 | docs/gf/gallery-cards/05-extension.png | The Chrome extension. Owed shows up where treasurers already look: on a ProPublica Nonprofit Explorer page for a California group, a card says how much the State is holding, who holds it, the file date, and gives a "Make my claim kit" button. It also adds the 10% finder-fee warning to State Controller search results. Free, no sign-up, no network calls, no extra permissions; it runs on four sites only. Load unpacked (not in the Chrome Web Store yet). Picture: the real ProPublica page for one matched group. |
| 6 | docs/gf/gallery-cards/06-reply-writer.png | The reply writer (on "Is this offer fair?"). After a bad offer, Owed writes a short, polite "no thank you" that cites the 10% cap and asks for the State property ID. You copy it and send it yourself. Fixed text, no AI, nothing leaves the browser. |
| 7 | docs/gf/gallery-cards/07-claim-packet.png | The claim packet (/check/packet). One printable page for a group: each payment with its State ID and who sent it, the total ($1,314.20 for this church), the most a finder could take ($131.42), and the free steps on the State's site. |
| 8 | docs/gf/gallery-cards/08-checkup.png | The money check-up (/checkup) for treasurers. Seven yes / no / not sure questions turn into a short to-do list, each tip with a number from the State's file and a source. English and Spanish, no AI, nothing stored. |
| 9 | docs/gf/gallery-cards/09-phone.png | Phone first. Every page is built for a 375-pixel phone screen. Here is the offer checker on a phone: the verdict says the fee is over California's 10% limit and shows what you keep if you claim it yourself ($1,314.20). A treasurer can check an offer while the finder is still on the line. |
| 10 | docs/gf/gallery-cards/10-where-lost.png | Where the money gets lost. One single commission payment ($1,528,861.15, to one group) is 38.4% of Confirmed dollars. The most common kind is Accounts Payable: 149 payments, $540,099. One holder kind called "other" is 25.1%, and the top 10 holders have 62.5% (range 41.4% to 83.0%). |
| 11 | docs/gf/gallery-cards/11-left-behind.png | Who is left behind. Of 205,183 California nonprofits, big ones (income of 50 million dollars or more) are far more likely to have Confirmed money (6.1%) than groups reporting no income (0.11%). Adjusted odds ratio 22 (range 13 to 37). Partly because the file only lists payments of about 500 dollars and up. Associations, not causes. |
| 12 | docs/gf/gallery-cards/12-accuracy-recall.png | Accuracy and recall, honestly. Two AI reviewers (not a person) called 100 of 100 new matches right (95% range 96.3% to 100%). But the Confirmed list holds only about 17% of the real matches I can find (95% range 3.5% to 23.5%); 20.2% (13.0% to 25.4%) on a larger check of 1,873 pairs. So the headline is a floor. The 287 decided pairs with 0 wrong = 147 + 100 + 40 from three checks; the 3 of 150 not counted were "Can't tell", not wrong. |
| 13 | docs/gf/gallery-cards/13-oklahoma.png | A second state (/ok). The same code ran on Oklahoma's file: $387,614.27 in Confirmed matches for 165 groups. A blind check found 99 right, 0 wrong and 1 unsure out of 100. Oklahoma's file has no claim status, so the page says "reported", and it is never added to the California number. |

## 9. Prize picks (submission form)
Best Practical Impact and Best Innovation.
1st, 2nd and 3rd place are judged from every entry. Most Secure Build is not picked on Devpost (see "Before you paste" #4).

## 10. Disclosure (the rules ask for pre-existing work, AI help and third-party resources)
Already inside the About text (last section). If the form has its own boxes, paste these:

**Pre-existing work / what is new:**
```
Pre-existing work: Owed from BUILD 4 ALL (Dec 5–12, 2026): https://devpost.com/software/owed-j7934s. New for this event: everything in "Built for this competition" above, from the git history after Dec 17, 5:30 PM PT (https://github.com/Vedu-2011/owed/blob/gf/docs/gf/DISCLOSURE.md).
AI help: Claude Code (Anthropic) and Codex (OpenAI) wrote the code from my plans; blind Claude reviewers (not a person) labeled pairs; I recorded the voiceover myself. The site makes no AI call. I made myself: the idea, the rules, the safety wording.
Third party: public State and IRS files; the tools in "Built with" plus Base UI, MiniSearch, React Three Fiber and drei.
```

**AI disclosure box:**
```
Claude Code (Anthropic) wrote the app code for this event from my plans; Codex (OpenAI) wrote some extension tests and reviewed code, and wrote part of the earlier BUILD 4 ALL code; Claude chat helped me plan; two blind Claude reviewers labeled name pairs in the accuracy checks (not a person). No AI in the matcher, the money math or the offer checker; the site makes no AI call. I recorded the video voiceover myself; there is no AI voice.
```

## 11. Checks (run when this file was made)
- scripts/gf/total-check.mjs: PASS — All places PASS
- scripts/video/script-check.mjs: PASS — ALL PASS
- Links (fetched now):

| Status | Link |
|---|---|
| 200 | https://patch.com/california/across-ca/ca-has-15-billion-unclaimed-property-could-some-it-be-yours |
| 200 | https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/01-home.png |
| 200 | https://owed-ashen.vercel.app/check?amount=1314.20&org=770039617&fee=25&upfront=1&ex=1 |
| 200 | https://owed-ashen.vercel.app/check/packet?org=770039617 |
| 200 | https://owed-ashen.vercel.app/insights |
| 200 | https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/02-check-verdict.png |
| 200 | https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/04-insights.png |
| 200 | https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/05-proof.png |
| 200 | https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/03-claim-packet.png |
| 200 in a browser (Cloudflare blocks scripts) | https://devpost.com/software/owed-j7934s |
| 200 | https://github.com/Vedu-2011/owed/blob/gf/docs/gf/DISCLOSURE.md |
| 200 | https://owed-ashen.vercel.app |
| 200 | https://github.com/Vedu-2011/owed |
| 200 in a browser (Cloudflare blocks scripts) | https://global-fintech-2026.devpost.com/ |

## 12. Read top to bottom as a judge
gf10 job 190, Dec 23, 2026. I read the pack top to bottom as a judge would, with the live event page (rules, prizes, criteria) open.

**Good as is**
- Tagline opens with the real number (53 characters, under 60). The first lines name the target prize (Best Practical Impact, a real prize on the live page), one real group, its $1,314.20 and the try-it links.
- Every live link answers 200 (table above). The repo is public. All 13 gallery files exist.
- The live page asks for: name + short description, the problem, the solution, a way to judge it, and disclosure of pre-existing work, AI help and third-party resources. The pack has all of them. Video, repo and live app are "encouraged": all three are in.
- The live page gives no video length limit. My own cap is 2:30; the newest cut (owed-gf-v5.mp4) is 2:17.

**Fixed in this job**
- The About text's "Built for this competition" list now names the letter scanner and reply writer, the money check-up and the Chrome extension. They were in gallery card 3 and the video but missing from the text, so the disclosure was incomplete.
- The third-party list now credits Base UI, Zod and MiniSearch too.
- docs/gf/DISCLOSURE.md (linked from the About text) said "Not built: a second state". It now lists what shipped after its first snapshot, with dates.
- The AI disclosure box now says I recorded the voiceover myself, so there's no AI voice.
- Repo paths in the About text (pictures, DISCLOSURE.md, DEVPOST-LONG.md, SOURCES.md) are now full GitHub links. Devpost can't open repo paths.

**Still open (only Vedhanth or the planner can do these)**
- The "why" line is written now (gfm1 job 040), from the BUILD 4 ALL Inspiration text. Vedhanth can swap in his own words in docs/gf/DEVPOST-TOP.template.md.
- The video link slot.
- (Also "Before you paste" #3.) Production (owed-ashen.vercel.app) still runs an older build than the `gf` branch, with some older wording (listed in docs/gf/CLAIMS-AUDIT.md, "Production"; re-read Dec 23 by gf10 job 050). Judges will click the live site, so the planned merge + deploy should land before submitting. This job does not deploy.
- Pictures and doc links point to the `gf` branch on GitHub. Keep that branch until judging ends (Dec 30), or re-run this script with BRANCH = "main" after the merge.
- DEVPOST.md still has "TODO(baseline)" (not pasted). analysis/baseline/results.json is on gf now, so the planner can decide whether to add the baseline comparison.
