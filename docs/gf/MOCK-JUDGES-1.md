# MOCK JUDGES — round 1 (Thu Dec 17, 2026, gf4)

Five fresh Claude subagent personas read the live site https://owed-ashen.vercel.app (home, /method, /claim, /how, /places, /es)
and `prompts/gf-plan.md` + `gf-rules.md`. **They are AI, not real judges. Scores are for finding weak spots, not a forecast.**
/insights and /check do not exist yet (both 404 on the live site), so those were judged as plans. Criteria: planner notes (private).

## Scores (1–10)
| Persona | Creativity & Innovation | Execution & Functionality | Practical Impact & Relevance | Presentation & Clarity |
|---|---:|---:|---:|---:|
| Student organizer | 6 | 7 | 6 | 7 |
| Finance / fintech student | 6 | 5 | 6 | 7 |
| Nonprofit treasurer | 7 | 6 | 7 | 7 |
| Software engineer | 6 | 6 | 6 | 7 |
| Skeptic ("is it fintech? AI-made? duplicate?") | 5 | 5 | 6 | 6 |
| **Average** | **6.0** | **5.8** | **6.2** | **6.8** |

Weakest on Execution (the two new fintech pages are not built yet) and on Creativity (a lookup plus group-bys plus a rules form).
Where all five agree: the existing site is solid, honest and plain. The fintech angle is only a promise until /check and /insights ship.

## Per-persona top 3 (short)
- **Student organizer:** (1) put the money story + fintech hook on the home page, not just a search box; (2) make /check the star with 3 one-click sample offers; (3) rules-ready Devpost + 2-min script, and explain why $3.37M on /places differs from the $3.67M headline.
- **Fintech student:** (1) /check must be rigorous: exact statute, conditions, worked examples, red flags, free-alternative comparison; (2) /insights honest: show "other", label maxFeesAvoided as a ceiling, add median vs mean and share of groups under $500; (3) one fintech story in Devpost/video, small market size said plainly.
- **Nonprofit treasurer:** (1) /check one-screen verdict (Fair / Too high / Walk away) with statute link and "not legal advice"; (2) a "Treasurer: start here" path on home and /insights, less jargon (Confirmed, Likely, pipeline); (3) honest scope and limits, plus how to tell the real claimit.ca.gov site.
- **Software engineer:** (1) fee-cap claim must be checkable: exact statute, date read, edge cases, named unit tests; (2) /insights backed by tested data (sums = totals), "other" share shown, keyword rules tested, "new since" only if real; (3) page weight (home about 690 KB, /places 403 KB, /es 696 KB) and the AI-reviewer accuracy evidence (add Wilson ranges, say plainly it is AI labels).
- **Skeptic:** (1) new work as the headline: "Before / Built for this competition" at the top of Devpost, home banner to the new pages; (2) /check more than a form: per-group fee math from real amounts ("on $874 the cap is $87.40"), citation, red flags, Spanish, a test that it catches a bad offer; (3) real /insights analysis; drop the second state.

## Merged, ranked fix list (most points first)
Rank = how many personas raised it, then how much it moves a criterion. Lane = who does it. (gf1 = app pages/UI, gf2 = data, gf3 = /check, gf4 = docs.)

| # | Fix | Raised by | Criteria | Lane |
|---:|---|---|---|---|
| 1 | **Make /check the centerpiece.** One-screen verdict, exact law cited (CCP §1582: 10% cap, no fee before claim approval), worked dollar examples, red flags (upfront fee, bank login, pressure), free ClaimIt comparison, "not legal advice" box, Spanish. Named unit tests. | all 5 | Exec, Impact, Creativity | gf3 |
| 2 | **Per-group fee math from real data** ("on this group's $874 the cap is $87.40") and one-click sample offers (fair / over the cap / asks for bank login). | student org, skeptic | Creativity, Impact | gf3 (component) + gf1 (put it on group pages) |
| 3 | **Put the new work on the front door.** Home banner and short money story linking to /insights and /check, with a fintech headline ("a finder can take up to 10%"). A 3-minute judge sees the point in 10 seconds. | student org, skeptic, treasurer | Presentation, Impact | gf1 |
| 4 | **Devpost + video lead with "Before / Built for this competition"**, AI disclosure on the first screen, new work first, one fintech story, small market size said plainly. This also defends against the "substantially identical duplicate" rule. | all 5 | Presentation, rules | gf4 (this lane; started in DISCLOSURE.md) |
| 5 | **/insights honest and useful.** Show "other" holders and its share; MS02 ($1.53M, 41.6% of the headline) shown with counts next to dollars; add median vs mean and share of groups under $500; sums equal totals (test); keyword rules documented and tested. | fintech student, engineer, skeptic, treasurer | Exec, Impact | gf2 (data) + gf1 (page) |
| 6 | **Label `maxFeesAvoided` as a ceiling.** "Up to", with the assumption ("if every group used a finder at the 10% cap") beside it. Never "savings". | fintech student, treasurer, engineer | Impact (honesty) | gf1 (copy) + gf2 (field note) |
| 7 | **"Treasurer: start here" path** and fewer jargon words (Confirmed, Likely, pipeline). Add "free, no signup, we never ask for your login" and how to tell the real claimit.ca.gov. | treasurer | Presentation, Impact | gf1 |
| 8 | **"New since Dec 2" only if real.** The Dec 16 State file exists (research), so gf2 should run it and show the count; if it cannot, say there is no newer file. No zero shown as news. Drop the second state (Oklahoma) unless the planner overrules. | engineer, fintech student, skeptic | Exec, Creativity | gf2 |
| 9 | **Page weight.** Home about 690 KB, /es 696 KB, /places 403 KB raw (the Devpost says 294 KB over the network, which is the compressed number; check both and say which). Move big data out of the HTML or trim. | engineer | Exec | gf1 |
| 10 | **Accuracy evidence wording.** Say "AI reviewers, not a person" wherever a precision figure appears; add the range next to each figure; do a fresh blind check on the new pairs. | engineer | Exec, honesty | gf2 (check) + gf4 (wording) |
| 11 | **One sentence on why /places adds to about $309,000 less than the home page** (46 groups with no county on file). Already in the Devpost; also put it on /places. | student org | Presentation | gf1 |
| 12 | **Bring the educational/limits line onto every new money page**, plus a footer line site-wide. | skeptic, treasurer, fintech student | Rules, Presentation | gf1 |

## Notes on what the judges got wrong or could not check
- The fintech student could not confirm the cap's legal basis. gf1's research did: CCP §1582, "not in excess of 10 percent of the recovered property", read in the Controller's law book (Feb 2026). It also found no "24 months" rule, so nobody should write one. Open leginfo in a normal browser before the app cites it (leginfo blocks robots).
- The fintech student said /es and /places returned the same content. Not checked further. gf1 should confirm /es serves Spanish and /places is the map.
- "Is it really fintech?" stays the main risk. The answer has to be on screen, not in the Devpost: the offer checker and "where money gets lost" are money-safety and cash-management tools for small nonprofits (NFF 2025: 52% have 3 months or less of cash).
- The scores are taken before /insights and /check exist. Run round 2 on the built pages.

## Round 2 (planned)
Re-run the same five personas on the live preview after gf1 merges /insights and /check, with the same four criteria. Compare the average row above.
