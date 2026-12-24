# Judge Q&A: the 25 hardest questions

*Owed, Global FinTech Innovation Challenge. Written Dec 23, 2026 by an AI builder (Claude Code) as a draft for Vedhanth to read, change and send. Every number comes from a file in this repo or an official page. For learning and checking only. Not financial or legal advice.*

**How to use this**
- For a Devpost comment or an email: copy the answer, change any word that doesn't sound like you, send. The "Source" line is for you, or for a judge who asks "where is that from?".
- All California numbers are from the State's Dec 16, 2026 file (the State replaces it every Thursday) and the IRS list posted Dec 8, 2026. If the data is refreshed, check them again.
- If a question isn't here and you don't know: "I don't know. Here is how I would check." is a good answer.
- **FIX-BEFORE-FREEZE** means the honest answer shows a weak spot that can still be fixed before Thu Dec 24, 8 PM PT.

## Fix before the freeze (ranked)

| # | Fix | Why a judge would care | Who | Time (guess) | Question |
|---|---|---|---|---|---|
| 1 | **DONE Dec 23.** Name Codex in the AI disclosure. Claude Code wrote the app code for this event. Codex wrote some of the Chrome extension's tests (`tests/extension/`, brought in by commit 799edd7) and reviewed code and claims (`docs/gf/CODEX-EXT-REVIEW.md`, fixes in 799edd7; a gallery-card review, fixes in 0031cad). In BUILD 4 ALL it also wrote part of the matcher and data code. DISCLOSURE.md, the About text and the AI box now carry one sentence that `docs/gf/fill.ts` copies. | The rules ask for AI help to be disclosed, and the repo is public, so a judge can see it. | Write-up lane | 10 min | Q23 |
| 2 | **Upload DONE Dec 23.** Video **v5** (`owed-gf-v5.mp4`, 2:17) is on YouTube, unlisted: https://youtu.be/pB50a5Devnc. It says "the 25% offer is made up" on screen. The final pack has the link. Checked in the video frames (v5 file, sound off): the label comes on at about 8 s, while the caption "a finder just offered" is still up, and stays through the fee check. | The church is real and the offer isn't. Without the label it looks like an invented event. | Done | 0 min | Q13 |
| 3 | **DONE Dec 23.** Put the name-search comparison in the write-up: "An exact legal-name search finds 375 of the 487 groups. Owed finds 112 more." Then delete the old `TODO(baseline)` note in DEVPOST.template.md. It says the results don't exist, and they do. | "Why not just search by name?" is the first technical question, and the write-up doesn't answer it. | Write-up lane | 20 min | Q6 |
| 4 | Hand-check 50 random Confirmed pairs (names, city, ZIP: same / different / can't tell). Publish the result, good or bad. | Every accuracy label today is from AI. | **Vedhanth** labels; a builder draws the 50 and adds up | 30 min | Q3 |
| 5 | **DONE Dec 23.** In the write-up, change "it finds small nonprofits' money" to "it finds nonprofits' money, often small amounts". | The list includes a big hospital, Kaiser and USC. | Write-up lane | 5 min | Q2 |
| 6 | **CLOSED Dec 23 (job 630), the other way round.** 17% leads everywhere, because the recorded video says it. Say: "about 17% in my first check; a bigger second check found about 20% (13% to 25%)". | The video can't be re-recorded, and the write-up, site and video must agree. | Write-up lane | 10 min | Q4 |
| 7 | **DONE Dec 23.** Add to the Oklahoma row: "one hospital holds 70% of it". | California's big payment was disclosed there and Oklahoma's wasn't. | Write-up lane | 5 min | Q17 |
| 8 | **DONE Dec 23.** Change "Half of the groups are owed less than $1,450" to "$1,450 or less". | 243 of 487 are under $1,450. That is just short of half. | Write-up lane | 2 min | Q1 |
| 9 | Ask one real treasurer to try Owed for 5 minutes and write down what confused them. | Nobody outside the project is shown using it. | **Vedhanth** | 15 min | Q10 |
| 10 | Ask a fluent Spanish speaker to read the home, check and claim pages. | No native speaker has read them. | **Vedhanth** | 20 min of their time | Q22 |
| 11 | In `analysis/REPORT.md`, "The people check removed 26 organizations" should be explained or fixed. `public-data/live/pipeline.json` says 21 groups were held back. My reading: 26 also counts groups left out because they have no cash amount. | Two different numbers for the same check. | Numbers lane | 10 min | Q19 |

Write-up fixes go in `docs/gf/DEVPOST-TOP.template.md` and `docs/gf/DEVPOST.template.md`, then `node docs/gf/fill.ts`, then `node scripts/gf/final-pack.mjs --check-links` (it builds the pack that gets pasted). Never edit the filled files by hand.

---

## The number and the accuracy

### 1. Is the $3.98 million real, or is it one big payment?
It is what the State's own file lists, but it is top-heavy. One hospital has $1,551,911.13 of the $3,977,248.02, about 39%. Without it, it's $2,425,336.89 for 486 groups. The middle group is owed $1,450, so I think that says more about a typical group on my list than the total does.

Source: `public-data/live/download/groups.csv` (El Camino Hospital; median) · `public-data/live/insights.json` (totals).

### 2. You say "small nonprofits". Isn't your list full of big ones?
Some are big. The list has a large hospital, Kaiser and USC, and the matching rule is the same for every group. Big groups also show up more: 6.1% of groups with $50 million or more in income have Confirmed money, against 0.11% of groups with no income on their latest return. So I say "nonprofits", not "small nonprofits". What is small is most of the amounts: half the groups are owed $1,450 or less, and 297 of the 487 are owed under $2,000.

Source: `public-data/live/download/groups.csv` · `analysis/REPORT.md` and `public-data/live/research/left-behind.json` (6.1%, 0.11%) · `docs/gf/PAPER.md` section 5 (297 of 487) · `public-data/live/insights.json` (median $1,450).

### 3. AI wrote the code and AI checked the matches. Why should I trust your accuracy?
**FIX-BEFORE-FREEZE** (fix 4)

That's the weakest part of my checking. Two AI reviewers, who saw only the names, city and ZIP, found 0 wrong in the 287 Confirmed pairs they could decide, and couldn't tell on 3 more. A newer check of 300 pairs found 298 right, 1 wrong and 1 they couldn't tell. But they are the same kind of AI, so they can make the same mistake together, and no person has checked the labels. You can check for yourself: each group page puts the State's record for its top match next to the IRS record.

Source: `docs/VALIDATION.md` sections 1 and 2 (147 + 100 + 40 = 287; 3 can't tell) · `analysis/accuracy-300/REPORT.md` (300 pairs, 152 of them in earlier checks, so never add it to the 287). *If fix 4 gets done, add the result here, whatever it is.*

### 4. You find only about 17% of the real matches. Isn't that bad?
It is low, and I picked that trade on purpose. Confirmed held about 17% of the real matches I could find in my first check; a bigger second check found about 20% (13% to 25%). Telling a church it has money that belongs to someone else is worse than saying "can't tell". So the total is a floor, and "no result" on Owed never means nothing is owed.

Source: the first check (303 counted pairs, 95% range 3.5% to 23.5%) is in `docs/VALIDATION.md` section 3. The bigger second check is `analysis/recall-v2/REPORT.md` (1,873 pairs in the counted groups). Two blind AI reviewers did both. Both count matches, not dollars.

### 5. Could you find more without getting more wrong?
Probably. I tested a looser rule (nearly the same name and the same city, but a different ZIP), and the AI reviewers called 50 of 50 sampled pairs right. It would add 91 properties worth $934,459.25. I didn't add it to the total, because one unchecked property is about a third of that money and I want a person to check it first.

Source: `analysis/recall-variant/REPORT.md` (rule V1; 50 of 50 has a 95% range of 92.9% to 100%).

### 6. Why not just search the names? What does your matcher add?
I tested that: an exact search on each group's legal name finds 375 of my 487 groups and 84.0% of the dollars. Owed finds the other 112 groups, worth $418,599.31, mostly where one side has "Inc" or "The" and the other doesn't. The plain search also returns 2,330 more properties that Owed did not confirm, and for 284 of those it picked the wrong group or several groups share the name. Most of the rest are unchecked, and some are probably real.

Source: `analysis/baseline/REPORT.md` (short answer, sections 1 and 2) · `analysis/baseline/results.json`.

### 7. What was the worst mistake you found in your own work?
My first test got only 11 of 13 Confirmed pairs right. Money that belonged to a university was matched to a student group that lists the university's name in its IRS record. I added a rule for that, then drew a new random test, and it had 147 right, 0 wrong and 3 "can't tell". I still show the bad result.

Source: `docs/VALIDATION.md` section 2 (checks 2 and 3) · `docs/DATA-NOTES.md` (the campus-name bug) · `docs/gf/PAPER.md` section 4.

### 8. Can someone else get the same answer?
The code, the rules and the results are public. I had an AI agent run it again on a second computer with the State's Dec 23 file, and it got the same 782 properties, 487 groups and $3,977,248.02. It wasn't a perfect rerun, because the State had already replaced the Dec 16 file. That's why I call it "same totals on a newer file".

Source: `docs/gf/REPRODUCE-MINI.md` · code: https://github.com/Vedu-2011/owed.

## Why it matters

### 9. Why only nonprofits? Doesn't the law treat everyone the same?
I'm not saying the law treats them differently. John V. Orth, an emeritus law professor at the University of North Carolina, told me the State "should handle their unclaimed property the same way it handles unclaimed property belonging to anyone." Nonprofits were my choice of who to help. They also have a public IRS list with names and addresses, which makes a careful match possible.

Source: `docs/gf/FEEDBACK.md` (email of Dec 22, 2026; quoting is allowed). **This is one professor's general view, not a check of California law or of Owed. Never call it an endorsement.**

### 10. Has anyone actually gotten money back because of Owed?
**FIX-BEFORE-FREEZE** (fix 9: this can show a real user, not money back)

Not that I know of. Owed is new, and the State can take up to 180 days to decide a claim. I can show the matches, the proof and the claim steps, but I can't claim a result I don't have. The next real test is watching treasurers use it.

Source: `docs/SOURCES.md` (ClaimIt FAQ; Code of Civil Procedure §1540: up to 180 days). *If a treasurer tries it, add what they said, with their permission.*

### 11. California already has a free search. Why does anyone need this?
The State's site works if you already think to look. Owed goes the other way: it checked 205,183 California nonprofits against the State's file, so a group can see its match and the proof. The claim itself still happens on the State's free site. Owed gets the group ready for it and checks any finder's offer first.

Source: `public-data/live/stats.json` (205,183) · `docs/CLAIM.md` (claim steps) · `docs/SOURCES.md` (ClaimIt: searching and claiming is always free).

### 12. Is this really fintech?
I think so. A finder's fee is a financial contract, and Owed checks it against the law in exact cents. It says what the group keeps if it signs and what it keeps if it claims alone. The rest is matching financial records and showing how sure the match is.

Source: `lib/check/rules.ts` (the fee math) · `lib/check/sources.ts` (the law behind each finding).

## Finders and the law

### 13. Did a finder really offer that church 25%?
**DONE Dec 23** (fix 2: v5 is uploaded, with the "made up" label on screen)

No. The church and its $1,314.20 are real, from the State's file. The 25% offer is an example I made up to show the checker. California's cap on that amount is $131.42, so a 25% fee of $328.55 would be $197.13 too much.

Source: `public-data/live/download/groups.csv` (Somis Christian Community Church) · 10% cap: `docs/SOURCES.md`, Code of Civil Procedure §1582 · the offer: `docs/gf/DEVPOST.md`, which already says "made-up example".

### 14. Are you saying finders are scammers?
No. Finders are legal in California, but the fee can't be more than 10% of the money recovered, and they can't make you pay before the claim is approved. Owed says when a fee is inside the cap, and it also says you can claim for free yourself. The strong warnings are for things like an up-front fee or pretending to be the State.

Source: Code of Civil Procedure §1582 in the State Controller's law book (https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf) · FTC alert of Mar 30, 2026 and the Investigator Handbook, both in `docs/SOURCES.md`. The cap has an exception for county probated estates.

### 15. Does Owed save nonprofits $397,724.80?
No. That is a ceiling. It's what finders could take if every group on my list hired one at the full 10%, and most never would. I haven't measured any savings.

Source: 10% of $3,977,248.02 in `public-data/live/stats.json` · `docs/gf/PAPER.md` section 6.

### 16. Are you giving legal advice? What if a match is wrong?
No, it's for learning and checking only, and Owed never files a claim or takes money. A match means the name, city and address details agree. It doesn't prove the group owns the money. The State decides that, and only the real owner is allowed to claim.

Source: `docs/VALIDATION.md` section 2 ("how to read it") · `docs/CLAIM.md` (Code of Civil Procedure §1540: who may file).

### 17. Does this work outside California?
I tried one more state, Oklahoma, and found $387,614.27 for 165 groups, with one hospital holding 70% of it. AI reviewers called 99 of 100 pairs right and couldn't tell on 1. Oklahoma's file doesn't say if money was already claimed, so I call it "reported" and never add it to California's total. Each new state needs its own file, its own rules and its own check.

Source: `public-data/live/ok/insights.json` and `public-data/live/ok/orgs/` (Newman Memorial Hospital, $271,794.46) · `docs/VALIDATION.md` section 2. I haven't verified Oklahoma's finder-fee rule, so I don't state one.

## Privacy and safety

### 18. Didn't you just make a target list for scammers?
It's a fair worry. The State already publishes these names and amounts for anyone to download, only the owner may file a claim, and the State asks for papers. What Owed adds is the other side: the group sees the money too, learns that claiming is free, and can check an offer. A scammer could still read my site, so the warnings matter.

Source: `docs/SOURCES.md` (the State's download page; Code of Civil Procedure §1540) · `docs/CLAIM.md` (papers).

### 19. What about private people in the State's file?
I built Owed to leave them out. Rows that look like a person's name are dropped when the file loads, and a second check held back 21 groups whose names look like a person. A scan of the published files found 0 emails, 0 phone numbers and 0 names that look like a person. It's a rule-based check, so if one slips through I want to hear about it and take it down.

Source: `docs/SECURITY.md` (people check) · `docs/gf/PAPER.md` section 2 (21 groups).

### 20. What happens to the letter I paste into the checker?
The letter is read in your own browser by plain rules. It isn't sent or saved, and no AI reads it. If you then press the button to check the offer, only the amount, the fee, the warning signs and the group's ID go to the site, in the page address. No outside security expert has reviewed Owed.

Source: `components/check/LetterScanner.tsx` and `lib/check/letter.ts` · `docs/SECURITY.md`.

## The build

### 21. What is new since BUILD 4 ALL?
The matcher, search, group pages, claim steps and map are from BUILD 4 ALL (Dec 5–12), where Owed won Best Education & Social Impact. Since Dec 17 I added the offer checker, the letter scanner and reply writer, the claim packet, the money check-up, a Chrome extension, the research pages and Oklahoma. I also moved to a newer State file and ran new accuracy and recall checks. I list old and new separately so nobody has to guess.

Source: `docs/gf/DISCLOSURE.md` · https://devpost.com/software/owed-j7934s.

### 22. Has a Spanish speaker checked the Spanish pages?
**FIX-BEFORE-FREEZE** (fix 10)

No native speaker has read them yet, and the write-up says so. They cover the checker and the claim steps too, so a mistake there would matter. If you see something wrong, tell me and I'll fix it.

Source: `docs/gf/DEVPOST-LONG.md` (limits). *If someone reads them, change this answer.*

### 23. AI wrote the code. So what did you do?
Claude Code wrote the app code for this event from my plans. Codex wrote some of the Chrome extension's tests and reviewed code and claims; earlier, in BUILD 4 ALL, it wrote part of the matcher and data code. Claude chat and Claude Code helped me plan and draft text. The idea, the matching rules, what to show, what to hold back and the safety wording were my decisions. There is no AI in the matcher, the money math or the offer checker, so the same input gives the same answer. The voice in the video is mine.

Source: `docs/gf/DISCLOSURE.md` ("AI help", "What I made myself") · `docs/gf/CODEX-EXT-REVIEW.md`. *Before judging, practice explaining one match out loud with no notes: same name, same city, same ZIP or street, nothing that disagrees, and one clear best group.*

## What's next

### 24. Could this be a business?
Maybe, but not by taking a share of the money, because then Owed would be acting like a finder. It costs $0 to run right now, and it has no income and no customers. One idea is to keep it free for nonprofits and have a state office, a community foundation or an accounting tool pay for the matching. I haven't asked any of them yet, so it's only an idea.

Source: `docs/gf/DISCLOSURE.md` (site makes no AI call and costs $0 to run). The possible payers are an idea, not a finding.

### 25. What would you do next?
First, have people check a sample of matches, starting with the looser ZIP rule. Second, get matches in front of the groups themselves. New York is already sending letters to more than 4,000 charities about roughly $10.8 million, so a state can do this. Third, read more of the file: I only used properties of about $500 and up, and my first filter skips some names that look like nonprofits.

Source: `docs/SOURCES.md` (FingerLakes1, Nov 23, 2026) · `docs/DATA-NOTES.md` (the $500-and-up file) · `analysis/baseline/REPORT.md` section 3 (rows Owed never reads).

---

## Two more that may come up

**Why did you build this?** I read that California is holding more than $15 billion in unclaimed property, some of it for food banks and children's hospitals. I wondered if one person with a laptop could check it for every nonprofit in the state. So I built Owed. Source: the "Why I built it" line in `docs/gf/DEVPOST-TOP.template.md` · `docs/SOURCES.md` (the State's $15 billion, Patch, Mar 2026).

**Are you the first to do this?** No. Another public project matched California's file to nonprofits on Nov 16, 2026 (https://github.com/zaydmulani09/ca-unclaimed-nonprofits). It has data and a write-up but no app. It reports $14.2M for 5,055 groups because it counts the same name plus the same ZIP or city, on payments of $100 and up. Owed needs the name, the city, and the ZIP or street to agree, and reads only the State's "$500 and up" file, so its total is smaller and probably too low. New York State ran its own search in November 2026: more than 4,000 groups, about $10.8 million (https://ag.ny.gov/press-release/2026/attorney-general-james-and-comptroller-dinapoli-encourage-charities-and). CBS News also reported on charities in this file in 2026. Source: `docs/SOURCES.md`.

## Never say
- "Nonprofits lost $3.98 million" or "never claimed it". The State still holds it, and $753,010.61 (135 properties) already has a claim started (`public-data/live/download/confirmed.csv`, status "pending").
- "100% accurate". Say "0 wrong in 287 decided pairs, then 1 wrong in a newer check of 300, all checked by AI reviewers".
- "Saved" or "recovered" any amount.
- That Owed is the first to do this.
- That Professor Orth, or any expert, reviewed or supports Owed.
