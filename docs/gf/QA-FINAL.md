# QA-FINAL: last gate before the Dec 24 production deploy

Commit tested: **f58cea7d704136dd1196ef31b64cc1f6ba7aa251** (tip of `gf`, Dec 23, 2026, 8:27 PM PT). Tested on the Mac mini.
It has the new letter reader (c568d48), the review fixes and gf10's final cards and thumbnail. No app code was changed by this check.

## Verdict: **GO** for f58cea7
I did not deploy. Deploy this commit, or a later tip that adds only this report.

## Checks (local production build, `OWED_DATA=live`, load about 25 to 205 on 8 cores)

| Check | Result |
|---|---|
| typecheck, `next build` | PASS |
| vitest, full | PASS after a rerun: 106 files, 1,919 passed, 2 skipped. In the full run, 1,909 passed and 10 failed on time only (load about 180): six hit the 5-second limit, four were speed tests. All 6 files passed when rerun alone, unchanged. The site and card 3 say 1,918; one test skipped in that count ran here |
| Playwright `tests/ui` | PASS: 154, 1 skipped (PTA short form: no group in the data fits) |
| Playwright `tests/check` | PASS: 69 |
| Playwright `tests/method` | PASS: 9 |
| Playwright `tests/a11y` config | PASS: 69 |
| axe on `/`, `/es`, `/check`, `/org/770039617`, `/method` at 390 and 1440 | PASS: 0 violations of any level, 0 console errors, no sideways scroll |
| `scripts/gf/total-check.mjs` | PASS. Its live-site part reads production, not this build |
| `scripts/live-headline-check.mjs` on this build | PASS: 62 lines, 0 FAIL |

## Letter reader
Run on 22b765c. The letter code is the same in f58cea7.

| Letters | Result |
|---|---|
| 345 scam letters | PASS: 0 get through silently. 29 get a Stop at once, 316 get a question |
| 110 honest letters (104 different) | PASS: 0 get a Stop. All 110 get a question, and answering "No" to all never ends in a Stop |

No site text or write-up line says honest letters pass straight through or get "ok" at once, so nothing needed fixing.
One line is loose, not wrong: the box says "Then I fill in the checker below" and does not mention the question. Optional: "I may ask you a question first. Then I fill in the checker below."

## Content

| Check | Result |
|---|---|
| "[VEDHANTH", "[YOUTUBE", TODO, lorem | PASS: none in site text or this event's write-ups. Only old QA docs, tests and scripts have them |
| "a person labeled" | PASS: only in old audit docs, quoted as a past mistake |
| "churches" | **NOT MET: left in 3 places** (home, `/method`, `/research`), see Open 1 |
| "small" about the groups | **NOT MET: left in 2 places** on `/research`, see Open 1. None in the pack or cards. The uploaded video and its script say "a small church" (known, cannot change) |
| Recall leads with about 17% | PASS: write-ups, README, paper, card 12, home, `/es`, `/method`, `/research`. About 20% comes second where it appears |
| https://youtu.be/pB50a5Devnc in the pack | PASS |
| README "No emails or phone numbers" line | PASS: gone. It says "No personal emails or phone numbers" |

## "Try it in 60 seconds"
All 4 steps pass in English and Spanish at 390 and 1440: 16 of 16, no console errors.
The offer page shows the $131.42 cap and the $1,182.78 the group keeps. The packet shows State ID 958044643 and $1,314.20. The extension zip downloads. I did not install it.

## What looks different: production now → this build
I compared 24 pages (11 in both languages, plus `/explore` and `/how`) at 390 and 1440. Changes that show only after a click come from the code, not from pictures.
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
- `/es/insights`: the same payment name, also in the first green box. "Saldo a favor – cuentas por cobrar" → "Saldo a favor del grupo en una cuenta". "Quiénes guardan más" → "Quiénes tenían más". "No le pague a un buscador" → "No le pague a nadie para que recupere el dinero".
- Small fixes in the help lines on the home page, the ZIP search and the "tell a group" message, such as "No es seguro" → "No hay certeza de que sean suyos".
- `/es/method`, `/es/research` and `/es/extension`: the same changes as English. The street-rule line in `/es/method` now says "de forma confiable", not "sin error".

Pictures, production left and this build right: `~/Hackathons/_coord/design/owed-qa-final/SIDE-*.png` on the Mac mini. The letter reader is `SIDE-letter-<en or es>-<390 or 1440>-<0 fair, 1 over the limit, 2 scam>.png`.
They were taken on 22b765c. The only site change after that is the test count on `/method` (1,485 → 1,918).

## Open (does not block the deploy)
1. **Words the job wanted gone.** I left them because this job allows copy fixes only for the letter reader. None is false, and none is about one named group. Planner decides.
   - Home, "why this matters": "churches, clinics, youth groups..." (`lib/ui/home-strings.ts:168`, Spanish "iglesias" at :275). Fix: "faith groups" and "grupos de fe".
   - `/research`, inside a closed fold: "mostly small Form 990-N filers and churches" (`lib/ui/research-lab-strings.ts:72`, Spanish :135). Fix: "mostly Form 990-N filers and faith groups".
   - `/research`: "so no small group can be picked out" (`lib/ui/research-strings.ts:168`, Spanish :294). Fix: "so no single group can be picked out".
   - `/method`: "Two councils of churches with almost the same name". It describes a real wrong match, so I would keep it.
2. **Gallery card 5 is out of date.** Its text says "who holds it" and its picture says "held by". The extension now says "sent to the State by". Retake the picture, and change the words on the card and in its caption (`docs/gf/GALLERY-CARDS.md:20`, `docs/gf/DEVPOST-FINAL-PACK.md:120`). This is for the Devpost upload, not the site. The two pictures on the site's `/extension` page (`public/extension/ext-1` and `ext-2`) also still say "held by", in production too. Retake them at the same time.
3. Two stale planner notes in the pack (not in the text to paste): line 185 says the tagline is 58 characters, but it is 60. Line 201 says the bigger recall check leads, but 17% does.

## Not run
Real phone, Safari, Firefox, a screen reader, installing the extension, and a native Spanish read.

## Review
A fresh Claude reviewer read this report against the logs, page texts and code (temporary rule instead of Codex). It found no blocker. It found wording I had missed, the old card 5 and pages I had not listed. All are now above.
