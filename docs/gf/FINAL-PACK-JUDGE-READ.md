gf10 job 190, Dec 23, 2026. I read the pack top to bottom as a judge would, with the live event page (rules, prizes, criteria) open.

**Good as is**
- Tagline opens with the real number (58 characters, under 60) and names the group and the problem. The first lines name the target prize (Best Practical Impact, a real prize on the live page), one real group, its $1,314.20 and the try-it links.
- Every live link answers 200 (table above). The repo is public. All 13 gallery files exist.
- The live page asks for: name + short description, the problem, the solution, a way to judge it, and disclosure of pre-existing work, AI help and third-party resources. The pack has all of them. Video, repo and live app are "encouraged": all three are in.
- The live page gives no video length limit. My own cap is 2:30; the newest cut (owed-gf-v5.mp4) is 2:17.

**Fixed in this job**
- The About text's "Built for this competition" list now names the letter scanner and reply writer, the money check-up and the Chrome extension. They were in gallery card 3 and the video but missing from the text, so the disclosure was incomplete.
- The third-party list now credits Base UI, Zod and MiniSearch too.
- docs/gf/DISCLOSURE.md (linked from the About text) said "Not built: a second state". It now lists what shipped after its first snapshot, with dates.
- The AI disclosure box now says I recorded the voiceover myself, so there's no AI voice.
- Repo paths in the About text (pictures, DISCLOSURE.md, DEVPOST-LONG.md, SOURCES.md) are now full GitHub links. Devpost can't open repo paths.

**Still open (only Vedhanth or the planner can do these)**
- The "why" line is written now (gfm1 job 040), from the BUILD 4 ALL Inspiration text. Vedhanth can swap in his own words in docs/gf/DEVPOST-TOP.template.md.
- The video link slot.
- (Also "Before you paste" #3.) Production (owed-ashen.vercel.app) still runs an older build than the `gf` branch, with some older wording (listed in docs/gf/CLAIMS-AUDIT.md, "Production"; re-read Dec 23 by gf10 job 050). Judges will click the live site, so the planned merge + deploy should land before submitting. This job does not deploy.
- Pictures and doc links point to the `gf` branch on GitHub. Keep that branch until judging ends (Dec 30), or re-run this script with BRANCH = "main" after the merge.
- Gate fixes (gfm1 job 600, Dec 23): the AI help sentence is the same in DISCLOSURE.md, the About text and the AI box (docs/gf/fill.ts copies it); "Try it" has the Chrome extension; the bigger recall check leads; the Oklahoma row says one hospital holds 70% of the money.
- The plain name search comparison is now a row in the Results table (Dec 23), from analysis/baseline/results.json.
