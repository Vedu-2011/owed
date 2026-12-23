**Aiming for: Best Practical Impact.**

**Why this is fintech:** Owed checks a financial contract, a finder's fee, against California's 10% cap, flags up-front fees, and helps a group claim free.

**Owed won Best Education & Social Impact at BUILD 4 ALL (Dec 2026).** 

The treasurer of {{example.name}} in {{example.city}} can open Owed, search the group's name and see the {{example.cash}} the State holds, with proof. Then check a finder's offer, print the claim kit and file free with the State. Owed does this for **{{totals.confirmed.orgsWithCash}} nonprofits: ${{totals.confirmed.cents}}**. One group holds {{skew.topCash}} ({{skew.topShare}}); without it, {{skew.restCash}} for {{skew.restOrgs}} groups.

**Why I built it:** In November 2026 I read that California is holding [{{state.total}}]({{state.totalUrl}}) in unclaimed property, some of it for food banks and churches, and I wondered if one person with a laptop could check it for every nonprofit. **So I built Owed: it finds nonprofits' money, often small amounts, shows proof, and checks whether a finder's offer is fair.**

![Owed home page](docs/gf/writeup/01-home.png)

### Try it in 60 seconds
1. **Check a finder's offer** (made-up: 25% fee, money up front): https://owed-ashen.vercel.app/check?amount={{example.amount}}&org={{example.ein}}&fee=25&upfront=1&ex=1
2. **Print a claim packet:** https://owed-ashen.vercel.app/check/packet?org={{example.ein}}
3. **See where money gets lost:** https://owed-ashen.vercel.app/insights
4. **Chrome extension** (2 minutes to install): https://owed-ashen.vercel.app/extension puts a group's money on its ProPublica page

### Results
| What | Result |
|---|---|
| Confirmed money the State holds | **${{totals.confirmed.cents}}** for **{{totals.confirmed.orgsWithCash}}** groups (State file {{fileDate}}). {{claim.started}} has a claim started |
| Accuracy | **{{acc.right}} of {{acc.pairs}} right, {{acc.wrong}} wrong** (two AI reviewers, not a person) from names, city and ZIP; 95% range {{acc.low}} to 100%. Three checks after a bug fix: 0 wrong in {{blind.pairs}} decided pairs ({{blind.low}} to 100%), {{fresh.unsure}} more unsure |
| Plain name search | Exact legal names find {{base.found}} of Owed's {{base.groups}} groups ({{base.dollarShare}} of the dollars); Owed adds {{base.missed}}. It returns {{base.extra}} more properties: {{base.extraBad}} hit a wrong group or shared name; most others are unchecked, not proven wrong |
| Floor | Confirmed holds only about {{recall2.pct}} of the real matches I can find ({{recall2.pairs}} pairs, AI reviewers, 95% range {{recall2.lo}} to {{recall2.hi}}), so the total is a floor. First, smaller check: {{recall.pct}} ({{recall.pairs}} counted pairs, {{recall.lo}} to {{recall.hi}}) |
| Second state, Oklahoma | {{ok.cash}} for {{ok.groups}} groups; one hospital holds {{ok.topShare}} of it; {{ok.right}} of {{ok.pairs}} pairs right, {{ok.wrong}} wrong, {{ok.unsure}} unsure (95% range {{ok.low}} to {{ok.high}}). "Reported", not "unclaimed" (its file has no claim status) |

**AI:** Claude Code wrote this event's app code, Codex some tests; none in the money math. **Before this competition:** I built Owed Dec 5–12, 2026 for BUILD 4 ALL: State file matched to the IRS nonprofit list, with proof and free claim steps. **Built for this competition (from Dec 17, 2026):** an offer checker, a letter scanner and reply writer, a claim packet, a money check-up, a Chrome extension, a page on where money gets lost, fresh data, a new accuracy check, a research page, Oklahoma, more Spanish pages.

**Judge's map:** **Creativity:** `/check`, `/research`. **Execution:** `/method`. **Practical Impact:** `/check/packet`. **Presentation:** the video.
