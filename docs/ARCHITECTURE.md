# Owed — architecture (BUILD 4 ALL)
LOCKED by Vedhanth on Nov 25, 2026 ("lock both"). Written by the planner the same day.
NO CODE before Sat Dec 5, 2026, 9:00 AM PT. This is a plan, not a start.

## One line
California is holding lost money that belongs to thousands of charities and PTAs. Owed finds it for every one of
them, shows the proof, and walks them through claiming it — for free.

## What a judge sees in 60 seconds
1. Home page: "$___ found for ___ charities and PTAs." Code counts it from the State Controller's file, shows the
   file's date, and counts only the surest matches.
2. They type a charity, a PTA, a booster club or a town. They see what it is owed: each amount, who handed it to the
   state, when, the state's own ID for it, a plain "why we think this is you" line, and three steps to claim it on
   the Controller's own site.
3. `/how`: type any two names and watch the computer tidy them, compare them and decide. This is the "Connection to
   Computer Science" piece — it teaches fuzzy matching to a ten-year-old.
4. `/method`: the data and its dates, the test of the matcher with every miss listed, the limits, every tool credited.
Video line: "$___ found for ___ charities. ___ claims started since launch." The last blank is shown only if the
weekly file lets us see claims (to be confirmed on Dec 5). If it is 0, the video says 0.

## Why this is new, and what already exists (checked Nov 24–25, 2026; links in docs/SOURCES.md)
- Devpost has finders for PEOPLE (Unclaimed.ai, Kinnest Caregiver, Homing, Unclaimed@USC). None matches a whole
  state's charities in bulk.
- CBS News checked three kinds of California charity by hand in 2026. New York's Attorney General and Comptroller
  announced a state-run match for about 4,000 New York nonprofits on Nov 23, 2026.
- Since 2020 California sends unclaimed money back to government agencies and school districts by itself. So Owed is
  about charities, PTAs and booster clubs — NOT school districts. Never pitch "money owed to schools".
- Say all of this plainly on the Devpost page. Never write "first ever".

## The one rule of the design
AI proposes. Code decides. A validator proves. When we can't tell, we say "can't tell".
Money totals are added up by code only. The AI never touches a number and never decides a match alone.

## How it works
| # | Stage | Folder | What it does | Paid? |
|---|---|---|---|---|
| 1 | Load | `pipeline/load` | DuckDB on the MacBook reads the Controller's CSV into Parquet. Start with the "$500 and up" file (smallest, matters most), then widen. Read the header first: the download page documents no columns | no |
| 2 | Charities | `pipeline/orgs` | The IRS list for California → every tax-exempt organization: name, second name line, street, city, ZIP, EIN, type code | no |
| 3 | Tidy | `engine/normalize` | Code cleans names: case, punctuation, short forms (ASSN, FNDN, CTR, ELEM, PTA / PTSA / PTO), word order | no |
| 4 | Pair up | `engine/block` | Code pairs records that share a ZIP or a city AND a strong name word, so we never compare everything with everything | no |
| 5 | Score | `engine/score` | Code scores how alike the names are and how alike the addresses are | no |
| 6 | AI second look | `engine/judge` | Gray-zone pairs only: a small Claude model sees both records and answers same / different / can't tell, with a reason | yes, small |
| 7 | Decide | `engine/decide` | Code sets the tier. An AI "same" only counts with an independent anchor (same ZIP or same street number) | no |
| 8 | Publish | `scripts/build-public-data.ts` | Small JSON per organization, town and county. Organizations only — never a person | no |
| 9 | Site | `app/` | Search, organization page, town and county pages, `/how`, `/method`, Spanish | no |
| 10 | Watch | `pipeline/watch` | The file is refreshed every Thursday. Which matched properties now show a claim, or are gone? | no |

### Tiers (code decides)
- **Confirmed** — tidied names are equal (or differ only by a listed short form) AND the street or the ZIP matches.
  Only Confirmed counts in the headline number.
- **Likely** — strong name score AND same city. Shown on the organization's page, labelled "likely".
- **Can't tell** — everything else. Never counted. Shown only as "possible — check it yourself on the state site".

### People are never shown
Most rows in the Controller's file are private people. A row is kept only if it pairs with an organization from the
IRS list. Everything else is dropped at load and never published. A "care of" person inside an owner field is cut.

## Data contracts (`lib/schema/index.ts`, Zod; the lead owns the file)
```ts
Org       { ein: string; name: string; altName: string | null
            street: string; city: string; zip: string; county: string | null
            kind: 'pta' | 'school_support' | 'food' | 'health' | 'youth' | 'faith' | 'other' }  // set by code from the IRS type code

Property  { id: string                    // the Controller's own ID for the property
            ownerName: string; ownerStreet: string | null; ownerCity: string | null; ownerZip: string | null
            amount: number | null          // cash reported, in dollars; null for shares or a deposit box
            type: string; holder: string; reportedOn: string | null
            claimState: 'none' | 'pending' | 'paid' | 'unknown' }

Match     { ein: string; propertyId: string; tier: 'confirmed' | 'likely' | 'cant_tell'
            nameScore: number; addressScore: number
            why: string[]                  // plain reasons: "same ZIP", "PTA short form", ...
            aiUsed: boolean
            checks: { anchor: boolean; notAPerson: boolean; orgListed: boolean } }

OrgResult { org: Org; properties: Property[]; matches: Match[]
            totalConfirmed: number; totalLikely: number; fileDate: string }
```
`Property` fields are mapped from the real file header on Dec 5. A field the file doesn't have becomes null, and the
handoff says so. Don't invent a column.

## Who owns which folder
| Lane | Owns |
|---|---|
| claude (lead, home folder) | `app/` `components/` `lib/schema/` `lib/ui/` `messages/` `public-data/sample/` `tests/ui/` + shared files (package.json, lockfile, configs) |
| codex | `engine/` (normalize, block, score, judge, decide) `bench/` `scripts/` `tests/engine/` `public-data/live/orgs/` `public-data/live/index.json` |
| claude-b | `pipeline/` (load, orgs, watch) `tests/pipeline/` `public-data/live/places/` `docs/DATA-NOTES.md` |
Raw files and Parquet stay on the MacBook in one shared `DATA_DIR` (in .gitignore), never in the repo.

## Money
AI budget for this app: $5. Only stage 6 spends, only on gray-zone pairs, with a ledger and a hard stop in code.
Tests replay recorded answers and spend nothing. Everything else is free: both data files are free downloads.

## The bench (the honest test)
300 pairs drawn at random across score ranges BEFORE tuning. Vedhanth labels each: same / different / can't tell.
100 "dev", 200 "frozen". Target: Confirmed is right at least 98 times in 100 on the frozen set. `/method` shows the
score and every miss. Builders never write labels.

## Pages
`/` headline + search · `/org/[ein]` · `/place/[slug]` (town and county totals) · `/how` (the interactive matcher) ·
`/method` · `/claim` (the three steps, in plain words). English and Spanish. Phone-first, light pages that load on a
slow connection, no login, keyboard and screen-reader friendly, sixth-grade reading level, no thin gray hairline
borders. Every page says: "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone
to claim."

## How it scores on the BUILD 4 ALL rubric
| Points | Where they come from |
|---|---|
| Impact 30 | Real dollars for groups that serve kids and neighborhoods; one number; a clear next step |
| Creativity 20 | Bulk match for a whole state's charities; proof shown for every match; the `/how` explainer |
| Connection to CS 15 | `/how` teaches how a computer decides two names are the same; `/method` explains the pipeline simply |
| Working demo 15 | The video shows search → proof → claim steps on the live site |
| Accessibility 10 | Free, no login, phone-first, light, Spanish, screen reader, plain words |
| Presentation 10 | One story, under 3 minutes, his own voice unless he chooses an AI voice |

## Day plan (Sat Dec 5, 9:00 AM → submit Sat Dec 12 by 2:00 PM)
| Day | claude (lead) | codex | claude-b |
|---|---|---|---|
| Sat Dec 5 | Repo, skeleton, contracts, made-up sample data, live URL; then home + org page | normalize, block, score on made-up pairs with tests | Download the "$500 and up" file and the IRS list; read headers; load; first counts; `docs/DATA-NOTES.md` |
| Sun Dec 6 | Org page with proof lines; search | First real matches for one county; draw 300 pairs for labelling | Full file load; town and county totals |
| Mon Dec 7 | Place pages; `/claim` | Tiers; AI second look with the budget guard | Statewide run with the engine; publish |
| Tue Dec 8 | `/how` interactive matcher | Fixes from real data | `/method` data; Spanish strings |
| Wed Dec 9 | Accessibility pass; Spanish | Tune on dev labels only; score the frozen set | Watch step ready for Thursday |
| Thu Dec 10 | Polish; feature freeze at night | Publish the bench on `/method` | Thursday file refresh → "claims started" |
| Fri Dec 11 | Video help, Devpost text check against the code | Careful review of everything | Credits list complete |
| Sat Dec 12 | Submit by 2:00 PM after Vedhanth's OK; tag; freeze `main` | — | — |
Vedhanth is on his Pixel Forge game until Dec 8, 1:30 AM. Dec 5–7 tasks must not wait for him. He labels the 300
pairs on Dec 8–9. The planner writes one prompt per lane per day, starting with the day-1 prompts on Dec 4.

## Risks, and what we do about each
| Risk | Answer |
|---|---|
| The file has no address columns | Confirmed then needs an exact tidied name AND the same city; say so on `/method` |
| The full file is too big for a first day | Start with "$500 and up"; widen by band |
| Wrong matches | Conservative tiers, the bench, "why we think this is you" on every match, a "not us" button |
| A person slips through | Organization-only filter at load, a test for it, and a reviewer pass on a random 200 published rows |
| The total looks small | Publish the true number. Add the count of organizations and the biggest categories |
| "It's another unclaimed-money app" | Lead with charities in bulk, proof per match, and `/how` |

## Out of scope
People · school districts and other government agencies (the state already returns their money) · filing claims for
anyone · contacting any organization · other states.
