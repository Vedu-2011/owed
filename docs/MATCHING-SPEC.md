# Owed — matching specification

Planning document for the Owed matching engine. This is not implementation guidance for any real record until the State Controller CSV header and the IRS EO BMF extract are inspected on Dec 5. The Controller download page does not document its columns; see `docs/SOURCES.md`. Keep original source values beside every comparison key.

## 1. Inputs and evidence

An owner candidate has `ownerName`, `ownerCity`, and `ownerZip` when those fields exist in the Controller file. Its street is optional and must remain `null` if the file has no street field. Do not guess the meaning of a column from its name alone. The property record's source ID and holder are evidence for display, not identity keys.

An organization candidate uses IRS EO BMF fields `EIN`, `NAME`, `SORT_NAME`, `STREET`, `CITY`, `STATE`, `ZIP`, `GROUP`, `AFFILIATION`, `STATUS`, and other raw codes as supplied. California scope must be established from `STATE`; do not infer it from city or ZIP. `SORT_NAME` may contain another business name, trade name, chapter name, or local number, so it is a useful comparison field, not proof by itself. `ICO` is an in-care-of contact, not an organization alias. Never use it as the owner name or publish it.

Before matching, preserve source values exactly and derive comparison-only keys. Do not overwrite a source value. Keep the file date and source row identifiers with results so a match can be explained and reproduced.

## 2. Name cleanup

Apply the same deterministic cleanup to owner name, IRS `NAME`, and `SORT_NAME`:

1. Unicode NFKC; trim; lowercase with locale-independent case folding; normalize repeated whitespace.
2. Remove punctuation used only as separators; turn `&` into the token `and`; keep letters and digits. Fold accents for comparison while retaining the original spelling for display.
3. Remove a leading standalone `the`.
4. Normalize legal endings only when they occur as trailing tokens: `incorporated`/`inc.` → `inc`, `corporation`/`corp.` → `corp`, `limited`/`ltd.` → `ltd`, and `company`/`co.` → `co`. Ignore those legal-ending tokens in the similarity score, but do not remove them from stored values. Do not erase tokens in the middle of a name.
5. Normalize only documented, low-risk abbreviations with token boundaries: `assn`/`assoc` → `association`; `fndn` → `foundation`; `ctr` → `center`; `elem` → `elementary`; `pta` → `parent teacher association`; `ptsa` → `parent teacher student association`; `pto` → `parent teacher organization`. Keep an abbreviation expansion flag for the explanation.
6. Do not reorder tokens, drop meaningful words, or translate. `Foundation`, `Association`, `Church`, `School`, `Chapter`, a town name, and numerals can distinguish separate entities.

Compute token similarity with a documented deterministic measure: Jaccard similarity over unique normalized tokens (0–1), and character similarity as `1 - normalized Levenshtein distance` (0–1). The `nameScore` is `100 × (0.6 × token similarity + 0.4 × character similarity)`, rounded to one decimal. For exact normalized equality, set it to 100. Compare both IRS name fields independently and retain the stronger result, with the field (`NAME` or `SORT_NAME`) named in `why`.

An alias is “approved” only when it is explicitly present in `SORT_NAME` or in a later reviewed alias table with provenance. Never make an alias by asking an LLM or by treating a shared word as evidence.

## 3. Address evidence and candidate generation

Normalize ZIP for comparison by trimming spaces and hyphens and comparing the first five digits only when at least five digits are present. ZIP+4 may therefore agree with the same five-digit ZIP. Reject placeholders and malformed values as missing; do not geocode or infer ZIP from city. Normalize city with the same Unicode, case, punctuation, and whitespace rules as names, but do not expand city abbreviations unless a reviewed mapping is added.

For a candidate pair, `addressScore` is a simple evidence summary: exact usable ZIP = 70, exact normalized city = 30, exact normalized street when both sources contain a street = 70 (use the stronger of ZIP or street, plus city up to 30; cap at 100). A shared city or ZIP creates a candidate block but is never identity proof by itself. The Controller file may not expose these fields; absent values score zero and must stay absent.

Candidate generation should consider records sharing an exact usable ZIP, or sharing an exact normalized city and at least one meaningful name token. For short/generic names (for example, only `parent teacher association` or `friends`), require an exact ZIP or street as well as a city to generate a candidate. Always retain competing candidates for ambiguity checks; never keep only the first hit.

## 4. Tier decision (code only)

These thresholds are conservative starting values for the synthetic fixtures. The 300-pair labeled benchmark in `docs/ARCHITECTURE.md` is the authority for later tuning; tune on the dev set only and report every frozen-set miss. Keep the specified gate rules even if a score clears a number.

**Confirmed** only when all are true:

- The strongest organization name comparison is exact after approved cleanup (score 100), or is an explicitly approved `SORT_NAME` / reviewed alias match.
- There is an exact usable ZIP or exact street match. If street is not available in the Controller file, ZIP is required.
- There is no contradictory city, known chapter/local-number conflict, dissolved/invalid-status warning, or unresolved competing candidate.
- It is the unique top candidate with at least a 10-point name-score lead over the next viable candidate.

Confirmed means “the records strongly identify the same organization.” It does not mean the organization owns the property, is entitled to it, or has a claim approved by the State. Only this tier contributes to the headline total, as the architecture specifies.

**Likely** only when all are true:

- `nameScore >= 80`, at least one informative name token agrees, and normalized city matches exactly.
- No known city, ZIP, chapter, local-number, name, or status contradiction exists.
- The candidate is unique by at least 10 name-score points. An exact ZIP is helpful but is not required for Likely.

Likely is displayed as uncertain and is not included in the headline total. A ZIP conflict where both ZIPs are present is a contradiction, not an absent signal.

**Can't tell** in every other case, including missing city for a non-exact pair, generic-name ambiguity, a small top-candidate margin, chapter/DBA uncertainty, a status concern, conflicting address evidence, or insufficient input fields. Keep the reason codes so the UI can explain which evidence is missing or conflicting. No score can override an ambiguity or contradiction gate.

An exact EIN in both input records, if a future source supplies it, is a strong identity key and should be handled as a separate exact-key rule. The current Controller owner-name/city/ZIP contract does not include EIN, so this spec does not assume one exists.

## 5. AI second look

AI may be called only for a bounded gray zone selected by code. It may return `same`, `different`, or `can't tell` plus a short reason grounded in the supplied strings. Provide only the two candidate records and the relevant deterministic comparison evidence. Do not provide contact or personal data. Log model/version, prompt version, input IDs, and answer for reproducibility; respect the project’s $5 hard budget and ledger.

AI cannot create aliases, infer a DBA or chapter relationship, decide that two names are the same from context alone, supply missing addresses or EINs, change a score, change a tier, clear a contradiction, identify ownership or legal entitlement, or affect money totals. An AI `same` is usable only as a second-look annotation when code has an independent exact ZIP or street anchor, as architecture requires. Code still applies all tier and ambiguity gates; absent the required anchor the tier remains Can't tell. Tests replay saved answers and spend nothing.

## 6. Important edge cases

- **Generic PTAs in different places:** “Parent Teacher Association” is not a unique identity. Require location evidence and candidate uniqueness. Same generic name in two cities is never enough for Likely or Confirmed.
- **PTA / PTSA / PTO:** expand the abbreviations as above, but do not assume a PTA and PTO at the same school are the same legal organization. Without a verified alias and unique address evidence, use Can't tell.
- **Chapters and local numbers:** preserve “chapter”, school, neighborhood, and numeric tokens. `SORT_NAME` may document a chapter or local number; it supports candidate generation but does not prove that a parent organization and chapter are identical. Distinct EINs remain separate organizations.
- **DBA / trade names:** accept a DBA only when it appears in `SORT_NAME` or a reviewed alias source. A word-level resemblance or AI suggestion is not enough.
- **Typos:** fuzzy similarity may surface candidates. It never qualifies for Confirmed under the current threshold. A typo can be Likely only at score 80 or higher, exact city, unique margin, and no conflict.
- **Dissolved or exempt-status concern:** do not discard the record silently; keep the raw IRS status and mark it for review. Status codes need an authoritative interpretation before any code maps them to “dissolved.” For fixtures, an explicit synthetic status warning forces Can't tell. IRS listing/status is not proof of current operation or property entitlement.
- **Missing or mismatched address:** missing is not a match. When both ZIPs exist and differ, treat as a conflict even if city agrees. A changed address can be reviewed, but the automatic tier stays Can't tell until supported by an approved rule.
- **Care of names / people:** IRS `ICO` is a contact field, not an alias. Strip a leading “c/o …” fragment from a property owner string only if the inspected source format and an explicit parser rule establish it as a contact prefix; preserve the raw input privately. Never publish person-only records. If it is unclear whether the owner string is an organization or a person, exclude it from published output and flag it for review, consistent with the architecture's organization-only rule.

## 7. Synthetic test pairs

Every organization, city, street, and identifier below is invented for testing. `FIC-*` values are fixture labels, not valid EINs. ZIP values `00001`–`00040` are synthetic fixture tokens, not claims about real postal locations. Names intentionally contain no real organization names. The expected outcomes exercise the gates above; `C` = Confirmed, `L` = Likely, `?` = Can't tell.

| # | Owner name — city / ZIP | IRS fixture — name; city / ZIP | Tier | Why |
|---:|---|---|:---:|---|
| 1 | The Moon Moth Parent Teacher Association — Juniper Hollow / 00001 | FIC-001 · Moon Moth PTA; Juniper Hollow / 00001 | C | Leading The and PTA expansion; exact ZIP; unique. |
| 2 | Copper Comet Foundation, Inc. — Larkspur Vale / 00002 | FIC-002 · Copper Comet Foundation Incorporated; Larkspur Vale / 00002 | C | Legal ending normalization; exact name and ZIP. |
| 3 | Hearth & Hush Association — Moss Lantern / 00003 | FIC-003 · Hearth and Hush Association; Moss Lantern / 00003 | C | Ampersand becomes and; exact location. |
| 4 | Tumbleglass Elementary School PTA — Bramble Ferry / 00004 | FIC-004 · Tumbleglass Elementary School Parent Teacher Association; Bramble Ferry / 00004 | C | PTA expansion; full informative name and ZIP agree. |
| 5 | Winding Kite Youth Center — Silver Thicket / 00005 | FIC-005 · Winding Kite Youth Center; Silver Thicket / 00005 | C | Exact normalized name and ZIP. |
| 6 | Blue Acorn Assn. — Fernbell / 00006 | FIC-006 · Blue Acorn Association; Fernbell / 00006 | C | Approved `assn` expansion; exact location. |
| 7 | Gossamer Lantern Fndn — Pebblewick / 00007 | FIC-007 · Gossamer Lantern Foundation; Pebblewick / 00007 | C | Approved `fndn` expansion; exact ZIP. |
| 8 | Quiet Otter Center — Thistle Cove / 00008 | FIC-008 · Quiet Otter Ctr; Thistle Cove / 00008 | C | Approved `ctr` expansion; exact city and ZIP. |
| 9 | Amber Acorn Parent Teacher Student Association — Saffron Glen / 00009 | FIC-009 · Amber Acorn PTSA; Saffron Glen / 00009 | C | PTSA expansion; exact location. |
| 10 | Paper Moon Parent Teacher Organization — Candlewick / 00010 | FIC-010 · Paper Moon PTO; Candlewick / 00010 | C | PTO expansion; exact location. |
| 11 | Cloudberry Arts Association — Wrenfield / 00011 | FIC-011 · Cloudberry Arts Assn; Wrenfield / 00011 | C | Approved abbreviation; exact ZIP. |
| 12 | Thimble Fox Childrens Workshop — Acorn Reach / 00012 | FIC-012 · Thimble Fox Childrens Workshp; Acorn Reach / 00012 | L | Small typo/word-form difference; strong name, exact city, unique. |
| 13 | Lanternberry Community Garden — Moss Lantern / 00013 | FIC-013 · Lanternberry Community Gardens; Moss Lantern / 00013 | L | Singular/plural variation; strong score and city, no exact ZIP. |
| 14 | Starling Spoon Food Circle — Juniper Hollow / 00014 | FIC-014 · Starling Spoons Food Circle; Juniper Hollow / 00014 | L | One-character plural variation; strong score, same city. |
| 15 | Velvet Acorn Learning House — Fernbell / 00015 | FIC-015 · Velvet Acorn Learning Hous; Fernbell / 00015 | L | Typo is fuzzy only; city exact and unique. |
| 16 | Cloud Ladder Music Guild — Pebblewick / 00016 | FIC-016 · Cloud Ladder Musical Guild; Pebblewick / 00016 | L | Similar informative tokens, score fixture set above 80, city exact. |
| 17 | Quillberry Nature Circle — Bramble Ferry / 00017 | FIC-017 · Quillberry Nature Circles; Bramble Ferry / 00017 | L | Strong name with ending typo; same city, unique. |
| 18 | Little Copper Acorn Club — Silver Thicket / 00018 | FIC-018 · Little Copper Acorn Clubs; Silver Thicket / 00018 | L | Fuzzy plural difference and exact city. |
| 19 | Mossy Teacup Arts Group — Larkspur Vale / 00019 | FIC-019 · Mossy Teacup Art Group; Larkspur Vale / 00019 | L | Strong name score; same city, unique top. |
| 20 | Bramble Bell Animal Helpers — Wrenfield / 00020 | FIC-020 · Bramble Bells Animal Helpers; Wrenfield / 00020 | L | Minor plural variation; city exact and unique. |
| 21 | Parent Teacher Association — Juniper Hollow / 00021 | FIC-021 · Parent Teacher Association; Juniper Hollow / 00022 | ? | Generic name; ZIP conflict and plausible peer candidates. |
| 22 | Parent Teacher Association — Candlewick / 00023 | FIC-022 · Parent Teacher Association; Thistle Cove / 00023 | ? | Generic name with city conflict despite matching ZIP. |
| 23 | The Garden Friends — Wrenfield / 00024 | FIC-023 · Garden Friends; Wrenfield / 00024; FIC-024 · Garden Friends; Wrenfield / 00025 | ? | Two indistinguishable local candidates; not unique. |
| 24 | PTA of Cloudberry School — Moss Lantern / 00026 | FIC-025 · Cloudberry Parent Teacher Association; Moss Lantern / 00026; FIC-026 · Cloudberry Parent Teacher Association Chapter 2; Moss Lantern / 00026 | ? | Chapter/local-number ambiguity; don't collapse entities. |
| 25 | Sunspool School PTA Chapter 4 — Acorn Reach / 00027 | FIC-027 · Sunspool School PTA; Acorn Reach / 00027 | ? | Chapter marker distinguishes the records; parent name alone is insufficient. |
| 26 | The Velvet Whistle — Juniper Hollow / 00028 | FIC-028 · Velvet Whistle Foundation; Juniper Hollow / 00028 | ? | Similar words but Foundation is meaningful; not an exact or strong proven alias. |
| 27 | Hearthglow Helpers DBA Moon-Pebble Pantry — Saffron Glen / 00029 | FIC-029 · Moon-Pebble Pantry; Saffron Glen / 00029 | ? | DBA phrase is in owner string only; no approved alias evidence. |
| 28 | Tin Thistle Youth Center — Bramble Ferry / 00030 | FIC-030 · Tin Thistel Youth Center; Bramble Ferry / 00030 | L | Clear typo, high fuzzy score, exact city, unique; not Confirmed. |
| 29 | Copper Comet Foundation — Larkspur Vale / 00031 | FIC-031 · Copper Comet Foundation; Larkspur Vale / 00032 | ? | Exact name but ZIP conflict; no street anchor. |
| 30 | Paper Moon Parent Teacher Organization — Candlewick / (missing) | FIC-032 · Paper Moon PTO; Candlewick / 00033 | ? | Name/city agree, but missing owner ZIP prevents Confirmed; conservative status. |
| 31 | Blue Acorn Assn — (missing) / 00034 | FIC-033 · Blue Acorn Association; Fernbell / 00034 | ? | Name/ZIP agree but city absent; exact identity gate still requires review. |
| 32 | Starling Spoon Food Circle — Silver Thicket / 00035 | FIC-034 · Starling Spoon Food Circle; Wrenfield / 00035 | ? | ZIP agrees but city conflicts. |
| 33 | Thimble Fox Learning House — Acorn Reach / 00036 | FIC-035 · Thimble Fox Learning House; Acorn Reach / 00036; FIC-036 · Thimble Fox Learning House; Acorn Reach / 00036 | ? | Duplicate IRS-like candidates with identical evidence; tie cannot resolve. |
| 34 | Gossamer Lantern Foundation — Pebblewick / 00037 | FIC-037 · Gossamer Lantern Foundation; Pebblewick / 00037 (synthetic status warning) | ? | Explicit status warning sends the record to review. |
| 35 | Copper Comet Foundation — Larkspur Vale / 00038 | FIC-038 · Copper Comet Foundation; Larkspur Vale / 00038; FIC-039 · Copper Comet Foundation; Larkspur Vale / 00039 | ? | Near-duplicate candidates; top margin below 10. |
| 36 | Garden of the Glass Finch — Thistle Cove / 00040 | FIC-040 · Glass Finch Garden — Thistle Cove / 00040 | ? | Word order is not normalized; token overlap alone cannot confirm. |
| 37 | The Acorn Lantern Society — Moss Lantern / 00001 | FIC-041 · Acorn Lantern Society; Moss Lantern / 00001 | C | Leading The cleanup; exact informative name and ZIP. |
| 38 | The Quiet Comet Elementary — Wrenfield / 00002 | FIC-042 · Quiet Comet Elem; Wrenfield / 00002 | C | Leading The plus approved elementary short form; exact ZIP. |
| 39 | Willow Whistle Association — Fernbell / 00003 | FIC-043 · Willow Whistle Association; Pebblewick / 00003 | ? | Exact name/ZIP but city conflict remains a contradiction. |
| 40 | The Parent Teacher Association of Juniper Hollow — Juniper Hollow / 00004 | FIC-044 · Parent Teacher Association; Juniper Hollow / 00004; FIC-045 · Parent Teacher Association; Bramble Ferry / 00004 | ? | Generic organization name and competing same-ZIP candidate; cannot identify reliably. |

Fixture note: some pairs intentionally include two candidates and therefore reuse the same owner row. Tests should assert the row-level tier after all candidates are considered, not score each pair in isolation. Every claimed fuzzy score and margin above is a fixture expectation to implement explicitly or revise during benchmark tuning; it is not a claim that the formula alone proves identity.
