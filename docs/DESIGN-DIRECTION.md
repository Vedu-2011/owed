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
Checked Dec 19, 2026 on the dev server (live data), 375 and 1440, EN and ES.

- [x] **Squint test.** Blurred, the home page is a pale check on a money-green field with a dotted tear line and a red
  box. It reads as "a check", not "a cream page with a number".
- [x] **Swap test.** Put By the Book, Wattch or Second Look on it and the check, the MICR line and "Pay to the order of"
  stop making sense. It only fits money the State is holding.
- [x] **Zero section-2 items in the diff.** `git diff main...HEAD | grep '^+' | grep -E 'indigo|violet|purple|\bInter\b|border-gray-200|hairline'`
  finds nothing in code (one CSS comment said "hairlines"; I reworded it). Fonts are IBM Plex Sans Condensed + IBM
  Plex Mono, not on the ban list and not used by his other projects. The generic floating-card shadow was removed from
  every component. The 3-card "doors" and the 3-card treasurer steps are now ledger rows. I removed the left stripe I
  had tried on the method file blocks, because the guide lists it as a tell.
- [x] **Hero = real data + one action.** The amount on the check is the live confirmed total from the State file. The one
  action is the search on the payee line. The offer check moved down into the stub's link row.
- [x] **Under 25 words of small text on the first screen.** Issuer + fund (5), file date (5), "Pay to the order of" (5,
  wide screens only), hint "Pick a result to see the proof." (7) = 22. The MICR line is decorative and hidden from
  screen readers. I shortened the hint (EN + ES) because the placeholder already says "Type a group name or a town".
- [ ] **Shots + gate.** See step 7 and 8 results in the handoff.

Known leftovers (not fixed, on purpose):
- "How Owed finds it" and "Treasurer: start here" are still 1-2-3 step lists. Tests pin their content and the steps
  are real instructions, so they stay; they are now plain register rows, not icon cards.
- Inner pages I did not restyle one by one (insights, check, checkup, explore, research, claim, places) pick up the new
  fonts, colors, radius and shadow removal through tokens only.

---

# Round 2: Vedhanth's house style (job ui2/020, Dec 19–20 2026)
Read with `~/Hackathons/_coord/design/VEDHANTH-TASTE.md`. Round 1 (the check) stays the artifact; round 2 adds the
juanmora.co feel on top: huge display type, motion, edge glow, a floating capsule nav and one 3D check. Inspiration only:
no code, images, fonts or words from that site.

## Packages added (step 1)
| Package | Version | License (read from the installed package, Dec 19 2026) |
|---|---|---|
| gsap (incl. ScrollTrigger, SplitText, CustomEase) | 3.15.1 | GreenSock "Standard 'no charge' license" (https://gsap.com/standard-license). The npm README says: "GSAP is now 100% FREE including ALL of the bonus plugins like SplitText … even for commercial use" (thanks to Webflow). No Club key or private registry needed. |
| lenis | 1.3.32 | MIT |
| three | 0.187.0 | MIT |
| @react-three/fiber | 9.8.2 | MIT |
| @react-three/drei | 10.7.9 | MIT |
| @types/three (dev) | 0.187.0 | MIT |
Credit all five in the Devpost "built with" list.
