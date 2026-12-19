# PERF — what slows Owed on a phone (gf2, Fri Dec 18, 2026, 3:40–4:35 PM PT)

**Honest note first.** While this job ran, the MacBook was running 7+ `next build`s and Lighthouse runs from other lanes
(load average 145 → 480; a normal run is under 10). Lighthouse timings (LCP, TBT) were therefore not usable: TBT read 9.7 to
12.6 *seconds* on a page that is small. The 3.3 s → 2.5 s home LCP goal was **not measured and not proven**. What I
could measure without a quiet machine is bytes, and those are below. Re-run the timings when the machine is idle (commands at the bottom).

## Measured (production build `next start`, `OWED_DATA=live`, gf d010842)

HTML sizes are raw / gzip, from `curl` (the gzip number is what a phone downloads).

| Page | HTML raw | HTML gzip | Notes |
|---|---|---|---|
| `/` | 309 KB | 58.7 KB | whole page is sent twice inside the HTML (see "Why") |
| `/es` | 316 KB | 60.7 KB | same |
| `/explore` | 96 KB | 16.2 KB | server-rendered table, fine |
| `/research` | 231 KB | 30.9 KB | long page, server only |
| `/places` | 409 KB | 41.3 KB | 361 links in the table, server only |
| `/insights` | 83 KB | 12.0 KB | |
| `/method` | 112 KB | 22.0 KB | |
| `/check` | 63 KB | 14.6 KB | |
| `/how` | 28 KB | 6.1 KB | |
| `/org/<ein>` | 55 KB | 9.7 KB | |

Every page also loads the same shared files: 2 fonts 48.7 KB, 1 CSS file 12.8 KB, about 190 KB of JavaScript (React 72 KB,
Next client 48 KB, search + header/footer 29 KB, others).

Lighthouse mobile, **unreliable** (machine overloaded), kept only for the byte totals:

| Page | Perf | FCP | LCP | TBT | Total size |
|---|---|---|---|---|---|
| `/` | 38 | 2.9 s | 5.3 s | 9,700 ms | 397 KiB |
| `/explore` | 39 | 1.1 s | 6.1 s | 12,570 ms | 337 KiB |

LCP element on `/` is the text paragraph "Health groups, faith groups, youth groups and 3 other kinds…" (not an image),
so LCP is about how fast HTML + CSS + fonts arrive, not about pictures.

## Why (top causes found)

1. **Header links pulled 7 more pages on every page view.** The nav (`components/site-header.tsx`) has 7 links; Next
   prefetches each one when it is on screen. That was 7 extra requests per page, about **65 KB** of
   background downloads (places 22.5 KB, method 12 KB, insights 6.7 KB, claim 4.6 KB, check 3.7 KB, how 2.5 KB, home 16.9 KB
   from `/explore`) competing with the page's own CSS, fonts and JS on a slow phone. About 20% of `/explore`'s 337 KiB.
2. **The home page is in the HTML twice.** Next's partial prerender (`◐`) sends the shell and then the streamed rest, and
   both contain the full page (97 KB + 97 KB raw). It exists because `?q=` and `?near=` are read on the server (the no-JavaScript
   search). Anything that grows the home page costs double. The biggest single item is the "random find" pool
   (40 cards, 14.4 KB per copy). `/api/home-data` already moved the big search rows out (gf1).
3. **Shared JavaScript is about 190 KB on every page**, including pages that need none of the search (minisearch lives in
   the shared 87 KB chunk).
4. `/places` and `/research` are big only because they are long pages of real content; they are server components and
   compress well (41 KB and 31 KB).

## Fix made (1)

- `components/site-header.tsx`: `prefetch={false}` on the logo and all 7 nav links. Removes the 7 background page requests
  (about 65 KB, 7 requests) from every page view. A tap still loads the page (they are small, cached pages).
  Gate: compile OK, TypeScript OK (in `next build`). **`next build` page generation did not finish** under the overload
  (pages timed out at 60 s and retried), so the gate is not complete and this was **not merged into gf**; the branch
  `gf-b` has it.

## Not done (needs a quiet machine, ideas in order of value)

1. Make `/` and `/es` fully static (drop `searchParams` from the page; move the no-JS `?q=`/`?near=` search to a small
   separate route). Removes the doubled copy: about 97 KB raw / roughly 25 KB gzip of HTML per language.
2. Send only the first "random find" card in the HTML and load the other 39 from `/api/home-data` on the first button press
   (about 14 KB raw ×2 saved on `/` and `/es`).
3. Load the search (`minisearch`, about 28 KB gzip) only on the pages and the moment it is needed.
4. Do not preload the serif font (21.8 KB) if a short swap on the big number is OK. This changes the look, so it is Vedhanth's call.

## Round 2 — Lighthouse mobile on the whole site (gf2, Sat Dec 19, 2026, ~10:30 AM PT)

Production build, `OWED_DATA=live`, `lighthouse@12` mobile, one run per page. Raw JSON: `~/Hackathons/_data/owed/gf/gf2/lh/`.
The machine was busy again (load 5 to 50 during the runs), so **timings moved by 20–30 points between runs of the same page**;
the byte totals did not. Read the bytes, not the timings.

Baseline = `gf` 35f9bee (no header fix), measured at load 5 to 18:

| Page | Perf | LCP | TBT | Size |
|---|---|---|---|---|
| `/` | 93 | 3.2 s | 0 | 416 KiB |
| `/es` | 95 | 2.9 s | 10 ms | 420 KiB |
| `/explore` | 91 | 3.5 s | 0 | 357 KiB |
| `/places` | 97 | 2.6 s | 0 | 367 KiB |
| `/check` | 96 | 2.8 s | 10 ms | 361 KiB |
| `/checkup`, `/es/checkup` | 98, 98 | 2.4 s | 0 | 354, 357 KiB |
| `/insights`, `/method`, `/ok` | 97, 96, 96 | 2.6–2.8 s | 0 | 346–359 KiB |
| `/research`, `/claim` | 98, 98 | 2.4 s | 0 | 372, 343 KiB |
| `/org/<ein>`, `/es/org/<ein>`, `/place/alameda-county` | 97, 97, 97 | 2.5–2.6 s | 0–60 ms | 356–367 KiB |
| `/how` | **82–87** | 2.6 s | 410–560 ms | 344 KiB |

Worst page: `/how`. Its long tasks are the shared React/Next client chunk (224 KB, about 730 ms of boot under Lighthouse's 4x CPU
slowdown), not the name-matching page itself. The same chunk is on every page; `/how` just also has the matcher to hydrate.
No cheap safe fix for that today.

With the header fix (`prefetch={false}`, commit 13a2624) on the same pages the **total size drops about 100 KiB on every page**:
`/explore` 357 → 234 KiB, `/how` 344 → 234, `/places` 367 → 269, `/` 416 → 342, `/es` 420 → 344. That is the 7 background page loads
the nav caused. The timing scores in that run (home 60, places 73) are not usable: the load average was 50 while they ran.

## Re-run the timings on a quiet machine

```
OWED_DATA=live npx next build && OWED_DATA=live npx next start -p 3031
npx -y lighthouse@12 http://localhost:3031/ --only-categories=performance --form-factor=mobile --output=json --output-path=/tmp/home.json
```
Check `uptime` first: the load average should be under 10, or TBT and LCP are meaningless.
