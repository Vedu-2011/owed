**Aiming for: Best Practical Impact.**

**Owed won Best Education & Social Impact at BUILD 4 ALL (Dec 2026).** Earlier: Second Look (IceHacks Best AI Hack), Wattch (STEM2Connect Honorable Mention).

The treasurer of {{example.name}} in {{example.city}} can open Owed, search the group's name and see {{example.cash}} that the State holds for it, with the proof. Then check a finder's offer on that money, print the claim kit and file for free on the State's site. Owed does this for **{{totals.confirmed.orgsWithCash}} nonprofits: ${{totals.confirmed.cents}}**.

[VEDHANTH: your 1–2 sentence why — a real person + a number]

**Owed finds the money California is holding for small nonprofits, shows the proof, and checks whether a finder's offer is fair.**

![Owed home page: the big number and the search box](docs/gf/writeup/01-home.png)

### Try it in 60 seconds
1. **Check a finder's offer** (25% fee, money up front): https://owed-ashen.vercel.app/check?amount={{example.amount}}&org={{example.ein}}&fee=25&upfront=1
2. **Print a claim packet** for the same group: https://owed-ashen.vercel.app/check/packet?org={{example.ein}}
3. **See where nonprofit money gets lost:** https://owed-ashen.vercel.app/insights

### Results
| What | Result |
|---|---|
| Confirmed money the State holds | **${{totals.confirmed.cents}}** for **{{totals.confirmed.orgsWithCash}}** groups (State file {{fileDate}}) |
| Accuracy checks (two AI reviewers, not a person) | {{acc.right}} of {{acc.pairs}} new pairs right, {{acc.wrong}} wrong (95% range {{acc.low}}–100%); {{fresh.right}} of 150 earlier pairs right (range {{fresh.low}}–{{fresh.high}}). With 40 recall-test pairs: 0 wrong in 287 decided (147 + 100 + 40); the other 3 of 150 were "can't tell" |
| Recall floor | Confirmed holds only about {{recall.pct}} of the real matches I can find (95% range {{recall.lo}} to {{recall.hi}}), so the total is a floor |
| Second state, Oklahoma | {{ok.cash}} for {{ok.groups}} groups; {{ok.right}} of {{ok.pairs}} checked pairs right, {{ok.wrong}} wrong. "Reported", not "unclaimed" (its file has no claim status) |

**Before this competition:** I built Owed Dec 5–12, 2026 for BUILD 4 ALL: it matches the State's unclaimed-property file to the IRS nonprofit list, with proof and free claim steps. **Built for this competition (from Dec 17, 2026):** an "Is this offer fair?" checker for finder fees, a letter scanner and reply writer, a claim packet, a money check-up, a Chrome extension, a page on where nonprofit money gets lost, fresh data, a new accuracy check, a research page, Oklahoma, Spanish pages. **AI:** Claude Code wrote the code; no AI in the money math.

### Judge's map
- **Creativity & Innovation:** `/check`, `/research`.
- **Execution & Functionality:** `/method`, the live site.
- **Practical Impact & Relevance:** `/check/packet`.
- **Presentation & Clarity:** the video, Spanish pages.
