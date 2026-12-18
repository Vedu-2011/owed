# DEVPOST — Owed for Global FinTech Innovation Challenge 2026 (DRAFT 1, gf4, Thu Dec 17, 2026)

Rules for this file:
- **Numbers are only `{{placeholders}}`.** Each one names the data-file field it comes from (table at the bottom). The final job fills
  them from the data files and fails if one is left. Nothing here is a typed number except dates and law text.
- "I", not "we". Plain words. No fake claims: if a part does not ship, cut its lines (marked `[IF SHIPS]`).
- Pages marked `[PAGE]` are being built by gf1/gf3 at the time of writing. Check each name against the live site before submit.

## Project name
Owed

## Tagline (60 characters or less)
Find nonprofit money the State holds, and spot a bad finder

(56 characters. Alternative: "Find lost nonprofit cash. Check any finder's offer." = 51.)

## About the project (paste between the lines)
-----
**In short:** California is holding **${{totals.confirmed.cents}}** that the State's own file ties to **{{totals.confirmed.orgsWithCash}}** nonprofits. Small groups lose money this way when an account closes or a check goes uncashed. Then someone offers to "recover" it for a cut. Owed finds the money, shows the proof, and checks whether a finder's offer is fair, so a treasurer keeps more of what is theirs.

**Before this competition:** Owed already existed. I built it Dec 5–12, 2026 for BUILD 4 ALL. That version matched the State's unclaimed-property file to the IRS list of California nonprofits and let people search, see proof and learn how to claim for free. **Built for this competition (from Dec 17):** the three parts below. Full list of what is old and what is new is in the Disclosure section.

## The problem
A small nonprofit often has about three months of cash or less. In the Nonprofit Finance Fund's 2025 survey, {{sources.nff.share3MonthsOrLess}} of groups said that. The survey had 2,206 groups. When the State is holding a few hundred or a few thousand dollars for them, it matters.

Claiming is free on the State Controller's site. But the State's own brochure says a "finder" may charge up to 10 percent, and the FTC warns that an upfront "processing" fee is a scam. A busy treasurer has no quick way to tell a fair offer from a bad one.

## What's new for this competition
1. **Where nonprofit money gets lost** `[PAGE /insights]`. Confirmed dollars grouped by kind of property (checking account, vendor check, payroll, insurance and so on), by kind of holder (bank, insurer, payroll or vendor, government, other), and the biggest holders by name from the State file. It ends with a short "how to stop this happening" list for treasurers, built from the top property types. The biggest single item is {{insights.topPropertyType.share}} of the dollars, so the page shows property counts next to dollars. "Other" holders are shown honestly: {{insights.byHolderKind.other.sharePct}} of the dollars.
2. **Is this offer fair?** `[PAGE /check]`. A treasurer types in a finder's offer: the fee percent, the amount, whether there is an upfront fee, whether they ask for a bank login. Owed checks it against California's cap and says Fair, Too high, or Walk away, with the law quoted. It also shows what the group keeps. A group-by-group version: on this group's {{example.group.cash}} the cap is {{example.group.capDollars}}. Plain rules in code. No AI, no data stored. `[PAGE /check]`
3. **Fresh data.** The State published a newer file on Dec 16, 2026. I re-ran the whole match on it `[IF SHIPS]`. {{insights.newSince.newGroups}} groups and ${{insights.newSince.newCash}} are new since Dec 2. `[IF NOT: "The State's file is dated {{insights.fileDate}}. I checked for a newer one and said so."]`
4. **Spanish** for the new pages. `[IF SHIPS]`
5. **A new accuracy check** on newly matched pairs, by AI reviewers (not a person): {{accuracy.round2.same}} of {{accuracy.round2.called}} right. `[IF SHIPS]`

## What it does (the old parts, still in the app)
Search for a group or a town. A group page lists each amount with its State ID and a plain sentence on why I think it is that group. Every match is Confirmed or Likely, and only Confirmed is added into the big number. A three-step claim page, a "tell this group" notice, a county and town map, a "this is not us" button, and a page where you type two names and watch the computer decide.

## The law in plain words (what the checker uses)
California Code of Civil Procedure §1582, read in the State Controller's law book (Feb 2026):
- The fee may be "not in excess of 10 percent of the recovered property."
- An agreement is invalid if it "requires the owner to pay a fee or compensation prior to approval of the claim".
- The finder must tell the owner what the property is, that the Controller holds it, and where to claim it directly.
The cap does not apply to county probated estates. The checker says it covers cash property claims by a finder, and it cannot know your whole situation.

## How I built it
Two public files: the State Controller's unclaimed-property download (dated {{insights.fileDate}}) and the IRS list of tax-exempt groups (dated {{insights.irsDate}}). Plain code cleans names, scores pairs and sets a tier. Money is added by code only. A privacy filter drops rows that look like a person before anything is saved. The pages are made from small data files built ahead of time, so they load on a slow phone. The offer checker is a short list of rules with tests for each one. {{tests.count}} automated tests pass.

## Challenges
- The biggest property is {{insights.topPropertyType.share}} of the dollars, so a chart of dollars alone would just be one bar. I show counts too.
- Being strict makes the number small. I chose a smaller true number over a bigger guess.
- The first accuracy test found a real bug in my rules. I fixed it without touching other rules, and I say so on the Method page.

## Limits (please read)
- **For learning and checking only. Not financial or legal advice.** The checker is a classroom tool and can be wrong.
- Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.
- A match can be wrong. No result does not mean nothing is owed.
- "Up to {{insights.finderFee.maxFeesAvoided}} in fees" is a ceiling: it assumes every group paid a finder the full 10%. It is not money anyone saved.
- Accuracy numbers come from AI reviewers, not a person, on small samples.
- Only California. [IF A SECOND STATE SHIPS, REPLACE THIS LINE; if not, leave it out. Never say I looked at one unless gf2's final note says so.]
- Real people are not shown. Rows that look like a person are removed.

## Disclosure
**Pre-existing work.** Owed (BUILD 4 ALL, Dec 5–12, 2026): the matcher, privacy rules, search, group pages, claim steps, map, "how it decides", Method page and first Spanish pages. https://devpost.com/software/owed-j7934s
**New for this event (from Dec 17, 2026):** the list above, taken from the git history after Dec 17, 5:30 PM PT. `[final job pastes the real list from docs/gf/DISCLOSURE.md]`
**AI help.** Claude Code wrote the code from my plans. Claude chat helped me plan. Blind Claude reviewers (not a person) labeled name pairs in the accuracy checks. There is no AI in the matcher or the money math, and the site makes no AI call.
**What I made myself.** The idea, the rules and tiers, what to show and what to hold back, the safety wording, and the choice of what is new.
**Third party.** Public State and IRS files; Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis. Licenses: Method page credits.

## Sources
- State Controller, Download Unclaimed Property Records: https://sco.ca.gov/upd_download_property_records.html (file dated {{insights.fileDate}})
- IRS, Exempt Organizations Business Master File: https://www.irs.gov/charities-non-profits/exempt-organizations-business-master-file-extract-eo-bmf (dated {{insights.irsDate}})
- State Controller, Unclaimed Property Law and Regulations (CCP §1582, Feb 2026): https://www.sco.ca.gov/files-upd/guide_upd_updlaw.pdf
- State Controller brochure ("you may directly claim your property free of charge."): https://www.sco.ca.gov/Files-EO/ucp_brochure.pdf
- FTC, "How to handle unexpected calls about unclaimed funds" (Mar 30, 2026): https://consumer.ftc.gov/consumer-alerts/2026/03/how-handle-unexpected-calls-about-unclaimed-funds
- Nonprofit Finance Fund, 2025 State of the Nonprofit Sector Survey: https://nff.org/wp-content/uploads/NFF-2025-Survey-Executive-Summary-1.pdf
- NAUPA, FY2025 report (states returned a large total): https://unclaimed.org/wp-content/uploads/NAUPA-FY-25-Report.pdf
- Full list with dates and quotes: docs/SOURCES.md
-----

## Built with
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zod, DuckDB, Parquet, Vitest, Playwright, axe-core, Vercel, Upstash Redis

## Try-it links
- Live site: <LIVE URL, https://owed-ashen.vercel.app unless a new one is set>
- Code repo: <REPO URL or none>
- Video (2:30 or less): <VIDEO URL>

## Prize picks
Best Practical Impact and Best Innovation. (Prizes are 1st, 2nd, 3rd, Best Innovation, Best Practical Impact.)

## Placeholder map (every `{{...}}` → its data field)
| Placeholder | Comes from | File |
|---|---|---|
| totals.confirmed.cents / .orgsWithCash | `totals.confirmed.cents`, `totals.confirmed.orgsWithCash` | public-data/live/index.json |
| insights.fileDate / irsDate | `fileDate`, `irsDate` | public-data/live/insights.json (gf2 writes it; contract in prompts/gf-plan.md) |
| insights.topPropertyType.share | largest `byPropertyType[].cash` ÷ `totals.cash` | insights.json |
| insights.byHolderKind.other.sharePct | `byHolderKind[kind=other].cash` ÷ `totals.cash` | insights.json |
| insights.finderFee.maxFeesAvoided | `finderFee.maxFeesAvoided` | insights.json |
| insights.newSince.newGroups / newCash | `newSince.newGroups`, `newSince.newCash` (null → cut that line) | insights.json |
| example.group.cash / capDollars | a real group page's amount × 10%, by code | public-data/live/orgs/<ein>.json (gf3's check lib) |
| accuracy.round2.same / called | new blind-check result | gf2's accuracy file (path in gf2 handoff) |
| tests.count | last full `npx vitest run` | run output |
| sources.nff.share3MonthsOrLess | "52%" (NFF 2025 exec summary) | docs/SOURCES.md row, quote ≤15 words |

Dates and law text above are typed because they are quotes from a source, not computed numbers.
