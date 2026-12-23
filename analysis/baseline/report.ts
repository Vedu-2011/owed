// Renders analysis/baseline/REPORT.md from the numbers in results.json. Do not edit REPORT.md by hand.

import { EXTRA_LABELS, type ExtraCategory, type Part1, type Part2, type WholeFile } from "./compare";

export interface BaselineOut {
  by: string; fileDate: string; irsDate: string;
  inputs: { stateRowsOwedReads: number; stateRowsWholeFile: number; irsOrgs: number; labelledPairs: number };
  rule: string; part1: Part1; part2: Part2;
  publishedProperties: { published: number; withCash: number; withoutCash: number };
  wholeFile: WholeFile;
  rescore: { properties: number; sameTier: number; sameBestGroup: number };
  mostSharedLegalName: { name: string; irsOrgs: number };
}

const n = (x: number) => x.toLocaleString("en-US");
const usd = (x: number) => `$${x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const millions = (x: number) => `$${(x / 1e6).toFixed(2)} million`;
const pct = (a: number, b: number) => `${((100 * a) / b).toFixed(1)}%`;

const REASON_WORDS: Record<string, string> = {
  not_offered_by_owed_search: "Owed's search never offers this group (another city, no shared ZIP or street)",
  zip_conflict: "ZIP disagrees", street_conflict: "street disagrees", city_conflict: "city disagrees",
  chapter_conflict: "chapter number disagrees", status_warning: "IRS status warning",
  no_reason: "nothing wrong with the pair on its own (held back for another reason, e.g. a competing group)",
};

/** Why this table says 772 properties when Owed's headline says 782. Written only from the numbers. */
export function publishedCountNote(pp: BaselineOut["publishedProperties"]): string {
  return `**Property counts:** Owed's published headline counts ${n(pp.published)} Confirmed properties. This table counts the ${n(pp.withCash)} that have a cash amount and sit in a group with Confirmed dollars above $0. The other ${n(pp.withoutCash)} carry $0, so the dollars are the same either way.`;
}

/** The headline sentence, written only from the numbers. */
export function headline(p1: Part1): string {
  return `A plain name search finds ${n(p1.foundGroups)} of Owed's ${n(p1.groups)} Confirmed groups `
    + `(${usd(p1.foundDollars)} of ${usd(p1.dollars)}); Owed finds the other ${n(p1.missedGroups)} (${usd(p1.missedGroupsDollars)}).`;
}

function part1Section(p: Part1, pp: BaselineOut["publishedProperties"]): string {
  const reasons = p.reasons.map((r) => `| ${r.label} | ${n(r.properties)} | ${usd(r.dollars)} | ${n(r.groups)} |`).join("\n");
  const examples = p.examples.map((e) => `| ${e.stateName} | ${e.irsName}${e.irsOtherName ? ` (other name: ${e.irsOtherName})` : ""} | ${p.reasons.find((r) => r.reason === e.reason)?.label ?? e.reason} |`).join("\n");
  return `## 1. How much of Owed's Confirmed list the plain search finds

| | Groups | Properties (with cash) | Dollars |
|---|---:|---:|---:|
| Owed Confirmed (published) | ${n(p.groups)} | ${n(p.properties)} | ${usd(p.dollars)} |
| Plain search finds | **${n(p.foundGroups)}** (${pct(p.foundGroups, p.groups)}) | ${n(p.foundProperties)} | **${usd(p.foundDollars)}** (${pct(p.foundDollars, p.dollars)}) |
| Plain search misses | **${n(p.missedGroups)}** (${pct(p.missedGroups, p.groups)}) | ${n(p.missedProperties)} | ${usd(p.missedDollars)} |

${publishedCountNote(pp)}

A group counts as found when at least one of its Confirmed properties comes up. ${n(p.foundGroupsAllProperties)} groups come up with every property; the other ${n(p.foundGroups - p.foundGroupsAllProperties)} found groups are missing at least one property, so the plain search finds only part of their money. All missed properties together are worth ${usd(p.missedDollars)}: ${usd(p.missedGroupsDollars)} in the ${n(p.missedGroups)} groups it misses entirely and ${usd(p.missedDollars - p.missedGroupsDollars)} in groups it finds only in part.

### Why it misses (counted by code, first reason that fits)

| Reason | Properties missed | Dollars | Groups missed entirely |
|---|---:|---:|---:|
${reasons}

"Groups missed entirely" uses the reason for the group's biggest missed property. Reasons with zero are left out of the table: **no miss is a spelling difference, a DBA inside the State name or anything else**. That is not because the plain search handles them. Owed's Confirmed tier itself needs an exact name after its own clean-up (engine/normalize.ts), so Owed does not catch misspellings either.

### Real examples (all already public on Owed's group pages)

| State owner name | IRS legal name | Reason |
|---|---|---|
${examples}
`;
}

function part2Section(p: Part2, mostShared: BaselineOut["mostSharedLegalName"]): string {
  const order = Object.keys(EXTRA_LABELS) as ExtraCategory[];
  const rows = p.categories.sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category)).map((c) => {
    const lab = c.labelled.pairs ? `${c.labelled.same} same, ${c.labelled.different} different, ${c.labelled.cantTell} can't tell (of ${c.labelled.pairs})` : "none labelled";
    const reasons = Object.entries(c.owedReasons).sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([k, v]) => `${REASON_WORDS[k] ?? k}: ${n(v)}`).join("; ");
    return `| ${c.label} | ${n(c.pairs)} | ${n(c.properties)} | ${usd(c.dollars)} | ${reasons} | ${lab} |`;
  }).join("\n");
  const get = (k: ExtraCategory) => p.categories.find((c) => c.category === k);
  const wrong = (get("published_for_other_group")?.properties ?? 0) + (get("name_shared_by_several_groups")?.properties ?? 0);
  const wrongDollars = (get("published_for_other_group")?.dollars ?? 0) + (get("name_shared_by_several_groups")?.dollars ?? 0);
  const other = get("published_for_other_group");
  return `## 2. What the plain search returns that Owed did not confirm

Run for every California nonprofit at once, the plain search returns ${n(p.hitPairs)} (property, group) pairs on ${n(p.hitProperties)} State properties. Leaving out Owed's published Confirmed pairs and ${n(p.paidOrNoAmountPairs)} pairs that are already paid or have no cash amount, **${n(p.extraPairs)} extra pairs remain, on ${n(p.extraProperties)} properties worth ${usd(p.extraDollars)}**. One property can show up for several groups when several nonprofits share the exact legal name, which is why there are more pairs than properties. Each property is counted in one row only.

| What Owed says about the extra pair | Pairs | Properties | Dollars | Owed's own reasons for this pair (top 3, by pair) | Earlier blind labels on these exact pairs |
|---|---:|---:|---:|---|---|
${rows}

### What this means

- **Wrong-group or can't-pick hits: ${n(wrong)} properties (${usd(wrongDollars)}).** ${other ? `In ${n(other.properties)} properties (${n(other.pairs)} pairs) Owed already matched the money to one group, and the plain search also hands it to other groups with the same legal name. ` : ""}The clearest case: the most shared legal name, ${mostShared.name}, belongs to ${n(mostShared.irsOrgs)} California nonprofits in the IRS file, so a plain search hands any one of them the money of all the others. In the rest, two or more nonprofits share the name and nothing in the name says which one is meant.
- **Different city: ${n(get("one_group_different_city")?.properties ?? 0)} properties (${usd(get("one_group_different_city")?.dollars ?? 0)}).** Only one nonprofit has the name, but the State row is in another city. Some will be the same group after a move, some a different group with the same name. **I can't tell which, and nobody has checked a random sample of them.**
- **Same city but the ZIP or street disagrees: ${n(get("one_group_same_city")?.properties ?? 0)} properties (${usd(get("one_group_same_city")?.dollars ?? 0)}).** Owed holds these back because an address detail disagrees. Where earlier blind checks by two AI reviewers labelled these exact pairs, all of them looked real, but those labels are not a random sample. **So some of this is probably real money that Owed is too careful to confirm.** This fits the recall study (analysis/recall-variant: the "same city, ZIP differs" rule was right on 50 of 50).
- **No usable city: ${n(get("one_group_city_unknown")?.properties ?? 0)} properties (${usd(get("one_group_city_unknown")?.dollars ?? 0)}).** I can't tell.

**The labels are not a random sample of these hits.** They come from the earlier recall check (docs/VALIDATION.md) and the looser-rules study (analysis/recall-variant), which drew from their own pools. Only ${n(p.labelled.pairs)} of the ${n(p.extraPairs)} extra pairs were ever labelled (${p.labelled.same} same, ${p.labelled.different} different, ${p.labelled.cantTell} can't tell). They show what kinds of hits occur. They do not give an error rate for the plain search.
`;
}

function wholeSection(w: WholeFile, inputs: BaselineOut["inputs"]): string {
  const o = w.outside;
  return `## 3. Hits in rows Owed never reads

Owed reads ${n(inputs.stateRowsOwedReads)} of the ${n(inputs.stateRowsWholeFile)} rows in the State file: the rows whose owner name has a word like FOUNDATION, ASSOCIATION, CHURCH OF or SCHOOL, or a legal ending like INC (pipeline/load/controller.ts). Running the same plain search on the **whole** file finds ${n(o.rows)} more rows (${n(o.properties)} properties) whose owner name is exactly a California nonprofit's IRS legal name but that Owed's first screen sets aside: names such as "… HEALTH", "… CREDIT UNION" or "… CLUB" with no INC. ${n(o.unpaidProperties)} of those properties are unpaid with one readable cash amount, worth ${usd(o.unpaidReportedCash)} as reported. ${n(o.sharedNameProperties)} have a name shared by two or more nonprofits. Among the ones with a name held by only one nonprofit, ${n(o.unpaidOneGroupSameCity)} unpaid properties (${usd(o.unpaidOneGroupSameCityCash)}) are in that nonprofit's city.

These are not in Owed's headline and I did not check any of them by hand or with AI reviewers, so **I can't tell how many are real**. Some names in the IRS file belong to credit unions, hospitals and other nonprofits that are not the small groups Owed is built for, and some State rows may be a person's account that only looks like a group name. It is still a plain sign that Owed's first screen leaves real-looking group money unread. I list it here so nobody reads section 2 as "the plain search only adds noise".
`;
}

export function renderReport(out: BaselineOut): string {
  const { part1: p1, part2: p2, wholeFile: w, rescore: r } = out;
  return `# Owed vs a plain name search, on the same data

*Owed, Global FinTech study (gf6 job 170), Tue Dec 22, 2026. Generated by \`npx tsx analysis/baseline/run.ts\` from [results.json](results.json); do not edit by hand. For learning and checking only. Not financial or legal advice. Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.*

*Made by an AI builder (Claude Code). No person has checked these numbers. Names below are only ones already public on Owed's own group pages.*

## The short answer

- **${headline(p1)}**
- By dollars the plain search gets ${pct(p1.foundDollars, p1.dollars)} of Owed's Confirmed total. Most of what it misses is a leading THE or a legal ending like INC that one side has and the other does not.
- But a plain search does not know when to stop. Run for every California nonprofit, it also returns **${n(p2.extraProperties)} more properties (${millions(p2.extraDollars)})** that Owed did not confirm. Owed can show those are a wrong group, or that the name fits several groups, for ${n((p2.categories.find((c) => c.category === "published_for_other_group")?.properties ?? 0) + (p2.categories.find((c) => c.category === "name_shared_by_several_groups")?.properties ?? 0))} of them. For most of the rest **nobody can tell yet** if the money belongs to that group. The same-city ones that AI reviewers checked (not a random sample) all looked real, so some of it is probably money Owed is too careful to confirm.
- So the fair one-line comparison is: Owed finds ${n(p1.missedGroups)} more groups than a plain search (${pct(p1.groups - p1.foundGroups, p1.foundGroups)} more) and refuses to guess; the plain search finds most of the same big money and also hands out money it cannot check.

## The two methods

- **Plain search (baseline):** ${out.rule}. This is what a treasurer would do by hand: type the nonprofit's legal name and keep exact hits. Code: [normalize.ts](normalize.ts) (tested in tests/analysis/baseline.test.ts).
- **Owed:** the published Confirmed tier. The name is exact after Owed's clean-up (drops a leading THE and legal endings, expands ASSN, FNDN, CTR, PTA and a few more, also tries the IRS other name) **and** a ZIP or street agrees.
- **Same inputs:** State Controller file of ${out.fileDate} (${n(out.inputs.stateRowsOwedReads)} rows that Owed reads; ${n(out.inputs.stateRowsWholeFile)} rows in the whole file, used only in section 3) and the IRS California file of ${out.irsDate} (${n(out.inputs.irsOrgs)} nonprofits). Owed's numbers are the published ones in public-data/live.
- Only unpaid properties with a cash amount count toward dollars, the same rule as Owed's headline.

${part1Section(p1, out.publishedProperties)}
${part2Section(p2, out.mostSharedLegalName)}
${wholeSection(w, out.inputs)}
## 4. Checks

- The script stops unless its Owed totals equal the published ones: ${n(p1.groups)} groups and ${usd(p1.dollars)}.
- The plain key is written twice, in TypeScript (for sections 1 and 2) and in SQL (for section 3). The script stops unless both find the same ${n(w.sqlHitRowsInOwedInput)} hit rows in the file Owed reads.
- Owed's reasons in section 2 come from re-running Owed's own engine (engine/decide.ts) on each extra property. On those ${n(r.properties)} properties the re-run gives the same tier as the saved production output on ${n(r.sameTier)} and the same best group on ${n(r.sameBestGroup)}.
- Finding for the matcher (not changed here): the saved output keeps one "best" group per property, and a weak candidate with no reason code can beat an exact-name candidate that has only a ZIP conflict. Example: a hospital's exact legal name in its own city was saved against an unrelated group with a name score of 8. The tier is still "can't tell" either way, so the published numbers do not change, but studies that read only the saved best group (like the "same city, ZIP differs" rule in analysis/recall-variant) undercount.

## 5. Limits

- The plain search here is strict on purpose (the job's definition). The State's real search page may match parts of names, which would find more and also return more wrong hits. Turning punctuation into a space instead of deleting it would only touch the "spacing or &" row.
- Sections 2 and 3 count hits; they do not say which hits are right. Only a random blind sample of each row could give error rates. That was not done here ($0, no new labels).
- One State file (Dec 16, 2026), one IRS file (Dec 7, 2026), California only. Properties under about $500 are not in the file at all.

## 6. Reproduce

\`\`\`
npx tsx analysis/baseline/run.ts            # about 15 seconds; writes results.json and this REPORT.md
npx vitest run tests/analysis/baseline.test.ts
\`\`\`

Inputs (outside the repo, paths can be set with env vars): RUN_DIR (match run e3eea5f42495: parquet/controller_orgs.parquet, parquet/irs_ca_orgs.parquet, match/matches.parquet), RAW_DIR (the four State CSV parts), RECALL_DIR and VARIANT_DIR (earlier blind labels). Nothing private is written to the repo: results.json and this file hold totals and already-public group names only.
`;
}
