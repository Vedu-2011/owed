# Owed — matching spec + test cases (docs only, no code, no downloads) — Codex
BUILD 4 ALL rule: no code / data downloads / repo before Sat Dec 5, 9:00 AM PT. Read docs/ARCHITECTURE.md,
docs/SOURCES.md (IRS EO BMF field list). You own ONLY docs/MATCHING-SPEC.md (new) in ~/Hackathons/BUILD 4 ALL.
1. Spec how an unclaimed-property owner name + city/ZIP gets matched to an IRS charity (EIN, name, city, ZIP):
   name cleanup rules (Inc/Corp/The/PTA/"Parent Teacher Association"/& vs and/abbreviations), scoring, thresholds for
   Confirmed / Likely / Can't tell, what the AI second look may and may not decide.
2. 40 made-up test pairs (clearly fictional names — never real organizations) with the expected tier and why.
3. Edge cases: PTAs sharing generic names across cities, chapters, DBA names, typos, dissolved orgs.
4. Save. Handoff in ~/Hackathons/_coord/handoffs/. No git.
