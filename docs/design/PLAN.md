# Owed — design plan (one look for every page)
claude-b, Sat Dec 5, 2026. The lead applies this to app/layout.tsx + app/globals.css on day 2. Lanes follow it.

## Feel
A calm, trustworthy public notice. Warm paper, dark ink, one money green. Big plain numbers. Nothing flashy:
the money and the proof are the show.

## Type
- Body and UI: **Public Sans** (free, Google Fonts; made for US government sites; very readable).
- Headings and big money numbers: **Source Serif 4**, weight 600.
- Load both with `next/font/google` in app/layout.tsx (lead), as `--font-sans` and `--font-heading`. Drop Geist.
- Sizes (phone → 1920 px): body 17 → 19 px, line height 1.55. h1 30 → 48. h2 22 → 30. Small text never under 15 px.
- Lines of reading text max 65 characters wide (`max-w-prose`).
- Money always uses `tabular-nums` so digits line up.

## Colors (contrast checked Dec 5 with the WCAG formula; all text pairs pass AA, most AAA)
| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--paper` | #FBF8F2 | page background | — |
| `--card` | #FFFFFF | cards (with soft shadow) | — |
| `--ink` | #1C2420 | main text | 15.0 on paper |
| `--muted` | #55605A | dates, helper text | 6.2 on paper |
| `--green` | #0E5A3A | money, main buttons, links | 7.8 on paper; white on it 8.3 |
| `--green-tint` | #DDEFE4 | Confirmed chip, money panels | text #0B4A30 on it 8.6 |
| `--amber-tint` | #FBEFD3 | Likely chip | text #6B4200 on it 7.7 |
| `--gray-tint` | #ECEAE4 | Can't tell chip | text #45484A on it 7.7 |
| `--rose-tint` | #FBE4E1 | warnings ("never pay anyone") | text #7A1F1F on it 8.5 |
| `--focus` | #B45309 | 3 px focus ring, 2 px offset | 4.7 on paper |
No purple, no gradients, no dark mode on day 1.

## Space and shape
- Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64 px. Page side padding 16 px on phone, 32 px from 768 px.
- One column on phone. From 1024 px: content max 72 rem, two columns only where it helps (search + result).
- Cards: white on paper, radius 16 px, padding 20–24 px, shadow `0 1px 2px rgb(28 36 32 / .06), 0 4px 16px rgb(28 36 32 / .06)`.
- **No thin gray hairline borders anywhere** (no `border` on cards, tables or inputs). Separate things with space and
  tinted backgrounds. Inputs: tinted `#F1EEE6` at rest, 2 px `--ink` outline only while focused.
- Tap targets at least 48 px tall. Buttons: full width on phone.
- Never put cards inside cards.

## Money
- Headline totals: whole dollars, `$12,340` — never cents, never "$12.3K".
- A single property: exact, `$1,204.56`.
- Amount unknown (shares, a deposit box): the words "Not cash (stock or a safe deposit box)", never `$0`.
- Every total has its file date right under it in `--muted`: "From the State's file of <date>."
- The headline counts **Confirmed only** and says so in words.

## The three tiers (color is never the only signal: always the word, plus a shape)
| Tier | Chip | Words under it |
|---|---|---|
| Confirmed | `--green-tint` bg, ✓ icon, "Confirmed" | The match's own reasons from code (e.g. "Same name · same ZIP"), then "Counted in our total." Never claim a street match the record doesn't have. |
| Likely | `--amber-tint` bg, ≈ icon, "Likely" | "Very close name, same city. Check it before you claim." |
| Can't tell | `--gray-tint` bg, ? icon, "Can't tell" | "Could be yours. Look it up yourself on the State's site." |
Chips are pills (radius 999 px), 15 px semibold text, icon `aria-hidden`, the word is the label.

## Words
- 6th-grade words, short sentences, "you" and "your group". Say what to do next.
- Never use: unlock, seamless, empower, leverage, journey, delve, robust, cutting-edge, revolutionize, "AI-powered",
  "in today's world", exclamation marks.
- Never "first ever". Never call it "free money": it's the group's own money.
- Every page carries the same line (a `--rose-tint` panel on /claim, plain footer text elsewhere):
  "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim."

## Tiny examples (numbers and names are made up)
**1. Headline (home)**
```tsx
<p className="font-heading text-5xl xl:text-7xl font-semibold tabular-nums text-(--green)">$48,210</p>
<p className="text-lg">found for 312 charities and PTAs. Confirmed matches only.</p>
<p className="text-[15px] text-(--muted)">From the State's file of Dec 4, 2026.</p>
```
**2. Tier chip**
```tsx
<span className="inline-flex items-center gap-1.5 rounded-full bg-(--green-tint) px-3 py-1 text-[15px] font-semibold text-[#0B4A30]">
  <Check aria-hidden className="size-4" /> Confirmed
</span>
```
**3. Property row (no borders: a white card on paper)**
```tsx
<li className="rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)]">
  <p className="font-heading text-2xl tabular-nums">$1,204.56</p>
  <p className="text-(--muted)">Uncashed check · sent by Sample Bank · 2023</p>
</li>
```
**4. The main action**
```tsx
<a href="https://claimit.ca.gov/" className="flex min-h-12 w-full items-center justify-center rounded-xl bg-(--green) px-6 text-lg font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--focus) sm:w-auto">
  Go to the State's claim site
</a>
```
