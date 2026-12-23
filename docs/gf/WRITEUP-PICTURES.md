# Pictures for inside the Devpost write-up — Global FinTech

Made by `node scripts/writeup-pictures/shoot.ts` from http://localhost:3001 (a local build of the gf branch, which is what goes live at https://owed-ashen.vercel.app on the next deploy). 1600 px wide layout at deviceScaleFactor 2
(so the PNG files are 3200 px wide and stay sharp). The caption on each picture is read from the data files
(docs/gf/fill.ts), and the script stops if the cut picture does not show the numbers the caption names. Rerun after any data change.

| File | Page | Caption on the picture |
|---|---|---|
| writeup/01-home.png | / | California is holding $3,977,248.02 for 487 nonprofits (State file of Dec 16, 2026). $753,010.61 of it already has a claim started. A treasurer can search for their group or check a finder's offer right away. |
| writeup/02-check-verdict.png | /check?amount=1314.20&org=770039617&fee=25&upfront=1&ex=1 | A finder wants 25% of $1,314.20, paid up front. Owed says Stop: California caps finder fees at 10%, and paying before the claim is approved isn't allowed. Claim it yourself and keep $1,314.20. Take the offer and keep $985.65. |
| writeup/03-claim-packet.png | /check/packet?org=770039617 | One printable page for one group: what the State holds ($1,314.20), who sent it, and the free steps on the State's own site. A finder could take up to $131.42. The group doesn't have to pay anyone. |
| writeup/04-insights.png | /insights | Commissions are 38.4% of Confirmed dollars, and that is one single payment of $1,528,861.15. So the chart shows how many payments and groups sit behind each bar, not just dollars. |
| writeup/05-proof.png | /research | Two blind AI reviewers (not a person) called 100 of 100 new matches right (95% range 96.3% to 100%). The hard part: the Confirmed list holds only about 17% of the real matches I can find in my first recall check; a bigger second check found about 20% (13% to 25%). So the headline is a floor. |
