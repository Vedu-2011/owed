# Ideas — how PaperBot was picked (planner, Nov 24, 2026)
Score 1–5 each. The table is from the planner's research report (Nov 24). The planner then checked Devpost by hand
and lowered PaperBot's "Novel" score from 4 to 3 after finding PencilLoop (see below).

| Idea | Pain | Wow | Novel | Build | Number | Fit | Total |
|---|---|---|---|---|---|---|---|
| **PaperBot** — paper-drawn programs → phone → robot; smallest fix; class mode; proven AI levels | 5 | 5 | 3 | 3 | 4 | 5 | **25** |
| ChartSpeak — chart photo → checked data table + sound for blind students (runner-up) | 3 | 4 | 4 | 4 | 3 | 4 | 22 |
| Aid-letter decoder + appeal letter | 5 | 3 | 1 | 4 | 5 | 3 | 21 |
| Family notice decoder (school letters → home language + calendar) | 4 | 3 | 2 | 4 | 3 | 4 | 20 |
| Accessibility fix swarm (axe before/after) | 3 | 4 | 1 | 3 | 4 | 4 | 19 |
| Home recall finder | 4 | 3 | 1 | 4 | 4 | 3 | 19 |
| Handwritten math → first wrong line | 4 | 3 | 2 | 3 | 3 | 3 | 18 |
| Scratch auto-debugger | 4 | 3 | 2 | 3 | 2 | 4 | 18 |
| Civic agenda agent | 3 | 4 | 3 | 2 | 2 | 3 | 17 |
| Benefits finder | 3 | 2 | 1 | 4 | 4 | 3 | 17 |
| Elevator-outage transit routing | 2 | 3 | 3 | 3 | 2 | 3 | 16 |
| In-browser captions / sign | 3 | 4 | 1 | 2 | 2 | 3 | 15 |

## Why PaperBot for BUILD 4 ALL
- The organizer (CS4ALL) teaches coding to elementary kids in volunteer-run clubs. This is a tool for exactly that.
- It matches the rubric word for word: CS education (15), and Accessibility as they define it — cost, language,
  ability, devices, internet (10).
- The video shows something physical: a pencil drawing turns into a moving robot.

## Similar projects (checked by the planner in the logged-in Devpost browser, Nov 24)
- Devpost search "paper programming photo robot kids" → **PencilLoop** (posted Nov 23, 2026, for #BuildHybridAI 2026).
  Kids write a text plan on paper; Gemini reads the photo into blocks; a simulator runs "Pip" the robot; AI clue;
  offline-first; English + Indonesian. Its own page says accuracy was measured on 20 synthetic plans.
- Devpost searches "unplugged coding paper", "draw code on paper camera unplugged coding",
  "handwritten arrows worksheet scan robot maze" → nothing close.
- Name check: "PaperBot.io" (trading bots) exists on Devpost → choose a different final name.
- Older, from the research report: Tern (2007), Osmo Coding (2016), Code.org Graph Paper Programming.
- Lots of late-2026 projects read paper with AI and then check it (Tickmark, Faultline, PaperPatch…). "AI reads,
  code checks" alone is no longer fresh. Our fresh parts are listed in ARCHITECTURE.md → "Honest novelty note".

## What won IceHacks (Nov 2026) — the same crowd will be at GenHacks
Second Look (mine) plus: HalfTime (reads jail court papers, proves each fact), Septris (trained a sepsis model),
BlindSpot (AI analyst that tests every finding), Dialess (AI makes the phone call for you, live), SuuS (voice agent
that uses your phone for you), Tallyn (voice counter for small shops), Sherlog (on-call investigator that proves its
answer on 252 real outages), SecondLook (recall checker for secondhand listings).
Pattern: AI does a real job for a specific group of people, proves its answer, and quotes a number from real cases.

---

## Round 4 — Nov 24, 11:20 PM PT (planner). PaperBot is REJECTED (PencilLoop look-alike). Nothing below is locked.

Vedhanth's bar: must SOUND impressive to judges, no piggybacking, API spend <= $20, hardware <= $30 (optional),
two different apps (BUILD 4 ALL = one week; GenHacks = a month, more ambitious, can start now).

### Proposed pair (waiting for "lock")
1. **GenHacks — "Fine Print" (working title).** AI reads every public school handbook in California and shows
   the exact sentence that conflicts with state law, next to the law text. First rules: recess cannot be taken
   away as punishment (Ed Code 49056, K-6, since 2024-25); no suspension for "willful defiance" (SB 274, K-12,
   since Jul 1 2024); then pupil fees, lunch shaming, start times (SB 328), required translations (Ed Code 48985).
   - Proof there are hits: one web search on Nov 24 found three California handbooks dated after the ban that
     still list losing recess as a consequence (Mesa Union 2025-26; Vencil Brown, Roseville 2024-25; Language
     Academy of Sacramento 2026-27). Treat as "appears to conflict" until a human reads the full page.
   - Look-alikes: Devpost searches "student handbook", "school handbook law", "school dress code",
     "student rights", "school policy compliance", "recess", "handbook audit" -> nothing close.
     Closest elsewhere: New York Focus built an AI crawler over 678 NY districts for a story on AI policies;
     UC Nutrition Policy Institute got an NIH grant (Oct 2026) to study the recess law from bell schedules
     (minutes, not punishments); Arizona's private-postsecondary board uses Gemini internally to check school
     policies against statutes.
2. **BUILD 4 ALL — "Owed" (working title).** Match every record in California's unclaimed-property file against
   every charity and PTA in the state (IRS public list); show each one what it is owed and how to claim.
   - Data: State Controller publishes the whole database as CSV and invites outreach.
   - Look-alikes: Devpost has finders for PEOPLE (Unclaimed.ai, Kinnest Caregiver, Homing, Unclaimed@USC);
     none does the bulk charity match. CBS (2026) hand-checked three kinds of charity; New York's AG and
     Comptroller announced a hand match for ~4,000 NY nonprofits (~$10.8M) on Nov 23, 2026.
   - Do NOT pitch it as "money owed to school districts": since 2020 the Controller auto-returns money to
     government agencies and school districts. Charities + PTAs + boosters only. Organizations only, never people.

### Killed in this round (already exists — do not re-research)
- Recalled / banned baby gear in secondhand listings -> SecondLook (IceHacks winner), Pull Signal, Recall Watch,
  Recall Radar, Recall Reach, Lullabuy, SafeState, RecallCheck (all on Devpost).
- "AI breaks math records" (covering designs) -> La Jolla tables froze Mar 2026; many people and AI agents
  uploaded hundreds of new records to coveringrepository.com in Oct 2026.
- Drug-shortage early warning -> RUNWAY prototype, MaaTRx (U of T), NRC Canada paper.
- Street speed / traffic study from a phone video -> SpeedCam AI, AI Traffic Count, Road Count, CountFlow;
  Devpost CrossSafe.
- Prop 28 arts-money tracker -> EdSource published the district database Oct 27, 2026.
- Few-shot "any word, any language" voice switch on ESP32 -> open-source repos + papers exist.
- Variable-star discovery -> AAVSO caps new submitters and is wary of AI-written entries (weak outcome).
- Earlier rounds: lip-reading, wildfire evacuation sim, tutorial-rot fixer, school-water lookup,
  nursing-home early warning, Wrong Key, Dimension Detective (Vedhanth: "not impressive").

### Sources opened for this round
- Recess law: https://www.kqed.org/news/11965268/californias-k-8-students-guaranteed-outdoor-time-with-new-recess-law
  · https://www.procopio.com/new-california-recess-rules/ · https://www.cde.ca.gov/fg/it/sb291letter.asp
- SB 274: https://content.acsa.org/new-law-effectively-ends-willful-defiance-school-suspensions-for-all-grades/
- Handbooks: https://mesaschool.org/wp-content/uploads/2025/11/2025-26-Mesa-Union-Student_Parent-Handbook-Google-Docs-1.pdf
  · https://brown.rcsdk8.org/sites/main/files/24-25_brown_student-parent_guidebook.pdf
  · https://d16k74nzx9emoe.cloudfront.net/739a7753-11ea-42e0-9d49-1c9231d73f9b/26.27%20Handbook%20ENGv2.pdf
- NY Focus crawler: https://highlandscurrent.org/2026/10/13/most-school-districts-dont-have-ai-policies/
- UC recess study: https://ucanr.edu/blog/nutrition-policy-institute-news/article/npi-awarded-national-institutes-health-grant-evaluate
- Unclaimed property CSV: https://sco.ca.gov/upd_download_property_records.html
- CBS charities: https://www.cbsnews.com/news/california-unclaimed-property-state-owes-charities-money/
- NY nonprofits: https://www.fingerlakes1.com/2026/11/23/new-york-finds-10-8-million-in-unclaimed-funds-that-may-belong-to-nonprofits/
- Auto-return to agencies: https://www.sco.ca.gov/upd_claim_filinginstr_government.html

## LOCKED — Nov 25, 2026, 10:08 AM PT (Vedhanth: "lock both")
- BUILD 4 ALL = **Owed**. Plan: docs/ARCHITECTURE.md + docs/SETUP.md. Code starts Sat Dec 5, 9:00 AM PT, not before.
- GenHacks = the handbook checker, now called **By the Book** ("Fine Print" was already taken twice on Devpost).
  It lives in ~/Hackathons/GenHacks and started building on Nov 25.
