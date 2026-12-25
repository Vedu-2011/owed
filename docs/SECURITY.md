# Owed security and privacy review

Reviewed Fri Dec 18, 2026 (gf7) on branch `gf` at d010842, then fixed on `gf-g`. Scope: every route, every public data file,
the browser bundle, and the response headers. What a visitor can do is small: read pages, download files, press one button.

## What the site can do (the whole attack surface)
| Route | What it takes from the visitor | Verdict |
|---|---|---|
| `/`, `/es`, `/org/<ein>`, `/ok/org/<ein>`, `/place/<slug>`, `/explore`, `/check`, `/check/packet` | path part and query words (`q`, `near`, `view`, `sort`, `dir`, `amount`, `fee`, `org`) | Safe. See "Query words" below. |
| `/research/download/<file>` | a file name | Safe. Only 10 names in `DOWNLOADS` (lib/ui/research.ts) are ever looked up; anything else is a plain 404. |
| `/explore/csv`, `/es/explore/csv` | `view`, `sort`, `dir` | Safe. `view` and `sort` must be on a fixed list. Cells that start with `= + - @` are made safe for Excel (`csvCell`). |
| `POST /api/not-us` | one group id | Fixed: now refuses requests that come from another site (403). Group id must be a real published group. 5 tries per visitor per day. Stores only a daily one-way hash, never the address. |
| `GET /api/home-data` | nothing | Static JSON of public rows. |
| `/label`, `/label/api` | key | Local only. 404 in every production build and on Vercel, and 404 without the key. |

## Checks and results
| Check | Result |
|---|---|
| Path traversal on `/research/download/<file>` (`../`, `%2e%2e`, `%00`, absolute paths, wrong case, backslashes, empty) | None. 10 tricks tested, all 404 with a plain-text body (tests/security/routes.test.ts). |
| Path traversal on org ids (`/org/<ein>`, `/ok/org/<ein>`, `/api/not-us`) | None. Ids must match `^[A-Za-z0-9-]{1,20}$` before any file is opened (`readOrg`, `readOkOrg`). |
| CSV / formula injection in `/explore/csv` | None. `csvCell` prefixes `'` on text starting `= + - @ TAB CR`; tested in tests/explore/model.test.ts. |
| CSV / formula injection in the three downloadable CSVs (782 + 529 + 53 rows) | 0 cells start with a formula character (scanned in tests/security/public-data.test.ts). |
| XSS through query words | None found. No `innerHTML`, `eval` or `new Function` anywhere in app/, components/ or lib/. `dangerouslySetInnerHTML` is used only for three fixed scripts in the layout (constants, no visitor input). React escapes every query word it prints. `/check` reads each field with a 30-character cap and a fixed list of keys. |
| Open redirects | None. The only redirects are `/search` → `/` and `/es/search` → `/es` (fixed). `router.push` uses ids and links from our own data. No `?next=` or `?url=`. |
| Secrets in the browser bundle | None. `process.env` is read only in server files (data folder, Redis, label tool). The only `NEXT_PUBLIC_` value is the site address. No key-looking text in any tracked file (searched for Anthropic, AWS, GitHub, Vercel and private-key shapes). `.env*` is not tracked. |
| `target="_blank"` links | None in the code, so no `window.opener` problem. |
| Security headers | Were missing. Now sent on every response (below). |
| Package advisories | `npm audit --omit=dev`: 0 vulnerabilities (Dec 18, 2026). |
| `robots.txt` | Was missing. Now lets every page be read and names `sitemap.xml`; it lists no private path. (`/api/*` answers send `noindex`; `/label` is a 404 in production.) |
| People's data in public files | See next section. |

## People check on every public file
`public-data/live` has 730+ files (orgs, Oklahoma orgs, places, insights, research, download CSVs). Run Dec 18, 2026:
- `node pipeline/audit/people.mjs public-data/live/orgs`: 529 orgs, 835 rows, 200 sampled · email 0, phone 0, representative 0, person-looking 0 · PASS
- `… public-data/live/ok/orgs`: 185 orgs, 366 rows · all 0 · PASS
- `public-data/sample/orgs` (made-up demo groups): fails on purpose (4 made-up names). It is the demo set, not real data.
- Every other file (all JSON, all three CSVs, the Markdown and text files): 0 emails, 0 phone numbers (Controller property ids are skipped; they are 10 digits, not phones).
- Every `owner_name_in_state_file` and `irs_org_name` cell in the 3 CSVs (1,364 rows): 0 person-looking names.
- The "person-looking" hits the name rule gives on other JSON strings are county names, property-type labels and bank names ("Alameda County", "Vendor Checks", "US BANK NA"). Not people.
- This is now a test (`tests/security/public-data.test.ts`), so a future data refresh that lets a person through fails `npm test`. It prints counts only, never a name.
- The label tool and its pairs (real names) live in `DATA_DIR` outside the repo; nothing like `to-label`, `bench-private` or labels is tracked in git.

## Headers now sent (lib/security/headers.ts, wired in next.config.ts)
- `Content-Security-Policy`: `default-src 'self'`, scripts and styles `'self' 'unsafe-inline'` (Next.js writes small inline ones; nonces would turn off static pages), images `'self' data: blob:`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, `upgrade-insecure-requests`. The site loads nothing from other sites, so there are no outside hosts to allow.
- `X-Content-Type-Options: nosniff` · `Referrer-Policy: strict-origin-when-cross-origin` · `X-Frame-Options: DENY` · `Permissions-Policy` (camera, microphone, location, payment, USB off) · `Cross-Origin-Opener-Policy: same-origin` · `Strict-Transport-Security` (1 year, production only).
- Development adds `'unsafe-eval'` and sockets (React dev tools) and leaves out HSTS.

## Fixed in this review
1. Security headers and CSP added (none before).
2. `robots.txt` added.
3. `/api/not-us` now answers 403 to a request that a browser sends from another site (`Origin` or `Sec-Fetch-Site`). Before, any web page could make a visitor's browser add to a group's "this isn't us" count (bounded by the 5-a-day limit, but still not ours to answer). Requests with no `Origin` (scripts, tests) still work.

## Left as is, on purpose (low risk)
- `'unsafe-inline'` in `script-src`. Needed for Next's own inline scripts. Risk is low because no visitor text is ever written into a page as HTML.
- `/api/not-us` is a simple counter, with no login. The daily limit and the one-way hash are the only guard. If the hash secret (`OWED_NOTUS_SECRET`) is missing it falls back to the Redis token; with neither, the button is off. The count cannot be turned into a list of people either way. Set `OWED_NOTUS_SECRET` in Vercel to make it stronger.
- Requests with no client address all share one "unknown" bucket (5 tries a day). On Vercel the address header is always set. Only the two headers Vercel writes itself are read; any other address header is ignored.
- `Cache-Control: public` on the CSV and download routes is right: the files are public.

## Production check, Sat Dec 19, 2026 (gf7, after the 11:05 AM merge)
Script: `node scripts/security/prod-check.mjs https://owed-ashen.vercel.app` (read-only: GET and HEAD only, counts only, never prints a name). Run against production (main 35f9bee) and against the same code built locally with the live data.

| What | Production result | Local build result |
|---|---|---|
| Headers on 27 main routes + 404 page (CSP with `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, no `unsafe-eval`, nosniff, referrer policy, X-Frame-Options, COOP, Permissions-Policy, HSTS 1 year, no `x-powered-by`) | 63 of 63 PASS | 63 of 63 PASS |
| Download route and org/place id tricks (`../`, `%2e%2e`, double-encoded, `..;/`, backslash, NUL, CRLF, absolute path, `file://`, wrong case) and guesses for `/.env`, `/.git/config`, `/package.json`, `/public-data/...` | 17 PASS, 0 FAIL. Vercel's firewall refused the attack-shaped ones itself (403) and the app answered the rest with 404. **18 were NOT judged**: after the first blocked tricks Vercel put our address behind its bot challenge, and a challenged request never reaches the site. | 35 of 35 PASS |
| CSV injection: 12 `/explore/csv` files (6 views, EN + ES, 2,480 cells), a hostile `view`/`sort`/`dir`, and the 3 downloadable CSVs | 17 of 17 PASS. 0 cells start with `= + - @`; file name stays clean | 17 of 17 PASS |
| Query-word XSS: 6 payloads put in 14 query words on 11 pages (66 requests), 2 path payloads, 4 open-redirect tries | 17 of 17 PASS. Nothing came back as live HTML, no server errors, no redirect to another site. | 17 of 17 PASS |
| `/label` and `/label/api` (GET and POST, with and without a key, EN/ES, trailing slash) | 9 of 9 are 404 (or the 308 slash redirect to a 404). Never shows the tool or a key. | 9 of 9 PASS |
| Browser files: 18 JS/CSS files (816 KiB) and 27 pages | No `sourceMappingURL`, no `.map` served, 0 key/token/server-setting-name/local-path hits | PASS |
| People check on what is served: 7 research files, `/api/home-data`, 12 explore CSVs, 60 org pages | 0 emails, 0 phone numbers, 0 person-looking names, 0 representatives; served files are byte-for-byte the files `tests/security` scans; 0 `mailto:` or `tel:` links | PASS |

Notes from the run:
- **Vercel's bot protection is on and it works.** About 150 quick requests in a row made Vercel answer 403 + `x-vercel-mitigated: challenge` for about 20 minutes. The script now paces itself (400 ms; 800 ms for production), runs the attack-shaped section last, waits out the challenge once, and then marks a check NOT RUN. It never tries to get around the challenge, and a challenged request is never counted as a pass.
- **Soft 404.** A well-formed but unknown id (`/org/zzz-nope`, `/place/nope`) can come back with status 200 and the "not found" page (noindex) instead of 404, because the page shell is sent before the lookup finishes. Nothing is leaked and search engines are told not to index it. The script warns about it. Left as is.
- Fixed: `poweredByHeader: false` (the local server announced "Next.js"; Vercel already removes it). Test: `tests/security/headers.test.ts`.
- Not checked: Vercel dashboard settings (deployment protection, env visibility, firewall rules). The 18 NOT RUN traversal items above are covered by `tests/security/routes.test.ts` and by the local build run.
- Re-run it any time: `node scripts/security/prod-check.mjs <url>` (set `PACE_MS=800` for production, `PACE_MS=10` for localhost; build locally with `OWED_DATA=live` or it checks the made-up sample data).

## Not checked
- Vercel project settings (who can see previews, deployment protection, env var visibility). Preview URLs are SSO-protected per the board; production was not re-checked here.
- A live scan of the deployed site. Headers were checked on a local production build (see handoff for the result).

## Dependencies (gf7, Fri Dec 18, 2026, npm 11.16.0, Node 26.3.0)
- `npm audit`: **0 vulnerabilities** (0 low, 0 moderate, 0 high, 0 critical), same with `--omit=dev`. Nothing to fix, so no package was changed.
- `npm audit signatures`: npm reported "588 packages have verified registry signatures" and "158 packages have verified attestations" (npm's own count; it differs from the 564 that `npm query` lists as installed). No missing or invalid signatures.
- Known and left alone: `npm ls` marks eslint 10 "invalid" because three plugins inside `eslint-config-next` (import, jsx-a11y, react) still list eslint up to 9 as a peer. Dev-only lint tooling, no security effect; moving eslint back to 9 would be a major-version change for no gain.
- Licenses: see docs/CREDITS.md, "License check of every dependency". `tests/security/licenses.test.ts` keeps it true.
- People's data: `tests/security/people-every-file.test.ts` runs the people check over every file in `public-data/` (California, Oklahoma, research, download, sample) and every row, not a sample. Any email, phone number, person-looking org or owner name, or trustee/estate wording fails the tests. Unknown file types fail too, so a new kind of file can't slip past.
