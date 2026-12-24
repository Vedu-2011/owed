# QA-FINAL: last gate before the Dec 24 production deploy (second run)

Commit tested: **1e3681953eb4b2897e99e8b0218bb80bf3be5323** (tip of `gf`, Dec 24, 2026, 11:29 AM PT). Tested on the Mac mini.
Jobs 250 (write-up pictures) and 260 (new opening and tagline) are both in it. Nothing from the rejected winner-pattern look is in it.
Since the Dec 23 GO (f58cea7), only write-ups, their pictures, two picture scripts and docs tests changed. No app code changed.

## Verdict: **GO** for 1e36819
One check fails, `total-check`. It is the script that is out of date, not a wrong number (Open 1). It does not touch the site.
I did not deploy. Deploy this commit, or a later tip that adds only this report. Job 255 (voice pass) comes later and is not covered.

## Checks (local production build, `OWED_DATA=live`, load about 44 to 98 on 8 cores)

| Check | Result |
|---|---|
| typecheck, `next build` | PASS. The build prints 4 Turbopack warnings about file tracing (such as `components/method/credits.ts:57`). That code is unchanged since the Dec 23 GO |
| vitest, full, in two halves | PASS after a rerun: 106 files, 1,920 passed, 3 skipped. In the full run 1 failed, a speed limit (3.2 s, limit 3 s) at a load of about 94. Alone at that load it failed again (3.6 s). It passed unchanged once the load fell (272 of 272). It needs about 0.8 s of processor time |
| Playwright `tests/ui` | PASS: 154, 1 skipped |
| Playwright `tests/check` | PASS: 69 |
| Playwright `tests/method` | PASS: 9 |
| Playwright `tests/a11y` config | PASS: 69 |
| axe on `/`, `/es`, `/check`, `/org/770039617`, `/method` at 390 and 1440 | PASS: 0 violations of any level, 0 console errors, no sideways scroll |
| `scripts/gf/total-check.mjs` | **FAIL: 1 of 9 places**, the write-up opener. See Open 1. Its live-site part reads production, not this build |
| `scripts/live-headline-check.mjs` on this build | PASS: 62 lines, 0 FAIL |

## Letter reader (run on 1e36819)

| Letters | Result |
|---|---|
| 345 scam letters | PASS: 0 get through silently. 29 get a Stop at once, 316 get a question |
| 110 honest letters (104 different) | PASS: 0 get a Stop. All 110 get a question, and answering "No" to all never ends in a Stop |

No site text or write-up line says honest letters pass straight through or get "ok" at once, so nothing needed fixing.
One line is loose, not wrong: the box says "Then I fill in the checker below" and does not mention the question.

## Content

| Check | Result |
|---|---|
| "[VEDHANTH", "[YOUTUBE", TODO, lorem | PASS: none in site text or this event's write-ups. Elsewhere only old QA and planning docs and the scripts that look for them |
| "a person labeled" | PASS: only in old audit and QA docs |
| "churches" | **NOT MET**: still on home, `/method` and `/research`, see Open 2. None in the pack |
| "small" about the groups | **NOT MET**: still in 2 places on `/research`, see Open 2. None in the pack |
| Recall leads with about 17% | PASS: write-ups, README and card 12. About 20% comes second |
| https://youtu.be/pB50a5Devnc in the pack | PASS |
| README "No emails or phone numbers" line | PASS: gone. It says "No personal emails or phone numbers" |
| Write-up pictures | PASS: the 5 pictures the pack uses load from GitHub, and all 7 in the folder match this commit. I opened 6 of the 7 (not the claim packet) and saw nothing wrong |

## "Try it in 60 seconds"
All 4 steps pass in English and Spanish at 390 and 1440: 16 of 16, no console errors.
The offer page shows the $131.42 cap and the $1,182.78 the group keeps. The packet shows State ID 958044643 and $1,314.20. The extension zip downloads. I did not install it.

## What looks different: production now → this build
I took new pictures of both sites on Dec 24 and compared 24 pages (11 in both languages, plus `/explore` and `/how`) at 390 and 1440. Changes that show only after a click come from the code, not from pictures.
Not compared by picture: `/places`, `/place/...`, `/ok` and its group pages, `/es/explore`, the notice pages.

**No new colors, fonts or layout seen, except the letter reader's question box.** All other changes are wording. Some new lines wrap differently, so the content below moves by up to 70 px.

**No visible change, pixel for pixel, at both sizes:** English `/check` (before a letter is pasted), the Try-it offer page, `/org/770039617`, `/insights`, `/claim`, `/checkup` (before any answers), `/check/packet`, `/explore`, `/how`.

**Letter reader on `/check` and `/es/check`, after a letter is read**
- New amber box with a question and two answers, "Yes, or I'm not sure" and "No". The verdict button waits for the answer.
- Phrases it is unsure about are marked amber.
- New line before the verdict button: "This does not mean the letter is safe."
- Two new messages, for a number or a part of the letter it can't read.

**Other places people can see**
- The checker now reads amounts typed as `12.400,00` or `12 400`.
- Extension card on ProPublica: "held by" → "sent to the State by", in both languages.
- `/checkup` results: "held by banks and payment apps" → "sent to the State by banks and payment apps". Same for insurance companies.
- The keyboard "skip to content" link now shows above the menu bar.

**English wording**
- Home: "Tell a small group it is owed" → "Tell a group it is owed". "Small groups like these" → "Groups owed amounts like these". "A few of the small ones" → "A few near the middle amount".
- `/method`: "IRS posted it" → "IRS file date". 888 tests → 1,918. "Why I built it" no longer says "in November 2026", and "churches" is now "children's hospitals".
- `/research`: "Small groups run on thin cash." is gone.
- `/extension`: "who holds it" → "who sent it to the State", twice. At 1440 the intro is one line longer, so the button sits 28 px lower.

**Spanish wording**
- `/es/check`: the first line now says who a finder is: "¿Una persona o empresa (un gestor) le llamó...".
- The word for a finder is now "gestor", not "buscador", on every page that uses it.
- `/es`: the same "small" fixes as English. "Cuentas por pagar" → "Pagos pendientes que le debían al grupo".
- `/es/insights`: the same payment name, also in the first green box. "Saldo a favor – cuentas por cobrar" → "Saldo a favor del grupo en una cuenta". "Quiénes guardan más" → "Quiénes tenían más". "Quién lo tiene" → "Quién lo tenía". "Los que más guardan" → "Los que tenían más". "No le pague a un buscador" → "No le pague a nadie para que recupere el dinero".
- `/es`: "quién lo guarda" → "quién lo tenía". On `/es` and `/es/org`, some lines about finders are rewritten, not only the one word.
- Small fixes in the help lines on the home page, the ZIP search and the "tell a group" message, such as "No es seguro" → "No hay certeza de que sean suyos".
- `/es/method`, `/es/research` and `/es/extension`: the same changes as English. The street-rule line in `/es/method` now says "de forma confiable", not "sin error".

The page text is the same as in the Dec 23 comparison, except the test count on `/method`. All 12 letter reader pictures match Dec 23 pixel for pixel.
Some tall 1440 pictures of `/method`, `/research` and home show text at a different size. That is the screenshot tool, not the site: in the live pages, every text element on `/method`, `/es/method`, `/research` and `/` whose words did not change has the same font, font size and color as production, at 390 and 1440.

Pictures: `~/Hackathons/_coord/design/owed-qa-final-2/` on the Mac mini (`prod-*`, `gf-*`, `letter-*`). Side by side from Dec 23, same look: `~/Hackathons/_coord/design/owed-qa-final/SIDE-*.png`.

## Open (does not block the deploy)
1. **`total-check` fails on the write-up opener, and the pack prints that FAIL (lines 158 and 159).** The script reads the first paragraph with a dollar sign. Job 260 made that the Somis example ($1,314.20). The total and group count, $3,977,248.02 and 487, are right and sit two paragraphs lower. Fix `scripts/gf/total-check.mjs:127` to look for the first paragraph with the total, then rebuild the pack. Not fixed here: this job commits only this report.
2. **Words the job wanted gone.** I left them because this job allows copy fixes only for the letter reader. None is false, and none is about one named group. Planner decides.
   - Home, "why this matters": "churches, clinics, youth groups..." (`lib/ui/home-strings.ts:168`, Spanish "iglesias" at :275). Fix: "faith groups" and "grupos de fe".
   - `/research`, inside a closed fold: "mostly small Form 990-N filers and churches" (`lib/ui/research-lab-strings.ts:72`, Spanish :135). Fix: "mostly Form 990-N filers and faith groups".
   - `/research`: "so no small group can be picked out" (`lib/ui/research-strings.ts:168`, Spanish :294). Fix: "so no single group can be picked out".
   - Seen and kept: "church" in the list of name words on `/method` (`components/method/pipeline-strings.ts:64`), and "Most groups are owed a small amount" on home (`lib/ui/home-strings.ts:118`), which is about the amount.
   - `/method`: "Two councils of churches with almost the same name". It describes a real wrong match, so I would keep it.
3. **Gallery card 5 is out of date.** Its text says "who holds it" and its picture says "held by". The extension now says "sent to the State by". Retake the picture, and change the words on the card and in its caption (`docs/gf/GALLERY-CARDS.md:20`, `docs/gf/DEVPOST-FINAL-PACK.md:128`). This is for the Devpost upload, not the site. The two pictures on the site's `/extension` page (`public/extension/ext-1` and `ext-2`) also still say "held by", in production too. Retake them at the same time.
4. Stale planner notes in the pack (not in the text to paste): line 194 says the tagline is 58 characters, but it is 57. Line 210 says the bigger recall check leads, but 17% does.
5. The site and card 3 say 1,918 tests. This commit has 1,920 (new write-up tests from job 250). Still true as "at least"; no change needed.

## Not run
Real phone, Safari, Firefox, a screen reader, installing the extension, and a native Spanish read.

## Review
A fresh Claude reviewer checked this report against the logs, the code and git. It found nothing that changes the GO. Its 5 wording fixes are in. It did not open the live sites or rerun the tests.
