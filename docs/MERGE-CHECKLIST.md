# MERGE CHECKLIST — run ONLY when Vedhanth says "merge" (lead, Owed 1)

Ready state (Dec 11, 2026): `next` app code = 8f29f39 (later commits on next are docs only; checked: typecheck, vitest 477, live build, Playwright+axe 69 live, method tests 9).
Preview: https://owed-1mb1vd74d-vedhanth.vercel.app. Production project: `owed` (https://owed-ashen.vercel.app), repo Vedu-2011/owed.
Nothing below has been run. Never run it without the word "merge".

1. **Lock.** Read ~/Hackathons/_coord/CONTROL.md (must say RUN). In BOARD.md set `MAIN LOCK: owed1 — merge next into main — <time>`.
2. **Re-check next.** `git fetch && git checkout next && git pull`. Run `npm run typecheck`, `OWED_DATA=live npx vitest run`,
   `OWED_DATA=live npx next build`. All must pass. If `next` changed in app code since 8f29f39, run the Playwright suite too
   (`OWED_DATA=live npx playwright test` against `next start -p 3000`).
3. **Merge.** `git checkout main && git pull && git merge --no-ff next -m "Merge next into main: Owed live data"`.
   Do not push yet.
4. **Production data switch.** Production must read the live files: `vercel env add OWED_DATA production` → value `live`
   (Preview already has it). Confirm with `vercel env ls | grep OWED_DATA` (must list Production AND Preview).
   The KV_ variables are already set for Production.
5. **Deploy.** Either `git push origin main` (Vercel builds main) or, if the push does not build, run
   `vercel deploy --prod` from a clean `git archive` copy with `--archive=tgz` (retry up to 5 times; SSL errors are common).
   A new env var only applies to a NEW build, so deploy AFTER step 4.
6. **Check the live URL, logged out** (private window or plain `curl`), on https://owed-ashen.vercel.app:
   - `/` shows the live total (same number as the preview: stats.json, "Controller 2026-12-02"), no "sample" banner.
   - `/es`, `/method` and `/es/method` show 147 of 150 / 147 de 150 and the older 11 of 13 test; the Spanish page has no English dates.
   - `/org/<any ein from public-data/live>` and `/es/org/<ein>` open; `/claim`, `/how`, `/places` open.
   - The safety line ("Never pay …") is in the footer of each page.
   - Search for one group by name finds it. The "not us" button answers (it uses KV_).
7. **If anything is wrong:** `vercel rollback` to the previous production deploy, or `git revert -m 1 <merge sha>` + push. Tell Vedhanth.
8. **Release.** Push done and checked → BOARD.md `MAIN LOCK: free`. Write the handoff.
9. **Tag only at submit.** Tag `b4a-submission` ONLY when Vedhanth says "submit" (target Sat Dec 12, 2:00 PM PT; deadline 8 PM PT):
   `git tag b4a-submission && git push origin b4a-submission`. Not at merge.
