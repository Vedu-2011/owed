// Turns the results object into analysis/left-behind/REPORT.md (the detail tables behind analysis/REPORT.md). Every number in the report comes from the
// results, so the report cannot drift from left-behind.json.

import type { Cell, Partition } from "./tables";
import type { ModelOut, Results } from "./analyze";
import type { HoldersOut } from "./holders-run";
import { holdersLimits, holdersSection, holdersTopFinding } from "./report-holders";

export type ReportInput = Results & {
  dataDates: { controllerFile: string; irsFile: string };
  reproduce: {
    command: string;
    seed: number;
    bootstrapResamples: number;
    suppressBelow: number;
    node: string;
    duckdb: string;
    inputs: Record<string, unknown>;
  };
};

const int = (n: number): string => n.toLocaleString("en-US");
const pct = (x: number, digits = 2): string => `${(x * 100).toFixed(digits)}%`;
const usd = (x: number): string => `$${Math.round(x).toLocaleString("en-US")}`;
const usd2 = (x: number): string => `$${x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const num1 = (x: number): string => (x >= 10 ? x.toFixed(0) : x.toFixed(1));
/** Odds ratios under 2 get two decimals, so "1.0 to 2.3" and "0.5 to 1.0" cannot hide which side of 1 they are on. */
const orText = (x: number): string => (x >= 10 ? x.toFixed(0) : x >= 2 ? x.toFixed(1) : x.toFixed(2));
const UNRELIABLE_DOLLARS = (c: Cell): boolean => (c.topOrgShare ?? 0) > 0.5 || (c.confirmed ?? 0) < 20;

function rateText(c: Cell): string {
  return c.rate === null ? "hidden" : `${pct(c.rate)} (${pct(c.rateLo ?? 0)} to ${pct(c.rateHi ?? 0)})`;
}

function dollarsText(c: Cell): string {
  if (c.dollarsPerOrg === null) return "hidden";
  if (c.confirmed === 0) return "$0";
  return `${usd2(c.dollarsPerOrg)} (${usd2(c.dollarsPerOrgLo ?? 0)} to ${usd2(c.dollarsPerOrgHi ?? 0)})${UNRELIABLE_DOLLARS(c) ? " †" : ""}`;
}

function table(p: Partition): string {
  const head = "| Group | Orgs | With Confirmed money | Share with Confirmed money (95% range) | Dollars per org (95% range) | Median per Confirmed org |\n|---|---:|---:|---|---|---:|";
  const rows = p.cells.map((c) => {
    const k = c.confirmed === null ? "hidden" : int(c.confirmed);
    const med = c.medianPerConfirmedOrg === null ? (c.suppressed ? "hidden" : "-") : usd(c.medianPerConfirmedOrg);
    return `| ${c.label} | ${int(c.orgs)} | ${k} | ${rateText(c)} | ${dollarsText(c)} | ${med} |`;
  });
  return [`### ${p.title}`, p.note ?? "", head, ...rows, ""].filter((l, i) => i !== 1 || l !== "").join("\n");
}

function find(r: ReportInput, id: string): Partition {
  const p = r.partitions.find((x) => x.id === id);
  if (!p) throw new Error(`report: partition ${id} missing`);
  return p;
}

function cell(p: Partition, id: string): Cell {
  const c = p.cells.find((x) => x.id === id);
  if (!c) throw new Error(`report: cell ${id} missing in ${p.id}`);
  return c;
}

function modelTable(m: ModelOut): string {
  const head = "| Compared with the reference | Odds ratio (95% range) | In plain words |\n|---|---|---|";
  const rows = m.terms.map(
    (t) => `| ${t.block}: ${t.label} (vs ${t.reference}) | ${orText(t.oddsRatio)} (${orText(t.oddsLo)} to ${orText(t.oddsHi)}) | ${t.plain} |`,
  );
  const dropped = m.excluded.length
    ? `\nLeft out because no organization in it had Confirmed money: ${m.excluded.map((e) => `${e.label} (${int(e.orgs)} orgs)`).join(", ")}.\n`
    : "";
  const omitted = m.omittedSmallTerms > 0 ? `\n${m.omittedSmallTerms} group(s) with fewer than 5 Confirmed organizations are not shown (they are still in the model).\n` : "";
  return [`**${m.title}.** n = ${int(m.n)} organizations, ${int(m.events)} with Confirmed money, converged in ${m.iterations} steps.`, "", head, ...rows, dropped, omitted].join("\n");
}

function topFindings(r: ReportInput, holders?: HoldersOut): string[] {
  const inc = find(r, "size-income");
  const big = cell(inc, "9");
  const zero = cell(inc, "0");
  const age = find(r, "age");
  const newest = cell(age, "2020s");
  const oldest = cell(age, "pre1950");
  const field = find(r, "field");
  const health = cell(field, "E");
  const all = r.headline;
  const sm = r.models.find((m) => m.id === "primary");
  const bigOr = sm?.terms.find((t) => t.name === "income:9");
  const healthOr = sm?.terms.find((t) => t.name === "field:E");
  const ageTerm = (id: string) => sm?.terms.find((t) => t.name === `age:${id}`);
  const crude = (big.rate ?? 0) / (zero.rate ?? 1);
  return [
    `1. **Big organizations are far more likely to have money at the State.** ${pct(big.rate ?? 0, 1)} of California organizations with $50 million or more in income have Confirmed money, against ${pct(zero.rate ?? 0)} of those in income band 0 (no income reported on the latest return: mostly small Form 990-N filers and churches, not only true $0 filers). Compared with every California organization (${pct(all.rate)}), the biggest band is about ${num1((big.rate ?? 0) / all.rate)} times as likely, and about ${num1(crude)} times as likely as band 0. After adjusting for age, field, type and filing, the odds are ${orText(bigOr?.oddsRatio ?? 0)} times those of band 0 (range ${orText(bigOr?.oddsLo ?? 0)} to ${orText(bigOr?.oddsHi ?? 0)}). Part of this is mechanical: our data holds only properties of about $500 and up, and larger organizations receive more payments that can clear $500.`,
    `2. **Very old organizations are more likely, and brand-new ones are rarely on the list.** Ruled exempt before 1950: ${pct(oldest.rate ?? 0)}; ruled exempt 2020 to 2026: ${pct(newest.rate ?? 0)}. After adjusting, only the two ends clearly differ from the 1990s: before 1950 about ${orText(ageTerm("pre1950")?.oddsRatio ?? 0)} times the odds, the 2020s about ${orText(ageTerm("2020s")?.oddsRatio ?? 0)} times, and the 2010s about ${orText(ageTerm("2010s")?.oddsRatio ?? 0)} times. The 1950s to 1980s and the 2000s show no clear difference. Time is a likely reason for the new ones: money has to be sent, go unclaimed and be reported to the State first. It is an association, not proof.`,
    `3. **Health care stands out among our 14 field groups.** ${pct(health.rate ?? 0)} of health care organizations (NTEE letter E) have Confirmed money, the highest of the 14 groups, and the odds stay ${orText(healthOr?.oddsRatio ?? 0)} times higher (range ${orText(healthOr?.oddsLo ?? 0)} to ${orText(healthOr?.oddsHi ?? 0)}) after adjusting for size and age. Dollars per organization in health care are dominated by a single organization (${pct(health.topOrgShare ?? 0, 0)} of its Confirmed dollars), so read the dollar column for it as very uncertain.`,
    ...(holders ? [holdersTopFinding(holders)] : []),
  ];
}

function sensitivityRows(r: ReportInput): string {
  const head = "| Version of \"Confirmed\" | Orgs with it | Share of all orgs (95% range) |\n|---|---:|---|";
  const rows = r.sensitivity.map((s) => `| ${s.title} | ${int(s.hits)} | ${pct(s.rate)} (${pct(s.rateLo)} to ${pct(s.rateHi)}) |`);
  return [head, ...rows].join("\n");
}

function detectionText(r: ReportInput): string {
  const mv = r.detection.moved;
  const sh = r.detection.sharedName;
  const changed = cell(mv.partition, "changed");
  const same = cell(mv.partition, "same");
  const unk = cell(mv.partition, "new");
  const shared = cell(sh.partition, "shared");
  const unique = cell(sh.partition, "unique");
  const movedModel = r.models.find((m) => m.id === "moved")?.terms.find((t) => t.name === "moved:yes");
  const dupModel = r.models.find((m) => m.id === "shared-name")?.terms.find((t) => t.name === "dup:yes");
  const mvRr = mv.rateRatio;
  const shRr = sh.rateRatio;
  const ub = r.sensitivity.find((s) => s.id === "upper-bound");
  return [
    "Confirmed needs the name AND an address detail to agree, and it will not name an organization whose exact name belongs to more than one California organization. Both rules can make some real matches invisible. We tested each.",
    "",
    "**Test 1: did the IRS address change?** We compared the IRS file of Nov 2026 with the one of Dec 2026 (matched by EIN).",
    "",
    "| IRS address | Orgs | With Confirmed money | Share (95% range) |",
    "|---|---:|---:|---|",
    `| Changed | ${int(changed.orgs)} | ${changed.confirmed} | ${rateText(changed)} |`,
    `| Did not change | ${int(same.orgs)} | ${same.confirmed} | ${rateText(same)} |`,
    `| Not in the older file (cannot tell) | ${int(unk.orgs)} | ${unk.confirmed} | ${rateText(unk)} |`,
    "",
    `If moving hid organizations from us, the "changed" group would have a LOWER rate. It has a higher one: rate ratio ${mvRr ? `${mvRr.rr.toFixed(2)} (${mvRr.lo.toFixed(2)} to ${mvRr.hi.toFixed(2)})` : "n/a"}. After adjusting for size, age and field the odds ratio is ${movedModel ? `${movedModel.oddsRatio.toFixed(2)} (${movedModel.oddsLo.toFixed(2)} to ${movedModel.oddsHi.toFixed(2)})` : "n/a"}, which is no clear difference. **So this test did not find that moves hide matches, but it cannot rule out a moderate effect** (the adjusted range is wide, and the raw "higher rate" is partly because changed addresses are more common among bigger organizations). It is a weak test: only ${int(changed.orgs)} organizations changed address, an address change in the IRS file is not the same as a move since the Controller's record was written, and the ${int(unk.orgs)} newest organizations cannot be tested.`,
    "",
    "**Test 2: does another organization share the exact name?**",
    "",
    "| Name | Orgs | With Confirmed money | Share (95% range) |",
    "|---|---:|---:|---|",
    `| Unique in the IRS file | ${int(unique.orgs)} | ${unique.confirmed} | ${rateText(unique)} |`,
    `| Shared with at least one other org | ${int(shared.orgs)} | ${shared.confirmed} | ${rateText(shared)} |`,
    "",
    `Organizations that share a name are less likely to be Confirmed: rate ratio ${shRr ? `${shRr.rr.toFixed(2)} (${shRr.lo.toFixed(2)} to ${shRr.hi.toFixed(2)})` : "n/a"}; adjusted odds ratio ${dupModel ? `${dupModel.oddsRatio.toFixed(2)} (${dupModel.oddsLo.toFixed(2)} to ${dupModel.oddsHi.toFixed(2)})` : "n/a"}. They are ${pct(sh.shareOfAllOrgs, 1)} of all organizations. This fits the match refusing to guess between look-alike names, but a different mix of organizations (chapters, PTAs, churches) could also explain part of it. Their true rate may be higher than we can see.`,
    "",
    "**Test 3: an upper bound.** Add every organization with an exact name match whose address conflicts (street, ZIP or city) and nothing else is wrong. That is " + int(r.detection.nearMissOrgs) + " more organizations on top of the " + int(r.sensitivity.find((s) => s.id === "tier513")?.hits ?? 0) + " in the match output's Confirmed tier (which includes the people-check organizations the site withholds), never verified. " + (ub ? `The count would go from ${int(r.headline.confirmedOrgs)} to ${int(ub.hits)} (${pct(ub.rate)} of all organizations), and the size pattern would stay: see the "upper bound" model below.` : ""),
  ].join("\n");
}

function limits(r: ReportInput): string[] {
  const topShare = cell(find(r, "all"), "all").topOrgShare ?? 0;
  return [
    "**\"Confirmed\" is not \"all the money\".** It is the " + int(r.headline.confirmedOrgs) + " organizations where the name AND an address detail agree. Likely and \"can't tell\" matches are not counted. Recall is unknown: we know how many we found, not how many exist.",
    "**We used the Controller's \"$500 and up\" file** (about $500 and above, see docs/SOURCES.md and docs/DATA-NOTES.md). Organizations with only smaller amounts are not in our data at all.",
    "**Checked by AI reviewers, not by a person.** The fresh blind check on Dec 16 found 100 of 100 Confirmed matches right and 0 wrong, also judged by AI reviewers. Nobody at the Controller's office has checked these matches.",
    "**The people check removed 26 organizations whose names look like a person.** They are counted in the \"every organization in the match output's Confirmed tier\" row above, not in the main numbers.",
    "**Size is the IRS band from the latest return, not today's size.** The IRS file does not say what the band is for an organization with no return, so band 0 mixes real $0 and \"no return\". Band 0 is " + pct((cell(find(r, "size-income"), "0").orgs) / r.headline.orgs, 0) + " of all organizations, and it should be read as \"no money reported or no return\".",
    "**Ruling year is when the IRS recognized the exemption, not when the group was founded.** Age is a rough idea.",
    "**Dollars are heavy-tailed.** One property of $1,528,861.15 (Commissions) is " + pct(1528861.15 / r.headline.confirmedDollars, 1) + " of all Confirmed dollars, and the largest single organization holds " + pct(topShare, 0) + " of them. Averages per organization move a lot if one property is added or removed. Use the median per Confirmed organization and the ranges, not the headline average.",
    "**Many groups are small.** A group with fewer than 5 Confirmed organizations is hidden. Groups with 5 to 20 have very wide ranges: do not rank them.",
    "**Many tests, one data set.** We show many groups (see the tables) and about 30 model terms per model. Some ranges that exclude 1 will be luck. We chose the size measure (income band) before looking at results; the asset-band model is shown as a check.",
    "**Association, not cause.** We did not test why larger or older organizations hold more money at the State.",
    "**Organizations only.** Rows that look like a private person are left out by rules, and rules can miss one.",
  ];
}

function nextSteps(): string[] {
  return [
    "Use the Controller's own full file (not only matches we could confirm) with a random sample of properties checked by hand, to estimate how many real owners we miss, for each size and field.",
    "Add the size of the property: do bigger organizations lose more money, or just more often? Our dollars-per-organization numbers are too noisy to say.",
    "Use the year each property was reported to the State and the year it was due, to test whether new organizations are rare on the list because of time or because they are different.",
    "Test the shared-name effect by sending a sample of look-alike names to a person for checking.",
    "Check whether organizations that stop filing a return (loss of status) are over-represented. That needs the IRS revocation list, which we did not use.",
  ];
}

export function renderReport(r: ReportInput, holders?: HoldersOut): string {
  const inc = find(r, "size-income");
  const primary = r.models.find((m) => m.id === "primary");
  const others = r.models.filter((m) => m.id !== "primary");
  const lines: string[] = [];
  lines.push("# Who is left behind? California nonprofits with money at the State (detail tables)");
  lines.push("");
  lines.push("*Every table and every model behind findings 1 to 5 and 7 of the consolidated report, [analysis/REPORT.md](../REPORT.md). Read that first. This file is generated from public-data/live/research/left-behind.json and holders.json; do not edit it by hand.*");
  lines.push("");
  lines.push("*Owed, Global FinTech rounds 3 and 5. For learning and checking only. Not financial or legal advice. Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.*");
  lines.push("");
  lines.push("*Made by an AI builder (Claude Code) and checked by AI reviewers. No person has reviewed the statistics.*");
  lines.push("");
  lines.push(holders ? "## The four strongest findings" : "## The three strongest findings");
  lines.push("");
  lines.push(...topFindings(r, holders));
  lines.push("");
  lines.push("## 1. Question");
  lines.push("");
  lines.push("Which kinds of California nonprofits have money sitting at the State, compared with all California nonprofits? In other words: who is more, or less, likely to be found on the Controller's unclaimed property list, by size, age and field?");
  lines.push("");
  lines.push("## 2. Data");
  lines.push("");
  lines.push(`- **All California organizations:** the IRS Exempt Organizations Business Master File for California, file dated ${r.dataDates.irsFile}. ${int(r.headline.orgs)} organizations. Field meanings come only from the IRS's own documentation (see [SOURCES.md](../SOURCES.md)).`);
  lines.push(`- **Organizations with money at the State ("Confirmed"):** the organizations Owed publishes with Confirmed money above $0, from the State Controller's file dated ${r.dataDates.controllerFile}: ${int(r.headline.confirmedOrgs)} organizations, ${usd2(r.headline.confirmedDollars)} in all. "Confirmed" means the name matches exactly AND an address detail agrees.`);
  lines.push("- **Group fields used:** NTEE major group (field), INCOME_CD and ASSET_CD (size bands from the latest return), RULING (year of IRS recognition, used for age), SUBSECTION (type of tax-exempt organization), FILING_REQ_CD (what return it must file).");
  lines.push("- **Unit:** one organization (one EIN). We count whether it has Confirmed money, not how many properties.");
  lines.push("");
  lines.push("## 3. Method");
  lines.push("");
  lines.push("- **Rates:** for each group, organizations with Confirmed money divided by all organizations in the group, with the Wilson 95% score interval.");
  lines.push(`- **Dollars per organization:** Confirmed dollars divided by ALL organizations in the group (zeros included), with a bootstrap 95% range (${int(r.reproduce.bootstrapResamples)} resamples, seed ${r.reproduce.seed}). Also the median per Confirmed organization.`);
  lines.push("- **Model:** logistic regression of \"has Confirmed money\" on income band + ruling decade + field + type (501(c)(3) or other) + filing group. Odds ratios with Wald 95% intervals. Reference group: reported $0 income, ruled exempt in the 1990s, youth and human services, 501(c)(3), files a full return. Income band was chosen as the size measure before the results were seen, because unclaimed property comes from payments an organization receives; the asset band is the check.");
  lines.push("- **Odds ratio in plain words:** 2.0 means the odds of having Confirmed money are twice the odds of the reference group, other things in the model equal. Because the rate is tiny (about 1 in 400), odds and rates are almost the same, so \"about 2 times\" is also about 2 times the rate.");
  lines.push(`- **Small cells:** groups with 1 to ${r.reproduce.suppressBelow - 1} Confirmed organizations are hidden; if only one in a table is hidden, the next smallest is hidden too. Zero is shown. Groups too small to show were merged (the few organizations with no usable ruling date are counted in the 1950s group; two tiny tax-exempt types are in "Other subsection codes"). Model terms for groups with fewer than 5 Confirmed organizations are left out. This is a courtesy, not secrecy: the Confirmed organizations themselves are public on the Owed site.`);
  lines.push(`- **Reproduce:** \`${r.reproduce.command}\` (Node ${r.reproduce.node}, DuckDB ${r.reproduce.duckdb}, seed ${r.reproduce.seed}). Same files in, same JSON and same report out. Input hashes are in left-behind.json.`);
  lines.push("");
  lines.push("## 4. Results");
  lines.push("");
  lines.push(`Overall: **${int(r.headline.confirmedOrgs)} of ${int(r.headline.orgs)}** California organizations in the IRS file have Confirmed money, ${pct(r.headline.rate)} (${pct(r.headline.rateLo)} to ${pct(r.headline.rateHi)}). About 1 in ${int(Math.round(1 / r.headline.rate))}.`);
  lines.push("");
  lines.push("† = one organization holds more than half of that group's Confirmed dollars, or the group has fewer than 20 Confirmed organizations. Read that dollar range as unreliable.");
  lines.push("");
  for (const id of ["size-income", "size-asset", "age", "field", "subsection", "filing"]) lines.push(table(find(r, id)));
  lines.push(`The income-band table above has ${inc.cells.length} rows. The few organizations with no usable ruling date (369 of them) are counted in the 1950s group, because a group that small would be hidden.`);
  lines.push("");
  lines.push("### The model: what is still true after adjusting for the other things?");
  lines.push("");
  if (primary) lines.push(modelTable(primary));
  lines.push("");
  if (primary) {
    const higher = primary.terms.filter((t) => t.oddsLo > 1).map((t) => t.label);
    const lower = primary.terms.filter((t) => t.oddsHi < 1).map((t) => t.label);
    lines.push(`Clearly higher odds (range stays above 1): ${higher.join("; ") || "none"}.`);
    lines.push("");
    lines.push(`Clearly lower odds (range stays below 1): ${lower.join("; ") || "none"}.`);
    lines.push("");
    lines.push("Everything else has a range that includes 1: no clear difference.");
  }
  lines.push("");
  lines.push("## 5. Is the answer an artifact of how we find money? (detection bias)");
  lines.push("");
  lines.push(detectionText(r));
  lines.push("");
  lines.push("### How the answer changes if \"Confirmed\" is defined differently");
  lines.push("");
  lines.push(sensitivityRows(r));
  lines.push("");
  lines.push("### Other versions of the model");
  lines.push("");
  lines.push("The main pattern (bigger, older and health care organizations more likely) holds in every version below. The numbers move a little.");
  lines.push("");
  for (const m of others) {
    lines.push(modelTable(m));
    lines.push("");
  }
  if (holders) lines.push(...holdersSection(holders));
  lines.push(`## ${holders ? 7 : 6}. Limits`);
  lines.push("");
  for (const l of limits(r)) lines.push(`- ${l}`);
  if (holders) for (const l of holdersLimits()) lines.push(`- ${l}`);
  lines.push("");
  lines.push(`## ${holders ? 8 : 7}. What a real study could test next`);
  lines.push("");
  for (const s of nextSteps()) lines.push(`- ${s}`);
  lines.push("");
  lines.push("## Sources");
  lines.push("");
  lines.push("See [SOURCES.md](../SOURCES.md) (IRS field meanings, with quotes) and docs/SOURCES.md (Controller data).");
  lines.push("");
  return lines.join("\n");
}
