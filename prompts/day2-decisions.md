# Owed — planner decisions after day 1 (Sat Dec 5, 2026, 5:35 PM PT). Every Owed tab follows these.
1. MONEY: amount = CASH_REPORTED ("reported to the State"), as the contract says. CURRENT_CASH_BALANCE is kept aside, never
   shown, until Owed 5 finds an official State definition (its sum is larger than reported cash: $9.55B vs $7.70B — meaning unknown).
   Headline and every total: Confirmed only, each PROPERTY_ID counted once, properties with a paid claim NOT counted.
2. TIER RULES (engine): Confirmed also needs the owner's city PRESENT and equal (missing city → never Confirmed; fixes spec #31).
   The chapter/local check fires only for "local" followed by a number (not "Local Food Bank"). ZIP: first 5 digits of a 5- or
   9-digit ZIP (with or without the dash); anything else = missing.
3. NO TUNING BEFORE LABELS: the spec formula stays. The 10 typo fixtures (#12–20, #28) that score 68–75 are Can't tell for now;
   keep them as documented "expected per formula" tests (not skipped, not deleted). Thresholds change only on Vedhanth's dev labels.
4. DESIGN: docs/design/PLAN.md is the look for the whole site (lead applies it). Visible changes go to `next` with before/after
   screenshots; main waits for Vedhanth's look.
5. PUBLISHING (folder change): Owed 6 (codex-c) now owns scripts/publish/** and public-data/live/** (all of it). Owed 4 (codex)
   owns engine/ bench/ scripts/match/** tests/engine/ and the match output in DATA_DIR. Owed 3 owns app/place/ components/place/
   tests/place/. Owed 2 owns app/method/ components/method/ tests/method/. Owed 5 owns pipeline/audit/ too.
6. Codex review: every lane whose round 2 was skipped (usage limit) runs it now, max 2 rounds total per job.
7. People are never published. A random 200 published rows get an automatic people check (Owed 5) before `next` shows live data.
