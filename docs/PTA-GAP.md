# PTA GAP — why are school and PTA names almost never matched? (job JJ, Dec 11 2026)

**Analysis only. The engine was not changed, nothing was republished, no rule is applied.** The planner decides whether to build anything.
Counts and dollars only. Twenty real example pairs are in the private file `DATA_DIR/bench-private/pta-gap.md` (never copy it into the repo).
Re-run: `node --env-file-if-exists=.env.local scripts/pta-gap/pta-gap.mjs` (reads the loader parquet files + `match/matches.parquet`; about 1 minute, $0).
Data: Controller file 2026-12-02, IRS file 2026-11-10, matches from the final engine on `next` (608 Confirmed / 45 Likely properties before the publish filter).

## The short answer
1. **The "$12.2M in 4,369 school / PTA / booster properties" is mostly not PTAs.** 2,857 properties / $8.90M (73%) are names with UNIVERSITY or COLLEGE in them.
   Real PTA + PTSA + PTO + booster names are **389 properties / $632,394** (183 PTA-type / $307,795; 206 booster / $324,599). Owed has already proven 9 of them ($23,889).
2. **Most of the 389 are not in the IRS file under a similar name at all.** Even with every condition loosened (same words anywhere in California) only 81 of the 362 PTA/booster names that carry a type word and enough other words to compare have any IRS group with the same words. The rest have no IRS twin to find.
3. **Where an IRS twin does exist, the engine usually misses it for a boring reason: street spelling.** It compares street text exactly, so "AVENUE" vs "AVE", "DRIVE" vs "DR", "01" vs "1", or a cut-off ending counts as "different street" and blocks Confirmed.
   Worse, when that happens the engine's report for the property shows a different, weak candidate (it prefers the first candidate with no flags), so the property is filed as "name differs / several candidates". That label is wrong for most of the PTA twins (20 of the 27 below).
4. **A safe PTA rule adds very little money: about 17 properties / $18,008 (at most 27 / $26,525). The same street fix across all organization names is over 20 times bigger (about 207 properties / $588K, about +18% on the $3.23M proven)** — but that one is engine-wide, not a PTA rule, and needs a precision check first.

## Step 1 — why the 4,369 did not reach Confirmed (each property in one bucket; first line that hits wins)
Same 4,369 properties / $12,234,715.34 as the scale job ("school" rule in `docs/DATA-NOTES.md`). "Best candidate" = what the engine kept for the property.

| # | Bucket | Properties | Reported cash |
|---|---|---|---|
| 0 | Already Confirmed | 107 | $418,252.68 |
| 1 | Already Likely | 10 | $101,690.34 |
| 2 | No IRS candidate at all (the engine found none to compare) | 944 | $2,501,288.25 |
| 3 | Looks like a school district, a public campus or a university itself (not an IRS nonprofit, or only a campus listed on another group's record) | 649 | $2,027,260.64 |
| 4 | Name differs (the best IRS name is not close; includes "name weak + several candidates") | 2,586 | $6,984,903.10 |
| 5 | Several candidates, names otherwise fine | 1 | $750.00 |
| 6 | Candidate found, but the city is different | 7 | $16,505.77 |
| 7 | Name fits, but street or ZIP is different | 65 | $184,064.56 |
| | **Total** | **4,369** | **$12,234,715.34** |

By kind (words in the owner name; first match wins): university / college 2,857 / $8,900,786 · school / academy 898 / $1,868,777 · school district / board 225 / $832,759 · booster club 206 / $324,599 · PTA / PTSA / PTO 183 / $307,795.
PTA + booster only: 6 + 3 Confirmed · 1 Likely · 36 no candidate · 322 name differs · 5 city · 16 street/ZIP (see the JSON in the private folder for every kind × bucket).
Caution: bucket 4 is inflated by the "first candidate with no flags wins" habit described above; the real PTA name gap is smaller than its count.

## Step 2 — how IRS writes California PTA units, and what a safe rule could add
- IRS file (California, 204,755 groups): **3,243 PTA units are named with the state PTA's one long name** (33 spellings), and the real unit name ("<SCHOOL> ELEMENTARY PTA", often with a unit number in front) is in SORT_NAME. 3,285 units carry group-exemption number 0646. Another 689 groups have PTA/PTSA/PTO in their own name; 636 mention PTO; 3,173 mention BOOSTER.
- **The engine already reads SORT_NAME and already handles the unit-number / group pattern.** So the name rule is not what blocks PTAs. (Spec rule: an alias counts when it is in SORT_NAME.)
- 14 owners ($9,063) use only the state PTA's long name, with no school name or a bare unit number. That cannot point to one unit. They must stay Can't tell.

**The rule tried on paper (not applied):** owner name is PTA / PTSA / PTO / booster type · IRS NAME or SORT_NAME has the same type (PTA ≠ PTO ≠ PTSA) and the same words once the unit number, "SCHL"→"SCHOOL", "ELEM"→"ELEMENTARY" and plurals are cleaned · same 5-digit ZIP · same city · IRS status 01 · **exactly one** IRS group fits · none of name / alias / chapter / status / legal-ending trouble flagged by the engine.

| Funnel | Properties | Reported cash |
|---|---|---|
| PTA / PTSA / PTO / booster names with a type word and enough other words to compare (state-name-only owners left out) | 362 | $601,112 |
| …with a same-type, same-words IRS group in the same ZIP and city | 37 | $43,569 |
| …of which already Confirmed | 8 | $13,889 |
| …of which dropped (engine flagged trouble) | 2 | $3,156 |
| …dropped for several IRS groups fitting | 0 | — |
| **New safe pairs** | **27** | **$26,525** |
| – street agrees (same text, same after folding AVENUE/AVE, or same house number + street word) AND level words (elementary / middle / high) identical | 12 | $11,638 |
| – street agrees, but one side has no level word ("X PTA" vs "X ELEMENTARY PTA") | 5 | $6,369 |
| – street really different or missing | 10 | $8,517 |

**What a safe rule could add: about 17 properties / $18,008 as Confirmed (street agrees); the other 10 / $8,517 are name + ZIP + city twins with a different street and should be at most Likely.** (not applied)
By type of the 27: PTA 18 · booster 8 · PTSA 1. By what the engine said: 7 "name fits, street differs (only blocker)", 20 "name score too low / several" (the hidden-twin problem).
Looser versions find almost nothing more: same words + same city (any ZIP) 49, same words + same ZIP (any city) 43, same words anywhere in California 81 (these counts are properties that have *any* twin, before the uniqueness and street checks).

## Step 2b — the bigger finding: street spelling, for every kind of name
Whole organization pool, not only schools. Exact name (letters, "&", legal ending and leading "THE" folded) + same ZIP + same city + exactly one IRS group, engine says Can't tell:

| How the two streets compare | Properties | Reported cash |
|---|---|---|
| Same after folding AVENUE/AVE, DRIVE/DR, leading zeros, suite | 149 | $470,459 |
| Same house number + first street word (ending cut off) | 58 | $117,207 |
| **Street written differently, same street — subtotal** | **207** | **$587,666** |
| Really a different street | 348 | $838,824 |
| One side a P.O. box (engine does not call this a conflict; other flags hold it) | 18 | $22,226 |
| One street missing | 3 | $32,530 |

School-looking part of the "same street, written differently" line: 38 properties / about $95K (includes 16 university / college and 2 district names; those are the least certain).
So the single cheapest fix in the whole engine may be street-suffix folding in `engine/normalize.ts`, not anything PTA-specific. It is an engine change (needs the 300-pair benchmark rerun, a rematch and a republish).

## Not measured / limits (honest)
- **Precision of the new pairs was not measured.** The 20 private examples look right by eye (same school unit name, same ZIP and city, often the same street); nobody labeled them against the sources. Before building: hand-label the 17 PTA pairs and about 40 of the 207 street-spelling pairs.
- My cleanup (unit number out, a few short forms spelled out) is written for this analysis only, not the engine's normalizer; the two may differ at the edges.
- Kinds use the scale job's rough word sort. "Looks like a district / campus" is by owner-name words plus the engine's `host_campus_name` flag; it was not checked against any list of public schools.
- The Confirmed count here (107 school-looking) is from `match/matches.parquet`; the published Confirmed total (586 properties overall) drops a few after the publisher's people check.
- Dollars are the Controller's reported cash. Owed does not know who is entitled to it.

## Decision for the planner (tonight)
- PTA-only rule: +17 properties / $18K Confirmed (+$8.5K Likely). Real, but tiny next to the $3.23M headline; not worth engine risk before the Fri 8 PM freeze by itself.
- Street-spelling fix (engine-wide): about +207 properties / +$588K if precision holds. Needs a 40-pair label check, benchmark rerun and republish. Worth it only if there is time.
- Either way, the home page can say honestly: "most of the money in school-looking names is universities and colleges, and most PTAs are not in the IRS file under a name we can find."
