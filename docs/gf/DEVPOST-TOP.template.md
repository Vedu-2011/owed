**Earlier projects by the same builder:** Second Look (IceHacks Best AI Hack) · Wattch (STEM2Connect Honorable Mention). Those are my earlier projects, not part of Owed.

CBS News told Yolo County Food Bank director Karen Baker that California held its money. "It's my money?" she asked ([CBS, Mar 2026](https://www.cbsnews.com/news/california-unclaimed-property-state-owes-charities-money/)) Owed finds it for **{{totals.confirmed.orgsWithCash}} nonprofits: ${{totals.confirmed.cents}}**.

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
| Accuracy checks (two AI reviewers, not a person) | {{acc.right}} of {{acc.pairs}} new pairs right, {{acc.wrong}} wrong (95% range {{acc.low}}–100%); {{fresh.right}} of 150 earlier pairs right (range {{fresh.low}}–{{fresh.high}}) |
| Recall floor | Confirmed holds only about {{recall.pct}} of the real matches I can find (95% range {{recall.lo}} to {{recall.hi}}), so the total is a floor |
| Second state, Oklahoma | {{ok.cash}} for {{ok.groups}} groups; {{ok.right}} of {{ok.pairs}} checked pairs right, {{ok.wrong}} wrong. "Reported", not "unclaimed" (its file has no claim status) |

**Before this competition:** Owed already existed. I built it Dec 5–12, 2026 for BUILD 4 ALL: it matches the State's unclaimed-property file to the IRS nonprofit list, with proof and free claim steps. **Built for this competition (from Dec 17, 2026):** an "Is this offer fair?" checker for finder fees, a claim packet, a page on where nonprofit money gets lost, fresh data, a new accuracy check, a research page, Oklahoma, Spanish pages. **AI:** Claude Code wrote the code; the matcher, money math and checker use no AI.

### Judge's map
- **Creativity & Innovation:** the offer checker and the "who is left behind" research (`/check`, `/research`).
- **Execution & Functionality:** live site, {{tests}} tests, two blind accuracy checks, a re-runnable download pack (`/method`).
- **Practical Impact & Relevance:** check an offer, print the free claim steps (`/check/packet`).
- **Presentation & Clarity:** the video, five pictures, plain words, Spanish pages.
