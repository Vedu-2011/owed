# DEVPOST FINAL PACK — Owed for Global FinTech Innovation Challenge 2026

Made by `node scripts/gf/final-pack.mjs --check-links` from docs/gf/DEVPOST.md (filled from the data files by docs/gf/fill.ts), docs/gf/GALLERY-CARDS.md and package.json. Do not edit by hand: fix the source file and re-run. Fields are in the order Devpost shows them. Submit only after Vedhanth says so (target Sat Dec 26, 12 PM PT; Devpost closes Dec 26, 11:45 PM PT; feature freeze Thu Dec 24, 8 PM PT).

## Before you paste: what only Vedhanth can do
1. **Your "why" line** is filled in, from your BUILD 4 ALL text. Read it once and check it sounds like you.
2. **Video.** Already on YouTube (unlisted, 2:17, your own voice). Just paste https://youtu.be/pB50a5Devnc into field 7; the Try-it links have it too.
3. **Production must match the pack (planner, before you paste).** owed-ashen.vercel.app still runs an older build than the gf branch (what differs: docs/gf/CLAIMS-AUDIT.md, "Production"). The About text and video show the newer site, so the merge + deploy has to land first. Then re-run `node scripts/gf/final-pack.mjs --check-links`.
4. **Optional prize: Most Secure Build (ArgosX).** Decided only by the ArgosX leaderboard. It needs a team account (yours, a parent's OK under 18) and a Pro scan started before Dec 26, 11:45 PM PT (scans take 60–90 min). Skip it if you don't want an account.

## 1. Project name
```
Owed
```

## 2. Elevator pitch / tagline (57 of 60 characters)
```
$3.98M held for 487 nonprofits: find yours, claim it free
```

## 3. Thumbnail (project image)
Upload docs/gf/thumbnail.jpg (1500×1000; same picture as gallery card 1's number, top-left corner kept empty for Devpost's ribbon).

## 4. About the project (6851 characters; paste everything between the two lines)
Pictures and doc links are full GitHub links on the `gf` branch so they show on Devpost. Check the Devpost preview: every picture should appear.
-----
**Aiming for: Best Practical Impact.**

**The treasurer of Somis Christian Community Church in Simi Valley can open Owed, type the church's name, see the $1,314.20 the State holds, with proof, and print a claim packet.**

**Why this is fintech:** A finder's offer to recover this money for a cut is a financial contract, so Owed checks it against California's 10% cap and flags up-front fees.

Owed found money like this for **487 nonprofits: $3,977,248.02**. One group holds $1,551,911 (39%), and the other 486 share $2,425,337.

**Owed won Best Education & Social Impact at [BUILD 4 ALL](https://devpost.com/software/owed-j7934s).**

**Why I built it:** California is holding [more than $15 billion](https://patch.com/california/across-ca/ca-has-15-billion-unclaimed-property-could-some-it-be-yours) in unclaimed property, some for food banks and children's hospitals, so I tested whether one person with a laptop could check every nonprofit.

**AI:** Claude Code wrote this event's app code, Codex some tests; no AI runs the matching or money math. **Before this competition:** I built Owed Dec 5–12, 2026 for BUILD 4 ALL: State-to-IRS matching with proof and free claim steps. **Built for this competition (from Dec 17, 2026):** offer checker, letter scanner and reply writer, claim packet, money check-up, Chrome extension, money-loss page, fresh data, new accuracy checks, research page, Oklahoma, more Spanish pages.

### Try it in 60 seconds
![demo](https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/07-core-action.gif)
*Type "Somis", get the claim kit.*
1. **Check a finder's offer** (made-up): https://owed-ashen.vercel.app/check?amount=1314.20&org=770039617&fee=25&upfront=1&ex=1
2. **Print a claim packet:** https://owed-ashen.vercel.app/check/packet?org=770039617
3. **Where money gets lost:** https://owed-ashen.vercel.app/insights
4. **Chrome extension:** https://owed-ashen.vercel.app/extension shows a group's money on ProPublica

### Results
**Almost every AI-checked match was right, but the total is a floor.**

| What | Result |
|---|---|
| Confirmed money the State holds | **$3,977,248.02** for **487** groups (the State file I used, Dec 16, 2026). $753,010.61 has a claim started |
| Accuracy | **100 of 100 right, 0 wrong** (two AI reviewers, not a person); 95% range 96.3% to 100%. After a bug fix, three checks: 0 wrong in 287 decided pairs (98.7% to 100%), 3 unsure. A newer 300-pair check (152 rechecked): 298 right, 1 wrong, 1 unsure |
| Plain name search | Exact legal names find 375 of Owed's 487 groups (84.0% of the dollars); Owed adds 112. Name search returns 2,330 more properties, but 284 hit a wrong group or shared name (most others unchecked, not proven wrong) |
| Floor | Confirmed holds only about 17% of the real matches I can find in my first check (303 pairs, 3.5% to 23.5%); a bigger second check (1,873 pairs) found about 20% (13% to 25%). AI reviewers, 95% ranges |
| Second state, Oklahoma | $387,614.27 for 165 groups; one hospital holds 70% of it; 99 of 100 pairs right, 0 wrong, 1 unsure (95% range 94.6% to 99.8%). "Reported", not "unclaimed" (its file has no claim status) |


**Judge's map:** **Creativity:** https://owed-ashen.vercel.app/check, https://owed-ashen.vercel.app/research. **Execution:** https://owed-ashen.vercel.app/method. **Practical Impact:** https://owed-ashen.vercel.app/check/packet?org=770039617. **Presentation:** https://youtu.be/pB50a5Devnc


## Creativity & Innovation
![verdict](https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/02-check-verdict.png)
*25% up front? Owed says "Stop."*

**Owed answers a finder's offer with "Stop", "Be careful" or "Nothing I checked breaks the rules".** `/check` takes the amount, fee and warning signs; the 10% cap is [Code of Civil Procedure §1582](https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf). Never pay anyone to claim.

![insights](https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/04-insights.png)
*Lost money by kind, with counts.*

## Execution & Functionality
**A second computer, with the State's Dec 23 file, found the same 487 groups and $3,977,248.02** (https://github.com/Vedu-2011/owed/blob/gf/docs/gf/REPRODUCE-MINI.md).
- **Fresh data:** IRS list posted Dec 8, 2026; State rows new since Dec 2 hold $168,848.71 for 33 groups.

![research](https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/05-proof.png)
*Free paper, CSVs, codebook.*

## Practical Impact & Relevance
**Half the groups are owed $1,450 or less.** The State [mails a notice](https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf) to the last known address, easy to miss. 52% of nonprofits surveyed had three months of cash or less ([Nonprofit Finance Fund, 2025](https://nff.org/wp-content/uploads/NFF-2025-Survey-Executive-Summary-1.pdf)).

![found](https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/06-found-money.png)
*Money found, claim kit ready.*

## Presentation & Clarity
**A script fills most numbers from the repo's own files.**

## What experts told me, and what I changed
**John V. Orth (UNC Law, emeritus; quoted with permission): the state "should handle their unclaimed property the same way it handles unclaimed property belonging to anyone."** He did not review Owed; nothing here is an endorsement. I added a law note.

## The plain limit
**A match can be wrong.** Reviewers saw only names and addresses, which my rule also uses. Only the State decides who gets paid. "Up to $397,724.80 in fees" is a ceiling (every group pays 10%), not money anyone saved. **For learning and checking only. Not financial or legal advice.** California only. No native speaker has read the Spanish.

**Similar work.** Owed is not the first. [ca-unclaimed-nonprofits](https://github.com/zaydmulani09/ca-unclaimed-nonprofits) reports $14.2 million with a looser rule: name plus ZIP or city. Owed needs name, city, and ZIP or street. [New York State](https://ag.ny.gov/press-release/2026/attorney-general-james-and-comptroller-dinapoli-encourage-charities-and) searched its list for charities.

## Disclosure
**Pre-existing work:** Owed from BUILD 4 ALL: https://devpost.com/software/owed-j7934s. **New for this event:** "Built for this competition" list (git, after Dec 17, 5:30 PM PT; https://github.com/Vedu-2011/owed/blob/gf/docs/gf/DISCLOSURE.md).
**AI help:** Claude Code (Anthropic) wrote the app code for this event from my plans. Codex (OpenAI) wrote some of the Chrome extension's tests and reviewed code and claims; earlier, in BUILD 4 ALL, it wrote part of the matcher and data code. Claude chat and Claude Code helped me plan and draft text. Blind Claude reviewers (not a person) labeled pairs. I recorded the voiceover. **I made myself:** the idea, the rules, the safety wording.
**Third party:** public State and IRS files; "Built with" tools.

-----

## 5. Built with (24 tags; type each and press Enter)
```
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, MiniSearch, GSAP, Lenis, three.js, React Three Fiber, drei, Lucide, qrcode, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis, Chrome Extensions, Claude Code, Codex
```
Proof each one is really used: Next.js (package.json next 16.5) · React (package.json react 19.3) · TypeScript (package.json typescript 5) · Tailwind CSS (package.json tailwindcss 4.3) · shadcn/ui (package.json shadcn; app/globals.css imports shadcn/tailwind.css) · Zod (package.json zod 4; lib/schema/) · MiniSearch (package.json minisearch; lib/ui/search.ts) · GSAP (package.json gsap; lib/motion/) · Lenis (package.json lenis; lib/motion/run-home.ts) · three.js (package.json three; components/three/) · React Three Fiber (package.json @react-three/fiber; components/three/CheckScene.tsx) · drei (package.json @react-three/drei; components/three/CheckScene.tsx) · Lucide (package.json lucide-react; components/org/CopyMessage.tsx) · qrcode (package.json qrcode; lib/ui/qr.ts) · DuckDB (pipeline/load/controller.ts) · Parquet (pipeline/orgs/load.mts) · Vitest (package.json vitest 5) · Playwright (package.json @playwright/test) · axe-core (package.json @axe-core/playwright) · Vercel (hosts owed-ashen.vercel.app) · Upstash Redis (package.json @upstash/redis; lib/notus/redis.ts) · Chrome Extensions (extension/ (load unpacked)) · Claude Code (wrote the app code from my plans (disclosed)) · Codex (tests/extension/; docs/gf/CODEX-EXT-REVIEW.md (disclosed)).

## 6. "Try it out" links
- Live site: https://owed-ashen.vercel.app
- Code repo: https://github.com/Vedu-2011/owed (public)
- Video (2:30 or less): https://youtu.be/pB50a5Devnc

## 7. Video demo link
```
https://youtu.be/pB50a5Devnc
```

## 8. Image gallery (13 files, upload in this order; paste each caption under its image)
Do not upload docs/gf/gallery/ (old raw screenshots) or docs/gf/writeup/ (those are inside the About text).

| # | File | Caption |
|---|---|---|
| 1 | docs/gf/gallery-cards/01-hook.png | California is holding $3,977,248.02 for 487 nonprofits (Confirmed matches only). $753,010.61 of it already has a claim started, says the State's file. Half of them are owed $1,450 or less. One group holds $1,551,911 (39%). Without it: $2,425,337 for 486 groups. Owed finds the money, checks finder offers and shows how to claim it for free. |
| 2 | docs/gf/gallery-cards/02-how-it-works.png | How it works. The State's file (3,938,391 rows, 3,397,770 distinct properties, because one property can list several owners) is matched to the IRS list of 205,183 California nonprofits. 61,369,488 name pairs are scored by plain code, and only matches with proof are called Confirmed. Then Owed shows the free way to claim. |
| 3 | docs/gf/gallery-cards/03-before-after.png | I built Owed Dec 5–12, 2026 for BUILD 4 ALL ($3,674,775.50 for 469 groups in the State file I used then, Dec 2, 2026; 581 tests). For this competition I added the offer checker, the letter scanner and reply writer, the Chrome extension, the claim packet, the money check-up, the "where money gets lost" page, the "who is left behind" study, Oklahoma, fresh data ($3,977,248.02 for 487 groups in the State file I used, Dec 16, 2026) and more tests (1,918 in total now). |
| 4 | docs/gf/gallery-cards/04-offer-checker.png | The offer checker. A finder asks for 25% of $1,314.20. California caps finder fees at 10%, so the most they may take is $131.42. The checker uses plain rules with sources and no AI. |
| 5 | docs/gf/gallery-cards/05-extension.png | The Chrome extension. Owed shows up where treasurers already look: on a ProPublica Nonprofit Explorer page for a California group, a card says how much the State is holding, who reported it, the date of the State file I used, and gives a "Make my claim kit" button. It also adds the 10% finder-fee warning to State Controller search results. It's free with no sign-up, makes no network calls, needs no extra permissions and runs on four sites only. It isn't in the Chrome Web Store yet, so you load it unpacked. Picture: the real ProPublica page for one matched group. |
| 6 | docs/gf/gallery-cards/06-reply-writer.png | The reply writer (on "Is this offer fair?"). After a bad offer, Owed writes a short, polite "no thank you" that cites the 10% cap and asks for the State property ID. You copy it and send it yourself. The text is fixed, there's no AI, and nothing leaves the browser. |
| 7 | docs/gf/gallery-cards/07-claim-packet.png | The claim packet (/check/packet). One printable page for a group: each payment with its State ID and who sent it, the total ($1,314.20 for this group), the most a finder could take ($131.42), and the free steps on the State's site. |
| 8 | docs/gf/gallery-cards/08-checkup.png | The money check-up (/checkup) for treasurers. Seven yes / no / not sure questions turn into a short to-do list, each tip with a number from the State's file and a source. English and Spanish, no AI, nothing stored. |
| 9 | docs/gf/gallery-cards/09-phone.png | Every page is built for a 375-pixel phone screen. Here is the offer checker on a phone: the verdict says the fee is over California's 10% limit and shows what you keep if you claim it yourself ($1,314.20). A treasurer can check an offer while the finder is still on the line. |
| 10 | docs/gf/gallery-cards/10-where-lost.png | Where the money gets lost. One single commission payment ($1,528,861.15, to one group) is 38.4% of Confirmed dollars. The most common kind is Accounts Payable: 149 payments, $540,099. Companies reported this money to the State; the State has it now. The top 10 companies reported 62.5% (range 41.4% to 83.0%), and 25.1% came from companies whose kind I could not tell from the name. |
| 11 | docs/gf/gallery-cards/11-left-behind.png | Who is left behind. Of 205,183 California nonprofits, big ones (income of 50 million dollars or more) are far more likely to have Confirmed money (6.1%) than groups reporting no income (0.11%). Adjusted odds ratio 22 (range 13 to 37). I used only the State's $500-and-up file, so smaller payments are not counted. These numbers show a pattern, but they don't show a cause. |
| 12 | docs/gf/gallery-cards/12-accuracy-recall.png | How accurate it is, and how much it misses. Two AI reviewers (not a person) called 100 of 100 new matches right (95% range 96.3% to 100%). But the Confirmed list holds only about 17% of the real matches I can find in my first check (95% range 3.5% to 23.5%); a bigger second check (1,873 pairs) found about 20% (13% to 25%). So the headline is a floor. The 287 decided pairs with 0 wrong = 147 + 100 + 40 from three checks; the 3 of 150 not counted were "Can't tell", not wrong. A newer 300-pair check, also by two AI reviewers (152 of the pairs had been checked before): 298 right, 1 wrong, 1 unsure. |
| 13 | docs/gf/gallery-cards/13-oklahoma.png | A second state (/ok). The same code ran on Oklahoma's file: $387,614.27 in Confirmed matches for 165 groups. One hospital holds 70% of it. A blind check found 99 right, 0 wrong and 1 unsure out of 100. Oklahoma's file has no claim status, so the page says "reported", and it is never added to the California number. |

## 9. Prize picks (submission form)
Best Practical Impact and Best Innovation.
1st, 2nd and 3rd place are judged from every entry. Most Secure Build is not picked on Devpost (see "Before you paste" #4).

## 10. Disclosure (the rules ask for pre-existing work, AI help and third-party resources)
Already inside the About text (last section). If the form has its own boxes, paste these:

**Pre-existing work / what is new:**
```
Pre-existing work: Owed from BUILD 4 ALL: https://devpost.com/software/owed-j7934s. New for this event: "Built for this competition" list (git, after Dec 17, 5:30 PM PT; https://github.com/Vedu-2011/owed/blob/gf/docs/gf/DISCLOSURE.md).
AI help: Claude Code (Anthropic) wrote the app code for this event from my plans. Codex (OpenAI) wrote some of the Chrome extension's tests and reviewed code and claims; earlier, in BUILD 4 ALL, it wrote part of the matcher and data code. Claude chat and Claude Code helped me plan and draft text. Blind Claude reviewers (not a person) labeled pairs. I recorded the voiceover. I made myself: the idea, the rules, the safety wording.
Third party: public State and IRS files; "Built with" tools.
```

**AI disclosure box:**
```
Claude Code (Anthropic) wrote the app code for this event from my plans. Codex (OpenAI) wrote some of the Chrome extension's tests and reviewed code and claims; earlier, in BUILD 4 ALL, it wrote part of the matcher and data code. Claude chat and Claude Code helped me plan and draft text. Two blind Claude reviewers labeled name pairs in the accuracy checks (not a person). No AI in the matcher, the money math or the offer checker; the site makes no AI call. I recorded the video voiceover myself; there is no AI voice.
```

## 11. Checks (run when this file was made)
- scripts/gf/total-check.mjs: PASS — All places PASS
- scripts/video/script-check.mjs: PASS — ALL PASS
- Links (not fetched; run with --check-links):

| Status | Link |
|---|---|
| not run | https://devpost.com/software/owed-j7934s |
| not run | https://patch.com/california/across-ca/ca-has-15-billion-unclaimed-property-could-some-it-be-yours |
| not run | https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/07-core-action.gif |
| not run | https://owed-ashen.vercel.app/check?amount=1314.20&org=770039617&fee=25&upfront=1&ex=1 |
| not run | https://owed-ashen.vercel.app/check/packet?org=770039617 |
| not run | https://owed-ashen.vercel.app/insights |
| not run | https://owed-ashen.vercel.app/extension |
| not run | https://owed-ashen.vercel.app/check |
| not run | https://owed-ashen.vercel.app/research |
| not run | https://owed-ashen.vercel.app/method |
| not run | https://youtu.be/pB50a5Devnc |
| not run | https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/02-check-verdict.png |
| not run | https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf |
| not run | https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/04-insights.png |
| not run | https://github.com/Vedu-2011/owed/blob/gf/docs/gf/REPRODUCE-MINI.md |
| not run | https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/05-proof.png |
| not run | https://nff.org/wp-content/uploads/NFF-2025-Survey-Executive-Summary-1.pdf |
| not run | https://raw.githubusercontent.com/Vedu-2011/owed/gf/docs/gf/writeup/06-found-money.png |
| not run | https://github.com/zaydmulani09/ca-unclaimed-nonprofits |
| not run | https://ag.ny.gov/press-release/2026/attorney-general-james-and-comptroller-dinapoli-encourage-charities-and |
| not run | https://github.com/Vedu-2011/owed/blob/gf/docs/gf/DISCLOSURE.md |
| not run | https://owed-ashen.vercel.app |
| not run | https://github.com/Vedu-2011/owed |
| not run | https://global-fintech-2026.devpost.com/ |

## 12. Read top to bottom as a judge
gf10 job 190, Dec 23, 2026. I read the pack top to bottom as a judge would, with the live event page (rules, prizes, criteria) open.

**Good as is**
- Tagline opens with the real number (58 characters, under 60) and names the group and the problem. The first lines name the target prize (Best Practical Impact, a real prize on the live page), one real group, its $1,314.20 and the try-it links.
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
- (Also "Before you paste" #3.) Production (owed-ashen.vercel.app) still runs an older build than the `gf` branch, with some older wording (listed in docs/gf/CLAIMS-AUDIT.md, "Production"; re-read Dec 23 by gf10 job 050). Judges will click the live site, so the planned merge + deploy should land before submitting. This job does not deploy.
- Pictures and doc links point to the `gf` branch on GitHub. Keep that branch until judging ends (Dec 30), or re-run this script with BRANCH = "main" after the merge.
- Gate fixes (gfm1 job 600, Dec 23): the AI help sentence is the same in DISCLOSURE.md, the About text and the AI box (docs/gf/fill.ts copies it); "Try it" has the Chrome extension; the bigger recall check leads; the Oklahoma row says one hospital holds 70% of the money.
- The plain name search comparison is now a row in the Results table (Dec 23), from analysis/baseline/results.json.
