# Owed

> Written for BUILD 4 ALL (Dec 12, 2026). Numbers refreshed Dec 17, 2026 from the Dec 16 State file and the Dec 7 IRS list (public-data/live).

California is holding unclaimed money for nonprofits. Most of those nonprofits are small, and nobody tells them.
Owed reads the State's whole unclaimed-property list, checks it against every California nonprofit the IRS lists,
and shows each group what the State is holding, with the proof, in plain words. Claiming is free.

**Live site:** <LIVE URL>

![Owed home page](docs/gallery/devpost/01-home-desktop.png)

## The numbers

These come from `public-data/live/` (State file dated 2026-12-02, IRS list dated 2026-11-10). They are the numbers
on the home page, and only the surest matches ("Confirmed") are counted, with each State property counted once.

- 3,397,770 State properties read (file dated Dec 16, 2026), checked against 205,183 IRS organizations (dated Dec 7, 2026).
- $3,977,248.02 waiting for 487 groups. Half of those groups are owed less than $1,450.
- 61,369,488 name pairs compared (a short list per name, not every pair).
- 0 private people published.

Full write-up and where each number comes from: [docs/DEVPOST.md](docs/DEVPOST.md), [docs/DATA-NOTES.md](docs/DATA-NOTES.md).

## How it works

1. **Load.** Two public files: the State Controller's ["$500 and up" unclaimed property download](https://sco.ca.gov/upd_download_property_records.html)
   and the IRS [California exempt-organizations list](https://www.irs.gov/pub/irs-soi/eo_ca.csv).
   A State row is kept only if the owner name looks like an organization. Everything else is thrown away at load time.
2. **Match.** Plain code, no AI. Clean the names, build a short list of possible partners per name (blocking), score name
   and address, then set a tier: Confirmed, Likely, or Can't tell. Rules are in [docs/MATCHING-SPEC.md](docs/MATCHING-SPEC.md).
3. **Check for people.** A second pass holds back any group whose name looks like a person's name.
4. **Publish.** Each group, town and county becomes a small JSON file under `public-data/live/`, validated with Zod,
   so pages are static and light.
5. **Site.** Next.js (App Router) + React + Tailwind. English and Spanish on the home, group, claim and method pages.

The same input gives the same output: I ran the whole match twice and the two outputs were identical.

## Run it

```bash
npm ci
npm run dev            # http://localhost:3000, uses made-up sample data, no downloads needed
```

Sample mode uses invented names in `public-data/sample/`. For the real data:

```bash
OWED_DATA=live npm run dev
```

`public-data/live/` is already in the repo. To rebuild it from scratch you need the two public files above
(State ZIP and IRS CSV), a `DATA_DIR` folder outside the repo for the raw files, and the scripts in `pipeline/` and
`scripts/` (load, orgs, match, publish). See [docs/DATA-NOTES.md](docs/DATA-NOTES.md) and [docs/ORGS-NOTES.md](docs/ORGS-NOTES.md).

The "this is not us" button needs Upstash Redis (`KV_REST_API_URL`, `KV_REST_API_TOKEN`). Without them the button hides.

## Tests

```bash
npm run typecheck
npm test                       # vitest: engine, data files, pages' data
npx playwright test            # browser tests, including axe accessibility checks
npm run audit                  # scans the published data for anything that looks like a private person
```

The tests read the real data files and check that totals add up and that no email, phone number or person's name is in them.

## Privacy rules

- Organizations only. A private person's row is never kept, shown or committed.
- "Care of" parts of names are cut off. Raw State data stays outside the repo.
- No emails or phone numbers anywhere. Sample data is made up.
- Every page says: "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim."

## Limits

- Strict on purpose. A smaller number I can defend beats a bigger one I can't. Weaker matches are not counted.
- The 300-pair accuracy test was labeled by two blind Claude reviewers, not a person. Details in docs/DATA-NOTES.md.
- Spanish pages were written with AI help and have not had a native-speaker check.

## Built by Vedhanth

I built Owed solo for BUILD 4 ALL (Dec 5 to 12, 2026): the matching rules, the data contracts, the pages and the tests.
AI coding tools wrote code from my plans: Claude Code (Anthropic) and Codex (OpenAI), with Claude in a planning chat.
Every library, data source and tool is listed in [docs/CREDITS.md](docs/CREDITS.md). Sources for every statistic are in
[docs/SOURCES.md](docs/SOURCES.md).
