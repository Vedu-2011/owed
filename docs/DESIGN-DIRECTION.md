# Owed — design direction (redesign-ui, Dec 19 2026)

Read with `~/Hackathons/_coord/design/DESIGN-GUIDE.md` (section 6, Owed row). This file refines that row; it does not replace it.

## The artifact: the uncashed check
Owed is about money that was paid to a group and never cashed: a refund check, a vendor payment, a dormant account the
State now holds. So the page borrows a bank check's materials:
- **Security paper**: a pale green-white sheet with a fine diagonal guilloche weave (the anti-copy pattern on real checks).
- **The check face**: a printed header ("State of California · Unclaimed property"), a date box, the amount set in a
  mono face inside a box, a "pay to the order of" line, and a MICR-style number line along the bottom.
- **The perforation**: a row of punched holes where the check tears off its stub. Below the holes is the **stub**:
  the record of what the check is for. On Owed the stub holds the fine print (how the total is counted, the biggest
  group, claims already started, the scale line). Nothing is cut; it just moves off the check face.
- **The rubber stamp**: the safety line ("Claiming is free. A paid finder can take up to 10%.") is set like a red ink
  stamp, because it is the one warning everyone must see.

## Palette (CSS variables in `app/globals.css`; each color has ONE job)
| Token | Hex | Job |
|---|---|---|
| `--color-money` | `#0B5A3A` | Check green. The money: every dollar amount, the hero field, main buttons. |
| `--color-money-dark` | `#063D27` | Pressed / hover state of check green; footer. |
| `--color-paper` | `#EEF3EC` | Security paper. Page background and the check face. |
| `--color-ink` | `#0F1E17` | All body text. |
| `--color-stamp` | `#B3261E` | Stamp red, the ONE accent. Only for "never pay / free" safety marks and fee warnings. |
| `--color-quiet` | `#46574E` | Secondary text (7:1 on paper). |
| `--color-guilloche` | `#0B5A3A` at 5–9% | The security-paper weave only. |
Status tints (green / amber / gray / rose) stay for match tiers and verdicts on /check, because those are signals people
already learned. They were re-tuned toward the green paper so they don't read as cream.

## Type (assigned pair, loaded with next/font/google)
- **IBM Plex Sans Condensed** 400 / 600 / 700: headlines, UI and body. Condensed like the printed text on a check;
  headlines go to 700 with tight tracking, body stays 400 — big weight jumps, not 400 vs 600.
- **IBM Plex Mono** 400 / 500 / 600: every amount, date and ID, with `tabular-nums`, like the amount box and MICR line.
  Rule in code: an amount is `font-mono tabular-nums`. The old `font-heading tabular-nums` amounts were all switched.
- Scale: hero amount 112px (1440) / 48px (375) vs 19px body = about 6x. Section heads 48px / 32px.
- No font in this pair is on the ban list or used by another of Vedhanth's projects (guide section 6).

## Signature move
**The check and its stub.** The home hero is a real check made from the app's own data: the total Confirmed amount in
the amount box, the group count on the payee line, the State Controller file date in the date box, and a MICR line built
from those same numbers. The search box sits on the "pay to the order of" line, so the one action is literally writing
your group's name on the check. A perforated edge separates the check from its stub (the fine print). The same check face
is used on each group's page for its own total ("Pay to the order of <group>"). The gallery and video can reuse it:
it is one component (`components/home/HeroCheck.tsx`, class `.check-face`, `.perforation`).

## What I removed from the old home page
1. The 7-link nav. Now 4 links + Español: Find a group · Where money gets lost · Is this offer fair? · Method.
   Map, How it decides and Claim help moved to the footer (same routes, nothing deleted).
2. Cream paper (`#FBF8F2`), Source Serif 4 headings and Public Sans. Replaced by the security-paper green and the Plex pair.
3. Five stacked caveat paragraphs under the big number. They now live on the check stub under the perforation, below the
   first screen, with a "How I got this" link to /method. Every caveat is kept, word for word.
4. The white "Is this offer fair?" pill button in the hero (the link is kept in the stub's link row with the same test id).
5. The dark-green rounded safety box (now the red stamp).
6. "Money near you" as a white card inside the hero (now its own band right under the hero).
7. The three equal rounded "door" cards with arrows (now one ruled register list).
8. The numbered-circle "1, 2, 3" step cards in "Treasurer: start here" and "How Owed works" (now check-register rows).
9. Soft-shadow white cards around every top find and small group (now ledger rows on striped register paper).
10. The ALL-CAPS amber kicker above the safety band.

## Slop check (section 5 of DESIGN-GUIDE.md)
Filled in at step 6, below.
