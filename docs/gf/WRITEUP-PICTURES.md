# Pictures for inside the Devpost write-up — Global FinTech

Made by `node scripts/writeup-pictures/shoot.ts` from http://localhost:3041 (a local build of the gf branch, which is what goes live at https://owed-ashen.vercel.app on the next deploy), from the design approved on Dec 23.
1440x900 viewport at deviceScaleFactor 2, so the PNG files are twice the cut size and stay sharp. Each picture is a plain cut of the page, no browser
chrome. The script stops if the cut does not show the words and numbers its caption names. The caption sits under the picture in the write-up.
The GIF of the core action (type the name, see the money, open the claim kit) is made by `node scripts/writeup-pictures/gif.ts`.

| File | Page | What the judge sees |
|---|---|---|
| writeup/01-home.png | Home, first screen: / | The first screen: $3,977,248 held for 487 nonprofits, and a box to type your group's name. |
| writeup/06-found-money.png | Home, after typing "Somis": / | Type "Somis": Owed finds the church's $1,314.20, has the claim kit ready, and gives the next step. |
| writeup/02-check-verdict.png | Is this offer fair? (made-up 25% offer): /check?amount=1314.20&org=770039617&fee=25&upfront=1&ex=1 | A made-up offer: 25% of $1,314.20, paid up front. Owed says Stop, quotes the law, and shows what the group keeps. |
| writeup/03-claim-packet.png | Claim packet: /check/packet?org=770039617 | The claim packet: a checklist and the State ID for $1,314.20, filled in for this group. Claiming is free. |
| writeup/04-insights.png | Where money gets lost: /insights | Where the money gets lost: one $1,528,861.15 payment is 38.4% of it, so each bar shows payments and groups too. |
| writeup/05-proof.png | Research page, download the data: /research | The research page: the paper, the CSV files and a codebook, free to download. |
| writeup/07-core-action.gif | Home → claim kit | Type a group's name, see the money the State holds, open the claim kit. |
