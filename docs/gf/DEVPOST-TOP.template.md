**Aiming for: Best Practical Impact.**

**The treasurer of {{example.name}} in {{example.city}} can open Owed, type the church's name, see the {{example.cash}} the State holds, with proof, and print a claim packet.**

**Why this is fintech:** Finders offer to get this money back for a cut. That agreement is a financial contract; Owed checks it against California's 10% cap and flags up-front fees.

Owed found money like this for **{{totals.confirmed.orgsWithCash}} nonprofits: ${{totals.confirmed.cents}}**. One group holds {{skew.topCash}} ({{skew.topShare}}), and the other {{skew.restOrgs}} share {{skew.restCash}}.

**Owed won Best Education & Social Impact at [BUILD 4 ALL](https://devpost.com/software/owed-j7934s).**

**Why I built it:** I read that California is holding [{{state.total}}]({{state.totalUrl}}) in unclaimed property, some for food banks and children's hospitals, and wondered if one person with a laptop could check it for every nonprofit.

![Owed home](docs/gf/writeup/01-home.png)

### Try it in 60 seconds
1. **Check a finder's offer** (made-up: 25% fee, money up front): https://owed-ashen.vercel.app/check?amount={{example.amount}}&org={{example.ein}}&fee=25&upfront=1&ex=1
2. **Print a claim packet:** https://owed-ashen.vercel.app/check/packet?org={{example.ein}}
3. **Where money gets lost:** https://owed-ashen.vercel.app/insights
4. **Chrome extension** (2-minute install): https://owed-ashen.vercel.app/extension shows a group's money on ProPublica

### Results
**Almost every AI-checked match was right; the total is a floor.**

| What | Result |
|---|---|
| Confirmed money the State holds | **${{totals.confirmed.cents}}** for **{{totals.confirmed.orgsWithCash}}** groups (the State file I used, {{fileDate}}). {{claim.started}} has a claim started |
| Accuracy | **{{acc.right}} of {{acc.pairs}} right, {{acc.wrong}} wrong** (two AI reviewers, not a person); 95% range {{acc.low}} to 100%. After a bug fix, three checks: 0 wrong in {{blind.pairs}} decided pairs ({{blind.low}} to 100%), {{fresh.unsure}} unsure. A newer {{a300.pairs}}-pair check ({{a300.again}} rechecked): {{a300.right}} right, {{a300.wrong}} wrong, {{a300.unsure}} unsure |
| Plain name search | Exact legal names find {{base.found}} of Owed's {{base.groups}} groups ({{base.dollarShare}} of the dollars); Owed adds {{base.missed}}. Name search returns {{base.extra}} more properties, but {{base.extraBad}} hit a wrong group or shared name (most others unchecked, not proven wrong) |
| Floor | Confirmed holds only about {{recall.pct}} of the real matches I can find in my first check ({{recall.pairs}} pairs, {{recall.lo}} to {{recall.hi}}); a bigger second check ({{recall2.pairs}} pairs) found about {{recall2.pct}} ({{recall2.lo}} to {{recall2.hi}}). AI reviewers, 95% ranges |
| Second state, Oklahoma | {{ok.cash}} for {{ok.groups}} groups; one hospital holds {{ok.topShare}} of it; {{ok.right}} of {{ok.pairs}} pairs right, {{ok.wrong}} wrong, {{ok.unsure}} unsure (95% range {{ok.low}} to {{ok.high}}). "Reported", not "unclaimed" (its file has no claim status) |

**AI:** Claude Code wrote this event's app code, Codex some tests; no AI runs the matching or money math. **Before this competition:** I built Owed Dec 5–12, 2026 for BUILD 4 ALL: State-to-IRS matching with proof and free claim steps. **Built for this competition (from Dec 17, 2026):** offer checker, letter scanner and reply writer, claim packet, money check-up, Chrome extension, money-loss page, fresh data, new accuracy checks, research page, Oklahoma, more Spanish pages.

**Judge's map:** **Creativity:** https://owed-ashen.vercel.app/check, https://owed-ashen.vercel.app/research. **Execution:** https://owed-ashen.vercel.app/method. **Practical Impact:** https://owed-ashen.vercel.app/check/packet?org={{example.ein}}. **Presentation:** https://youtu.be/pB50a5Devnc
