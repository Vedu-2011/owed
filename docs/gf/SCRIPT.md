# SCRIPT — Owed for Global FinTech (DRAFT 1, gf4, Dec 17, 2026)

Limit: 2:30 spoken. Voice: AI voiceover is allowed by the rules (no rule against it). **Vedhanth must OK the AI voice first** (he
re-recorded his own for DSH because the AI voice sounded bad). The video must say "voiceover is AI" if one is used.
"I", not "we". Numbers are `{{placeholders}}` filled from the data files (see DEVPOST.md map). Pace: about 150 words a minute, so
the spoken part is **295 words (about 2:00), leaving room for pauses and demo moments**. `[IF SHIPS]` lines are cut if the part is not built.

## Spoken script (295 words, ≈2:00 at 150 wpm, plus pauses)

**[0:00] Hook (home page, the one dollar figure)**
California is holding {{totals.confirmed.dollarsRounded}} for small nonprofits. Most of them don't know. And some of the people who say they'll help get it back take a cut.

**[0:12] What it is**
I'm a high school student. I built Owed. It finds the money, shows the proof, and checks if a finder's offer is fair.

**[0:22] Before / new (title card, 6 seconds)**
Owed started in an earlier hackathon, BUILD 4 ALL. This video is about what I built new for this one.

**[0:30] Part 1 — where money gets lost (/insights)**
First: where does nonprofit money get lost? I grouped every confirmed dollar by kind of property and by who holds it. {{insights.topPropertyType.label}} is the biggest, and it is {{insights.topPropertyType.share}} of the dollars, so I show counts next to dollars. Banks and payroll and vendor checks matter too. At the bottom, a short list for treasurers: how to stop this happening.

**[1:00] Part 2 — Is this offer fair? (/check)**
Second: the offer checker. A finder wrote to this group and wants {{demo.offer.feePct}} percent. California law says a finder can take at most ten percent, and can't charge anything before the claim is approved. I type the offer in. [pause] Too high. It shows the law, and what the group keeps. If the offer asks for a bank login, it says walk away.

**[1:35] Same offer, a real group (group page)**
On a real group's page, {{example.group.cash}} means the most a finder can take is {{example.group.capDollars}}. Claiming yourself is free on the State's site. Never pay anyone to claim.

**[1:50] Fresh data [IF SHIPS]**
I also re-ran the match on the State's newer file. {{insights.newSince.newGroups}} groups are new since December second. [IF NOT: "The State's newest file is {{insights.fileDate}}."]

**[2:00] How it's built + honest limits**
The matching and the money math are plain code. No AI decides anything. AI helped me write the code, and AI reviewers, not a person, checked my accuracy samples. This is for learning and checking only, not financial or legal advice.

**[2:20] Close**
Check the group. Check the offer. Keep what's yours.

## Shot list (one row per shot; screenshots at 1920×1080, phone shots at 375)
| Time | Screen | Notes |
|---|---|---|
| 0:00–0:12 | Home page, headline figure large | The number must be the live one, with the file date visible (Dec 2 or Dec 16). |
| 0:12–0:22 | Home, search box typing a group name | Use a group already on the site. No private person. |
| 0:22–0:30 | Title card: "Before: Owed (BUILD 4 ALL, Dec 5–12) / New: Dec 17 on" | Text from DISCLOSURE.md. |
| 0:30–1:00 | `/insights`: type chart, holder kind, top holders, "stop this happening" list | `[PAGE]` gf1/gf2. Zoom on the "other" bar to show it is honest. |
| 1:00–1:35 | `/check`: fill the 3 sample offers: fair / over the cap / bank login | `[PAGE]` gf3. Show the quoted law line and the "what you keep" figure. |
| 1:35–1:50 | A group page, the per-group cap line | Phone view at 375. |
| 1:50–2:00 | `/insights` "new since" line `[IF SHIPS]` | Else the file-date line on /method. |
| 2:00–2:20 | /method accuracy block, then the footer limits line | Show "AI reviewers, not a person". |
| 2:20–2:30 | Home page, the safety line "Owed is not the State..." | End card: live URL. |

## Rules for the final cut
- Every number on screen and spoken must equal the data file the day of recording. Re-read the script against `public-data/live/*.json` and `insights.json`.
- Say "up to" for finder fees. Never say "saved" or "will save".
- Do not say "first". A similar GitHub data project exists (docs/gf/JUDGES.md).
- Do not show any private person's name. Keep the Spanish page as a 3-second cutaway only if it ships `[IF SHIPS]`.
- Count the words after filling placeholders: stay at or under 360 spoken words (now 295).
- Captions on (accessibility criterion of the old event, still good manners).
- Recording is Vedhanth's call: AI voice or his own. Ask first.
