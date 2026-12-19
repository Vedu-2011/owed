# MERGE CHECKLIST — gf → main + production (Owed for Global FinTech)

> ## GO / NO-GO (gf2, Sat Dec 19, 2026, 10:25 AM PT): **GO**
> Tested tree = `gf` cad96a4 + one test-only fix (tests/place/place.spec.ts, curly apostrophe). OWED_DATA=live, clean build, production server on :3031.
> - typecheck PASS · vitest 87 files, 1159 passed, 1 skipped, 0 failed · `next build` PASS (built twice)
> - Playwright against `next start`: tests/ui 135 passed (1 skipped) · check 34 · checkup 10 · explore 29 · how+label+place 9 passed (4 skipped: /label needs DATA_DIR) · method 9 · a11y+e2e-gf 39 (axe, EN+ES, 375+1440) — 0 failed
> - Crawl from `/ /es /checkup /es/checkup /explore`: 2,375 pages, 0 broken, 0 non-200 · `live-headline-check.mjs` ALL PASS (numbers, no Dec 2 leftovers, research downloads match SHA256SUMS) · `script:check` ALL PASS
> - Not blockers, FYI: `/label` is 404 in production mode (the label tool is off without DATA_DIR) · `/sitemap.xml` is 404 · `/checkup` works but home and nav do not link it yet (gf3 asked gf1) · the perf commits 13a2624 + 57e3b04 (header prefetch, docs/PERF.md) sit only on gf-b/gf-i and are NOT in gf, so they are not in this verdict.
> - Rollback target unchanged: `owed-h6fyk00rl-vedhanth.vercel.app`.


Written Dec 18, 2026 by gf2 (round 5 QA). **Nothing below has been run.** Run it only when Vedhanth says "merge".
Planned time: Sat Dec 19, after 11:00 AM PT (BUILD 4 ALL winners come out at 11:00 AM; this deploy replaces that demo).
Never run this before Dec 19 11:00 AM PT, and not if CONTROL.md says PAUSE.

## Facts to know first (checked Dec 18)
- Vercel project `owed` (Vedu's projects), site https://owed-ashen.vercel.app. Linked folder with `.vercel/`: `~/Hackathons/BUILD 4 ALL`.
- **Git deploys are OFF** (`vercel.json` on gf: `{"framework":"nextjs","git":{"deploymentEnabled":false}}`). Pushing main does NOT deploy.
  Production is a CLI deploy: `vercel deploy --prod`.
- Production today = deploy `https://owed-h6fyk00rl-vedhanth.vercel.app` (Dec 12, 3:30 PM PT, BUILD 4 ALL submission). It shows
  $3,674,776 (the Dec 2 file) and has no /check, /insights, /research or /ok (they return 404). **This URL is the rollback target. Do not delete it.**
- `OWED_DATA` is set for Production (value is hidden; Preview = `live`). The site only shows real data when it is `live` at BUILD time.
  Step 6 proves it; step 4 fixes it if wrong. `KV_*` variables exist for Production (the "not us" button).
- `main` = d6a5eed and is an ancestor of `gf`, so the merge is a fast-forward: main becomes exactly the tree that was tested.
- Vercel storage is nearly full (10 GB free team). If the deploy fails with a storage / quota message: stop, write it in NEEDS-VEDHANTH.md.
  Do NOT delete old deployments to make room (the rollback target must stay).
- No Codex (CLAUDE.md, Dec 17): the review step is a careful self-review of `git diff main..gf --stat` plus the QA results, not `/codex:review`.

## 0. Before anything
1. `cat ~/Hackathons/_coord/CONTROL.md` → must say `STATE: RUN`.
2. `grep "GF LOCK\|MAIN LOCK" ~/Hackathons/_coord/BOARD.md | tail -5` → no lock may be open. All gf lanes must have said DONE (BOARD).
3. Add to BOARD.md: `- <time> — <you>: MAIN LOCK taken (merge gf -> main, then vercel deploy --prod)`.

## 1. A clean place to work (do NOT use `BUILD 4 ALL` itself: it is on branch feat/lead-judges5 with untracked files)
```
cd ~/Hackathons/"BUILD 4 ALL" && git fetch origin
git worktree add ~/Hackathons/_worktrees/owed-release main
cd ~/Hackathons/_worktrees/owed-release
git status --short            # must print nothing
cp -R ~/Hackathons/_worktrees/owed-gf--b/node_modules ./node_modules 2>/dev/null || npm ci
cp ~/Hackathons/_worktrees/owed-gf--b/.env.local .env.local   # local only; never commit (it is in .gitignore)
```

## 2. Merge locally (fast-forward only, do not push yet)
```
git merge --ff-only origin/gf     # if this refuses, STOP: main moved. Tell Vedhanth, do not make a merge commit blindly.
git log --oneline -3 ; git diff --stat d6a5eed..HEAD | tail -1
```

## 3. Gate on the merged tree (all must pass; this is the same tree that will go live)
```
npm run typecheck
OWED_DATA=live npx vitest run                       # Dec 18: 901 passed, 1 skipped on purpose
OWED_DATA=live npx next build
OWED_DATA=live npx next start -p 3031 &             # your own port; stop it at the end with:  lsof -ti tcp:3031 -sTCP:LISTEN | xargs kill
BASE_URL=http://localhost:3031 OWED_DATA=live npx playwright test --workers=2
for c in check how method; do BASE_URL=http://localhost:3031 npx playwright test -c tests/$c/playwright.config.ts --workers=1; done
node scripts/live-headline-check.mjs http://localhost:3031
node scripts/video/script-check.mjs
```
Dec 18 results at gf 4da4536: tsc clean · vitest 901 pass · build OK · Playwright 135 pass / 1 skipped on purpose · check 16/16 · method 9/9 ·
how+label+place 9 pass / 4 skipped (the /label tests need the labelling key on purpose) · headline check ALL PASS · script-check ALL PASS.
Any new failure: stop. Fix it on a gf lane first (GF LOCK), never edit main by hand.

## 4. Production data switch (only if step 6 shows the Dec 2 numbers or "sample" data)
```
cd ~/Hackathons/"BUILD 4 ALL" && vercel env ls | grep OWED_DATA        # Production and Preview must both be listed
vercel env rm OWED_DATA production --yes
printf 'live' | vercel env add OWED_DATA production
```
A changed variable only reaches a NEW build, so redeploy (step 5) after changing it.

## 5. Deploy to production (CLI)
```
REL=$(mktemp -d)
git -C ~/Hackathons/_worktrees/owed-release archive HEAD | tar -x -C "$REL"
cp -R ~/Hackathons/"BUILD 4 ALL"/.vercel "$REL/.vercel"
cd "$REL" && vercel deploy --prod --archive=tgz --yes 2>&1 | tee /tmp/owed-prod-deploy.log
```
- The archive holds only tracked files (data in `public-data/live/` is tracked, 3.8 MB). `.env.local` is not sent.
- SSL / upload errors are common: rerun the same command (up to 5 times). Build takes about 2–3 minutes (3,673 pages).
- Write the new deployment URL (last line of the log) on BOARD.

## 6. Logged-out checks on production (plain `curl`, no cookies, no login)
```
cd ~/Hackathons/_worktrees/owed-release
node scripts/live-headline-check.mjs https://owed-ashen.vercel.app      # must say ALL PASS (about 130 lines)
node scripts/live-crawl.mjs https://owed-ashen.vercel.app / /es /check /es/check /insights /research /ok /places   # 0 broken
node scripts/live-console-check.mjs https://owed-ashen.vercel.app / /es /check /insights /research /ok /org/770039617   # 0 errors
BASE_URL=https://owed-ashen.vercel.app OWED_DATA=live npx playwright test tests/ui/live-axe.spec.ts tests/ui/front-door.spec.ts
```
By eye, in a private window, on a phone-width window (375 px):
- `/` says $3,977,248, 487 groups, no "sample" banner. `/es` is Spanish.
- `/check?go=1&amount=1314.20&fee=25&unit=pct&org=770039617`: verdict says stop; $131.42 cap; group keeps $1,182.78.
- `/insights`, `/research` (download links open; the CSV opens as text), `/ok`, `/places`, `/how`, `/claim`, `/method`.
- Every page has the safety line "Owed is not the State. Claiming is free ... Never pay anyone to claim." and "For learning and checking only."
- Search for one group by name finds it. Press "not us" on a group: it answers (needs the KV_ variables).
- A made-up address (/nope) shows the friendly 404, not a stack trace.
If `/` still shows $3,674,776 or "sample": `OWED_DATA` was not `live` at build time → step 4, then step 5 again.

## 7. Push main (only after step 6 is all green)
```
cd ~/Hackathons/_worktrees/owed-release && git push origin main
```
Pushing builds nothing (git deploys are off). Confirm: `vercel ls --prod | head -3` still shows the new deployment first.
Tag only at submit, when Vedhanth says "submit": `git tag gf-submission && git push origin gf-submission`.

## 8. Roll back (if step 6 fails and it cannot be fixed in 10 minutes)
```
cd ~/Hackathons/"BUILD 4 ALL"
vercel rollback https://owed-h6fyk00rl-vedhanth.vercel.app      # back to the Dec 12 production (BUILD 4 ALL submission)
# if `vercel rollback` refuses (free plans can only go back one step), point the domain back by hand:
vercel alias set https://owed-h6fyk00rl-vedhanth.vercel.app owed-ashen.vercel.app
curl -s https://owed-ashen.vercel.app/ | grep -o '\$3,674,77[0-9]' | head -1     # proves the old site is back
```
- If main was already pushed (step 7) and the code must go too: `git revert` the bad commits on main and push. Never force-push main.
- Tell Vedhanth what failed and the URL of the bad deployment.

## 9. Release and clean up
1. Remove the lock line (BOARD.md: `MAIN LOCK released · main = <sha> · production = <deployment url>`).
2. Stop your server by port: `lsof -ti tcp:3031 -sTCP:LISTEN | xargs kill`. Remove the temp worktree: `git worktree remove ~/Hackathons/_worktrees/owed-release`.
3. Lanes rebase on main: `git merge main` in gf-a / gf-b / gf-c / gf-d (no changes expected: fast-forward).
4. Handoff in `_coord/handoffs/` (format in ~/Hackathons/CLAUDE.md). Tell the planner: the live URL is now https://owed-ashen.vercel.app
   so the Devpost links (live URL, repo github.com/Vedu-2011/owed, video) can be filled in.
