// Finding 4 as report text. Every number comes from holders.json's object, so the words cannot drift from the data.
import type { HoldersOut } from "./holders-run";
import type { Concentration, GroupRow, HolderRow, MeasureName } from "./holders";

const int = (n: number): string => n.toLocaleString("en-US");
const pct = (x: number, digits = 1): string => `${(x * 100).toFixed(digits)}%`;
const usd = (x: number): string => `$${Math.round(x).toLocaleString("en-US")}`;
const range = (lo: number, hi: number, digits = 1): string => `${pct(lo, digits)} to ${pct(hi, digits)}`;

export const KIND_LABELS: Record<string, string> = {
  bank: "Banks and credit unions",
  insurance: "Insurance",
  health_plan: "Health plans, hospitals and clinics (any HEALTH, MEDICAL or DENTAL name)",
  payroll_vendor: "Payroll and vendor companies",
  payments: "Payment companies",
  government: "Government offices",
  other: "Everything else",
};
const kindLabel = (k: string): string => KIND_LABELS[k] ?? k;

const MEASURE_LABELS: Record<MeasureName, string> = {
  cash: "Dollars",
  properties: "Properties (number of State records)",
  orgLinks: "Organization-holder pairs (an organization with money at 3 holders counts 3 times)",
};

const holderName = (h: HolderRow): string => h.name ?? "(name withheld: could look like a person)";

/** The holder that touches the most organizations, ties broken by dollars. */
function widest(h: HoldersOut): HolderRow {
  return [...h.topHolders].sort((a, b) => b.orgs - a.orgs || b.cash - a.cash)[0];
}

export function holdersTopFinding(h: HoldersOut): string {
  const top = h.topHolders[0];
  const w = h.withoutLargestProperty;
  const c = h.concentration.cash;
  const wide = widest(h);
  const topKind = [...h.byKind].filter((k) => !k.suppressed).sort((a, b) => (b.cash ?? 0) - (a.cash ?? 0))[0];
  return `4. **Which companies hold the money: a few, and one payment decides it.** The ${int(h.totals.holders)} holder names that sent Confirmed money to the State are very unequal in dollars: the biggest, ${holderName(top)}, holds ${usd(top.cash)} (${pct(top.shareOfCash)} of all Confirmed dollars; the biggest holder's share would fall in ${range(c.top1Range.lo, c.top1Range.hi, 0)} if a different set of organizations had been Confirmed, and who holds that spot can change), and the 10 biggest hold ${pct(c.top10Share, 0)} (range ${range(c.top10Range.lo, c.top10Range.hi, 0)}). But ${pct(top.largestPropertyShare, 0)} of that top holder's dollars is ONE ${usd(top.largestPropertyCash)} property, a ${w.removed.typeLabel.toLowerCase()} payment. Take that single property away and the biggest holder is ${w.topHolderAfter.name ?? "(name withheld)"} with ${usd(w.topHolderAfter.cash)} (${pct(w.concentration.top1Share, 0)}), and the 10 biggest hold ${pct(w.concentration.top10Share, 0)}. Counted by organizations instead of dollars, no company dominates: the widest, ${holderName(wide)}, sent money to ${int(wide.orgs)} of ${int(h.totals.orgs)} organizations (${pct(wide.shareOfOrgs)}), and the 10 widest holders account for ${pct(h.concentration.orgLinks.top10Share, 0)} of the organization-holder pairs (${pct(h.concentrationMergedNames.orgLinks.top10Share, 0)} if names that differ only by a legal ending, like PAYPAL and PAYPAL INC, are counted as one company; the widest holder's share of the pairs goes from ${pct(h.concentration.orgLinks.top1Share, 1)} to ${pct(h.concentrationMergedNames.orgLinks.top1Share, 1)}). By kind, ${kindLabel(topKind.id).split(" (")[0].toLowerCase()} hold the most dollars (${pct(topKind.shareOfCash ?? 0, 0)}), and ${topKind.oneProperty ? "that too is mostly the one property" : "it is not a one-property effect"}. This list does not say which companies are careless: the law makes companies send unclaimed money to the State, we do not know how much each company paid out in all, and the data cannot show why one holder sends more than another.`;
}

function holdersTable(rows: HolderRow[]): string {
  const head = "| # | Holder (as the State wrote it) | Kind | Properties | Orgs | Dollars | Share of dollars (95% range) | Largest single property | In the top 10 by dollars | In the top 10 by orgs |\n|---:|---|---|---:|---:|---:|---|---|---:|---:|";
  const lines = rows.map((r) => {
    const one = r.singleProperty ? "only property" : `${pct(r.largestPropertyShare, 1)} of its dollars${r.oneProperty ? " †" : ""}`;
    return `| ${r.rank} | ${holderName(r)} | ${kindLabel(r.kind).split(" (")[0]} | ${int(r.properties)} | ${int(r.orgs)} | ${usd(r.cash)} | ${pct(r.shareOfCash)} (${range(r.shareOfCashRange.lo, r.shareOfCashRange.hi)}) | ${one} | ${pct(r.inTop10ByCash, 0)} | ${pct(r.inTop10ByOrgs, 0)} |`;
  });
  return [head, ...lines].join("\n");
}

function concRow(label: string, c: Concentration): string {
  return `| ${label} | ${int(c.holders)} | ${pct(c.top1Share)} (${range(c.top1Range.lo, c.top1Range.hi)}) | ${pct(c.top10Share)} (${range(c.top10Range.lo, c.top10Range.hi)}) | ${c.hhi.toFixed(3)} (${c.hhiRange.lo.toFixed(3)} to ${c.hhiRange.hi.toFixed(3)}) | ${c.equivalentHolders.toFixed(1)} | ${c.gini.toFixed(2)} |`;
}

function concTable(h: HoldersOut): string {
  const head = "| Measure | Holders | Biggest holder's share (95% range) | 10 biggest holders' share (95% range) | HHI (95% range) | Same as this many equal holders | Gini |\n|---|---:|---|---|---|---:|---:|";
  const m: MeasureName[] = ["cash", "properties", "orgLinks"];
  return [
    head,
    ...m.map((k) => concRow(MEASURE_LABELS[k], h.concentration[k])),
    concRow("Dollars, after taking away the single largest property", h.withoutLargestProperty.concentration),
    concRow("Dollars, names that differ only by a legal ending counted as one company", h.concentrationMergedNames.cash),
    concRow("Properties, names that differ only by a legal ending counted as one company", h.concentrationMergedNames.properties),
    concRow("Organization-holder pairs, names that differ only by a legal ending counted as one company", h.concentrationMergedNames.orgLinks),
  ].join("\n");
}

function groupTable(rows: GroupRow[], label: (r: GroupRow) => string, firstCol: string, limit?: number): string {
  const head = `| ${firstCol} | Holders | Properties | Orgs | Dollars | Share of dollars (95% range) | Share of orgs (95% range) | Largest property | Largest holder |\n|---|---:|---:|---:|---:|---|---|---|---:|`;
  const eligible = rows.filter((r) => !r.suppressed && (r.orgs ?? 0) > 0);
  const shown = eligible.slice(0, limit);
  const lines = shown.map((r) =>
    `| ${label(r)} | ${int(r.holders)} | ${int(r.properties ?? 0)} | ${int(r.orgs ?? 0)} | ${usd(r.cash ?? 0)} | ${pct(r.shareOfCash ?? 0)} (${range(r.shareOfCashRange?.lo ?? 0, r.shareOfCashRange?.hi ?? 0)}) | ${pct(r.shareOfOrgs ?? 0)} (${range(r.shareOfOrgsRange?.lo ?? 0, r.shareOfOrgsRange?.hi ?? 0)}) | ${pct(r.largestPropertyShare ?? 0, 1)} of its dollars${r.oneProperty ? " †" : ""} | ${pct(r.largestHolderShare ?? 0, 0)} |`,
  );
  const hiddenN = rows.length - eligible.length;
  const cut = eligible.length - shown.length;
  const notes = [
    cut > 0 ? `${cut} smaller row${cut === 1 ? " is" : "s are"} cut from this table to keep it short.` : "",
    hiddenN > 0 ? `${hiddenN} row${hiddenN === 1 ? " is" : "s are"} hidden because only 1 to 4 organizations (or no dollars) ${hiddenN === 1 ? "is" : "are"} in ${hiddenN === 1 ? "it" : "them"}.` : "",
    cut > 0 ? "Every shown row is in holders.json." : "",
  ].filter(Boolean).join(" ");
  return [head, ...lines, "", notes].join("\n");
}

export function holdersSection(h: HoldersOut): string[] {
  const w = h.withoutLargestProperty;
  const c = h.concentration;
  const lines: string[] = [];
  lines.push("## 6. Which companies hold the Confirmed money? (finding 4, added Dec 18)");
  lines.push("");
  lines.push(`**Question.** The Confirmed money was sent to the State by companies ("holders": banks, insurers, payment companies and so on). Which holders sent the most, and is the money spread out or concentrated in a few? Data: the same ${int(h.totals.properties)} Confirmed, still-unpaid State properties behind the headline (${int(h.totals.orgs)} organizations with dollars, ${usd(h.totals.cash)}, State file dated ${h.dataDates.controllerFile}). Aggregates only. Holder names are companies, copied from the State's file; a name that could look like a person is withheld.`);
  lines.push("");
  lines.push("**Method.**");
  lines.push("");
  lines.push(`- **Holder = the name the State wrote** (spaces tidied). The same company can appear under several names, so we also show concentration with names that differ only by a legal ending (INC, LLC, N A and so on) merged: ${int(h.totals.holders)} names become ${int(h.totals.holdersPerCompanyName)}.`);
  lines.push("- **Three measures**, because they answer different questions: dollars, number of State properties, and organization-holder pairs (how many organizations each holder reaches).");
  lines.push("- **Concentration:** the share of the biggest holder, the share of the 10 biggest, the HHI (the sum of squared shares: 1 = one holder has everything; 0.01 = 100 equal holders), \"same as this many equal holders\" (1 / HHI), and the Gini coefficient (0 = all holders equal, near 1 = one holder has nearly everything).");
  lines.push(`- **Ranges:** a bootstrap over ORGANIZATIONS (${int(h.reproduce.bootstrapResamples)} resamples, seed ${h.reproduce.seed}). An organization can have money at several holders, so we resample whole organizations with all their properties, never single properties. **The range is not a measurement error:** the dollars are exactly what the State file says. It answers "if a different set of organizations had been Confirmed, how far could this number move?" It is a percentile range. Shares of the biggest holder are a maximum, which a bootstrap handles roughly: read them as rough. The Gini has NO range, because its point value fell outside its own bootstrap range (the number of holders changes in every resample); it is a description only.`);
  lines.push(`- **"One property drives it" (†):** the group has 2 or more properties and its single largest property is more than ${pct(h.reproduce.oneProperty, 0)} of its dollars. We also redo the concentration numbers after taking away the single largest property in the file.`);
  lines.push(`- **Small groups:** kinds of holder and kinds of property with 1 to ${h.reproduce.suppressBelow - 1} organizations are hidden. This is a courtesy, not secrecy: every Confirmed organization is public on the Owed site, and a hidden total can be worked out by subtracting the shown rows from the grand total. Rows for single holders are NOT hidden: a holder row is a company name from the State's public file with counts, and it names no organization.`);
  lines.push(`- **Reproduce:** \`${h.reproduce.command}\` (no IRS file needed). Same files in, same JSON and same report out.`);
  lines.push("");
  lines.push("### Holders with the most Confirmed money");
  lines.push("");
  lines.push("The 15 biggest by dollars, plus the 10 that reach the most organizations. The # column is the rank by dollars among all holders, so a few ranks are skipped. \"In the top 10\" is the share of the resamples in which the holder made the top 10: 100% means it always did, a low number means its place depends on which organizations happen to be Confirmed.");
  lines.push("");
  lines.push(holdersTable(h.topHolders));
  lines.push("");
  lines.push("† = one property is more than half of that holder's dollars. California law requires companies to send money to the State when it goes unclaimed. This table does not say which companies are careless: we do not know how much each company paid out in all, and the data cannot show why one holder sends more than another.");
  lines.push("");
  lines.push("### How concentrated is it?");
  lines.push("");
  lines.push(concTable(h));
  lines.push("");
  lines.push(`In dollars, the money is very concentrated: ${pct(c.cash.top10Share, 0)} sits with the 10 biggest holders, and the HHI is the same as about ${c.cash.equivalentHolders.toFixed(0)} equal holders. In properties and in organizations reached it is spread out (the same as about ${c.properties.equivalentHolders.toFixed(0)} and ${c.orgLinks.equivalentHolders.toFixed(0)} equal holders). The gap is one property: the single largest property (${usd(w.removed.cash)}, ${w.removed.typeLabel.toLowerCase()}, held by a ${kindLabel(w.removed.kind).split(" (")[0].toLowerCase()} holder) is ${pct(w.removed.shareOfAllCash)} of all Confirmed dollars. Without it, the biggest holder's share falls from ${pct(c.cash.top1Share, 0)} to ${pct(w.concentration.top1Share, 0)} and the 10 biggest holders' share from ${pct(c.cash.top10Share, 0)} to ${pct(w.concentration.top10Share, 0)}. The dollar ranges are very wide (the biggest holder: ${range(c.cash.top1Range.lo, c.cash.top1Range.hi, 0)}), because in some resamples the organization that owns that one property is not drawn at all.`);
  lines.push("");
  lines.push("### By kind of holder");
  lines.push("");
  lines.push(groupTable(h.byKind, (r) => kindLabel(r.id).split(" (")[0], "Kind of holder"));
  lines.push("");
  lines.push("Kinds come from simple whole-word rules on the holder's name (docs/DATA-NOTES.md). The broad \"health\" kind takes in hospitals, clinics and dental offices, not only insurers. \"Everything else\" is the biggest group: the rules do not know what most companies are.");
  lines.push("");
  lines.push("### By property type");
  lines.push("");
  lines.push(groupTable(h.byType, (r) => `${r.label} (${r.id})`, "Property type (State code)", 8));
  lines.push("");
  if (h.flags.length > 0) {
    lines.push("### Where one property drives the result");
    lines.push("");
    lines.push("| Where | Group | Largest single property | Its share of the group's dollars |\n|---|---|---:|---:|");
    for (const f of h.flags) lines.push(`| ${f.where} | ${f.where === "holder kind" ? kindLabel(f.id).split(" (")[0] : f.label} | ${usd(f.propertyCash)} | ${pct(f.share, 1)} |`);
    lines.push("");
    lines.push("Read every dollar figure in these rows as \"one payment\", not as a pattern.");
    lines.push("");
  }
  lines.push("### What we can and cannot say");
  lines.push("");
  lines.push("- We can say which holders sent the most Confirmed money, how unequal that is, and how much of the inequality is one payment.");
  lines.push("- We cannot say which companies are most likely to lose money. That needs each company's total payouts (the denominator), which this file does not have.");
  lines.push("- A holder's place depends on which organizations our matcher could confirm. A company whose payees are mostly individuals or hard to match will look small.");
  lines.push(`- ${int(h.totals.holders)} holder names are probably fewer real companies (we found ${int(h.totals.holdersPerCompanyName)} after dropping legal endings, but a name like a bank under two branch spellings may still be split).`);
  lines.push("- Holder kind is a keyword guess from the name, not a business record.");
  lines.push("");
  return lines;
}

export function holdersLimits(): string[] {
  return [
    "**Finding 4 is about the top of a list, not about blame.** A big total does not make a holder careless. Without each company's total payouts we cannot rank carelessness, and this data cannot show why one holder sends more than another.",
  ];
}
