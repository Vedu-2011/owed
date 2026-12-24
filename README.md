<!-- Made by `node docs/readme/fill-readme.ts` from docs/readme/README.template.md and the data files. Edit the template, not this file. -->
# Owed

California's State Controller is holding unclaimed money that belongs to nonprofits: forgotten refunds, uncashed checks,
commissions, insurance payouts. The State [mails a notice](https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf) (§1531(b)) to the last address on file, and that is easy to miss. Owed reads the State's whole
unclaimed-property file, matches it to every California nonprofit on the IRS list with rules a person can read, and shows
each group what the State is holding, with the proof, in plain English and Spanish. Claiming is free on the State's site.

**Winner: Best Education & Social Impact, BUILD 4 ALL (December 2026)** · [Devpost](https://devpost.com/software/owed-j7934s)

**Live site:** https://owed-ashen.vercel.app · **Research data:** https://owed-ashen.vercel.app/research

> Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.
> For learning and checking only. Not financial or legal advice. Student work, not peer reviewed.

![Owed home page](docs/gallery/devpost/01-home-desktop.png)

## Headline numbers

From `public-data/live/` (the State's Dec 16, 2026 file, IRS list posted Dec 8, 2026). Only the surest tier
("Confirmed") is added up, each State property counted once. "Likely" matches are never added in.

| What | Number |
|---|---:|
| Money in Confirmed matches | **$3,977,248.02** |
| Part of that with a claim already started, says the State's file | $753,010.61 (135 properties) |
| Part with no claim yet | $3,224,237.41 |
| Groups with a Confirmed match | **487** |
| State properties behind it | 782 |
| Half of those groups are owed this much or less | $1,450 |
| State rows read | 3,938,391 |
| IRS organizations checked | 205,183 |
| Name pairs scored (blocked, not all pairs) | 61,369,488 |
| Groups held back because the name looked like a person's | 21 |
| New groups since the Dec 2 file | 33 ($168,848.71) |
| Private people found in the published data by the privacy scan | 0 |

`tests/docs/readme-numbers.test.ts` fails if any number here stops matching the data files.

## What was built before, and what was built for Global FinTech

Owed was first built Dec 5–12, 2026 for BUILD 4 ALL. Work on the `gf` branch after Dec 17, 2026, 5:30 PM PT is new
for the Global FinTech Innovation Challenge: the "Where nonprofit money gets lost" page, the "Is this offer fair?" checker
(California's 10% finder cap), the Dec 16 State file with a "new since" count, new accuracy and recall checks, the
"Who is left behind" research page and download pack, and the paper. The full list, with commits:
[docs/gf/DISCLOSURE.md](docs/gf/DISCLOSURE.md).

## Method in 5 steps

Pipeline diagram: [docs/ARCHITECTURE-GF.md](docs/ARCHITECTURE-GF.md).

1. **Load.** The State Controller's ["$500 and up" file](https://sco.ca.gov/upd_download_property_records.html) and the
   IRS [California exempt-organizations list](https://www.irs.gov/pub/irs-soi/eo_ca.csv). A State row is kept only if
   the owner name looks like an organization; every other row is dropped at load time and never saved.
2. **Block.** Clean the names and build a short list of possible partners for each name, so only 61,369,488 pairs are
   scored instead of every pair.
3. **Score and tier.** Plain code, no AI: name and address scores set a tier, Confirmed, Likely or Can't tell.
   Confirmed needs the same cleaned-up name, the same city, and the same ZIP code or street, with nothing that
   disagrees and one clear best match. Rules: [docs/MATCHING-SPEC.md](docs/MATCHING-SPEC.md).
4. **Privacy pass.** A second check holds back any group whose name looks like a person's.
5. **Publish.** One small JSON file per group, town and county under `public-data/live/`, checked with Zod. Money is
   added up in code, in cents. The same input gives the same rows (a second run from scratch differed in 0 rows). The run key is a hash of
   the matcher code and its two input tables. From commit `ff33337`, reloading the same file with the same code and
   DuckDB version gives the same key.

## Validation

Labels come from two blind Claude reviewers, **not a person**. Samples are small. Ranges are 95% intervals.

- **Fresh Confirmed pairs:** 147 right, 0 wrong, 3 unsure (range 97.5%–100.0% for the 147 decided).
- **Newly matched pairs (Dec 16 file):** 100 of 100 right, 0 wrong (range 96.3%–100%).
- **Blind check:** 0 wrong matches in 287 decided Confirmed pairs (range 98.7%–100%): the two random draws above (147 + 100, no pair counted twice) plus the Confirmed controls mixed into the recall check. The street-rule check is a different group of pairs and is not added in. The `/method` page has a table of which check backs which claim.
- **Newest check (Dec 23, street addresses shown):** 300 Confirmed pairs: 298 right, 1 wrong, 1 unsure (range 98.1% to 99.9% of the decided pairs).
  152 of them were in earlier checks, so it is not added to the 287.
- **First test (Dec 10):** found a real bug (a university matched to a student chapter). 11 of 13
  Confirmed pairs were right then (range 57.8%–95.7%). Fixed without touching other rules.
- **Recall floor:** Confirmed holds only about **17%** of the real matches I can find in my first check (303 counted pairs, range
  3.5% to 23.5%); a bigger second check (Dec 23, 1,873 pairs) found about 20% (13% to 25%). So the headline is a floor, not an estimate of all money owed.
- **Robustness:** the total is not stable to its biggest property. Without the single largest one it drops from
  $3,977,248.02 to $2,448,386.87; without the 10 largest, to $1,933,682.58.

Full report: [public-data/live/download/VALIDATION.md](public-data/live/download/VALIDATION.md).

## Findings

Associations, not causes. Compared: the 487 groups with Confirmed money against all 205,183 California groups.

- **Big groups are far more likely to be owed money:** 6.1% of groups with $50 million+ income vs 0.11%
  of groups reporting no income (adjusted odds ratio 22 (range 13 to 37)). Partly because the file only lists payments of
  about $500 and up.
- **Older groups more, newer groups less:** ruled exempt before 1950, 0.59% (odds ratio 1.97 (range 1.36 to 2.85)); 2020 or later,
  0.04% (odds ratio 0.18 (range 0.11 to 0.29)).
- **Health care stands out:** 1.27% (odds ratio 3.0 (range 1.9 to 4.6)).
- **Where it comes from:** one single Commissions payment, $1,528,861.15 (38.4% of Confirmed dollars), is the largest
  piece, and it is most of why one holder, Elevance Health Inc, accounts for 39.2%. The top 10 of 362 holders account for
  62.5% (range 41.4% to 83.0%).
- **Finder fees:** at California's 10% cap, finders could take up to $397,724.80 of this money. Claiming yourself is free.

## Reproduce it

Exact input files (sizes and SHA-256), commit, run key and commands:
[public-data/live/download/REPRODUCE.md](public-data/live/download/REPRODUCE.md). From commit `ff33337`,
reloading the same file with the same code and DuckDB version gives the same run key. The published Dec 16 key was made before this fix, so
rerunning it should give the same rows, not the same key. Rerun on a second computer: [docs/gf/REPRODUCE-MINI.md](docs/gf/REPRODUCE-MINI.md).

You need Node 22.18 or newer. The site runs without DuckDB, but the full test suite and the data rerun need its command-line tool.
On a Mac with [Homebrew](https://brew.sh):

```bash
brew install duckdb
```

Anywhere else, with [uv](https://docs.astral.sh/uv/):

```bash
uv tool install duckdb-cli==2.0.1
```

Get the code, install, then check the code and the data (the last line scans the published data for anything that looks like a private person):

```bash
git clone https://github.com/Vedu-2011/owed.git
cd owed
npm ci
npm run typecheck && npm test
npm run audit
```

See the site at http://localhost:3000. The first command shows made-up sample data. To see the real published data
(already in the repo, nothing to download), stop it with Ctrl+C and run the second one:

```bash
npm run dev
```

```bash
OWED_DATA=live npm run dev
```

Browser tests check the real data, so leave that second command running and open another terminal in the same folder:

```bash
npx playwright install chromium
OWED_DATA=live npx playwright test
```

On Linux, use `npx playwright install --with-deps chromium` instead (it may ask for your password).
If the site is not on port 3000, put its address in front: `BASE_URL=http://localhost:3001 OWED_DATA=live npx playwright test`.
With the sample data running instead, some of these tests fail.
On a slow or busy computer a test can run out of time; add `--workers=1 --timeout=90000` to the end of the test command.

The "this is not us" button needs Upstash Redis (`KV_REST_API_URL`, `KV_REST_API_TOKEN`); without them it hides.

## License and citation

- **Code:** MIT ([LICENSE](LICENSE)).
- **Owed's data** (everything under `public-data/` and `analysis/`): CC BY 4.0 ([DATA-LICENSE.md](DATA-LICENSE.md)).
  The underlying records are public records of the California State Controller and the IRS; no agency endorses Owed.
- **Cite:** Mellamputi, V. (2026). *Owed: California unclaimed property matched to nonprofits* (v1.0.0). See [CITATION.cff](CITATION.cff).
  The write-up: [docs/gf/PAPER.pdf](docs/gf/PAPER.pdf).

## Limits

- Strict on purpose: a smaller number I can defend beats a bigger one I can't. The total is a floor (recall above).
- The big number is California only (Oklahoma is a separate page, never added in), and only State payments of about $500 and up.
- Accuracy labels are from AI reviewers on small samples; no person has checked them or the statistics.
- A match is not a claim. Only the State decides who gets paid.
- Spanish pages were written with AI help and have not had a native-speaker check.

## Privacy

Organizations only. Rows that look like a private person are removed by rules and are not published. Rules can miss one. "Care of" parts of names are cut off.
Raw State data stays outside the repo. No personal emails or phone numbers. Public office contacts of state agencies are quoted where a source needs them.

## AI disclosure

Claude Code (Anthropic) wrote the app code for this event from my plans. Codex (OpenAI) wrote some of the Chrome extension's tests and reviewed code and claims; earlier, in BUILD 4 ALL, it wrote part of the matcher and data code. Claude chat and Claude Code helped me plan and draft text. Two blind Claude reviewers labeled
name pairs in the accuracy checks (not a person). There is no AI in the matcher, the money math or the offer checker,
and the site makes no AI calls. Third-party code, data and tools: [docs/CREDITS.md](docs/CREDITS.md).

## Contact

Questions, corrections, or "this is not us": open a [GitHub issue](https://github.com/Vedu-2011/owed/issues).
