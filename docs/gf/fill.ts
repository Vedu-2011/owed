// Fills docs/gf/DEVPOST.template.md from the data files and writes docs/gf/DEVPOST.md + docs/gf/DEVPOST-PASTE.md.
// Run: node docs/gf/fill.ts          (Node 22+ strips the types itself)
// Every {{name}} in the template must have a value; a missing one stops the run. No number is typed in the template.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { wilson } from "../../bench/tally.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");
const json = (p: string) => JSON.parse(read(p));

const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const int = (n: number) => n.toLocaleString("en-US");
const pct1 = (n: number) => `${(n * 100).toFixed(1)}%`;
const pct0 = (n: number) => `${Math.round(n * 100)}%`;
/** 95% Wilson range for "k right of n", computed here so no range is typed by hand. */
export const range95 = (k: number, n: number) => {
  const w = must(wilson(k, n), `range for ${k} of ${n}`);
  return { low: pct1(w.low), high: pct1(w.high) };
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const day = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
};
function walk(dir: string): string[] {
  const full = path.join(ROOT, dir);
  if (!existsSync(full)) return [];
  return readdirSync(full, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));
}
const must = <T>(v: T | null | undefined, what: string): T => {
  if (v === null || v === undefined || Number.isNaN(v)) throw new Error(`Cannot find ${what}`);
  return v;
};

/** The date the IRS page says it posted each list (its "posting date"), keyed by the date inside our data. Source: docs/SOURCES.md. */
const IRS_POSTED: Record<string, string> = { "2026-12-07": "Dec 8, 2026" };

/** Who wrote what with AI: the first "AI help" bullet of DISCLOSURE.md, copied word for word into both write-ups and the AI box.
 * The short "**AI:**" line in DEVPOST-TOP.template.md is typed by hand: keep it in step. */
export const aiHelp = (): string =>
  must(read("docs/gf/DISCLOSURE.md").match(/^## AI help[^\n]*\n- (.+)$/m)?.[1], "first AI help bullet in DISCLOSURE.md").replace(/\*\*/g, "");

export function buildValues(): Record<string, string> {
  const index = json("public-data/live/index.json");
  const ins = json("public-data/live/insights.json");
  const pipe = json("public-data/live/pipeline.json");
  const bench = json("bench/results.json");
  const facts = json("docs/gf/run-facts.json");
  const notes = read("docs/DATA-NOTES.md");
  const sources = read("docs/SOURCES.md");

  // Money in cents from here on, so the 10% cap never rounds up.
  const cents = (d: number) => Math.round(d * 100);
  const amounts: number[] = index.orgs.filter((o: any) => o.totalConfirmed > 0).map((o: any) => o.totalConfirmed).sort((a: number, b: number) => a - b);
  const median = amounts.length % 2 ? amounts[(amounts.length - 1) / 2] : (amounts[amounts.length / 2 - 1] + amounts[amounts.length / 2]) / 2;

  const total: number = ins.totals.cash;
  const topType = ins.byPropertyType.reduce((a: any, b: any) => (b.cash > a.cash ? b : a));
  if (topType.properties !== 1) throw new Error("Top payment type is no longer one single payment; reword the template.");
  const other = ins.byHolderKind.find((k: any) => k.kind === "other");

  const EXAMPLE_EIN = "770039617";
  const example = json(`public-data/live/orgs/${EXAMPLE_EIN}.json`);
  const exCents = cents(example.totalConfirmed);
  const capCents = Math.floor(exCents / 10);

  const acc = must(notes.match(/Result: right (\d+), wrong (\d+), unsure (\d+)\./), "fresh accuracy result in DATA-NOTES.md");
  const low = must(notes.match(/95% lower bound on precision (\d+\.\d)%/)?.[1], "95% lower bound in DATA-NOTES.md");
  const accPairs = Number(acc[1]) + Number(acc[2]) + Number(acc[3]);
  const accLow = range95(Number(acc[1]), accPairs).low;
  if (accLow !== `${low}%`) throw new Error(`Accuracy range: DATA-NOTES.md says ${low}%, the formula says ${accLow}`);
  const nff = must(sources.match(/Over half \((\d+%)\) of respondents/)?.[1], "NFF 52% quote in SOURCES.md");

  // The State's own total, for the why line: the Controller's words as SOURCES.md quotes them. Never Owed's number.
  const stateTotal = must(sources.match(/\]\((https:\/\/patch\.com\/[^)]+)\)[^\n]*?“(more than \$\d+ billion) in unclaimed property/), "the State's total in SOURCES.md");

  // The closest other project's own total, from its README as SOURCES.md quotes it. Never Owed's number.
  const peer = must(sources.match(/ca-unclaimed-nonprofits\][^\n]*?groups, \$([\d,]+), State file/)?.[1], "the other project's total in SOURCES.md");

  // The group page only gets this sentence if a group-page file really uses the SavingsLine.
  const groupFiles = [...walk("app/org"), ...walk("components").filter((f) => /components\/(org|group)/i.test(f))];
  const savingsSentence = groupFiles.some((f) => /SavingsLine/.test(read(f))) ? "Each group page also shows the most a finder could take from that group." : "";
  const lb = json("public-data/live/research/left-behind.json");
  const validation = read("public-data/live/download/VALIDATION.md");
  const rec = must(validation.match(/about \*\*(\d+)% of the real matches I can find\*\* \(95% range \*\*([\d.]+)% to ([\d.]+)%\*\*/), "recall estimate in VALIDATION.md");
  const blind = must(validation.match(/\*\*0 wrong matches in (\d+) decided Confirmed pairs\*\*/)?.[1], "287-pair line in VALIDATION.md");
  const sens = (label: string) => {
    const row = validation.match(new RegExp(`\\| ${label} \\| (\\d+) \\| (\\$[\\d,.]+) \\|`));
    return must(row, `sensitivity row "${label}" in VALIDATION.md`);
  };
  const strictAll = sens("All three");
  const noTop = sens("Without the largest 1 property");
  const noTop10 = sens("Without the largest 10 properties");
  const r2 = json("analysis/recall-v2/results.json").strict.recall;
  const a300 = json("analysis/accuracy-300/results.json").main.all;
  const topOrg = index.orgs.reduce((a: any, b: any) => (b.totalConfirmed > a.totalConfirmed ? b : a));
  const holders = json("public-data/live/research/holders.json");
  const hc = holders.concentration.cash;
  const hTop = holders.topHolders[0];
  const cell = (pid: string, cid: string) => must(lb.partitions.find((p: any) => p.id === pid)?.cells.find((c: any) => c.id === cid), `left-behind cell ${pid}/${cid}`);
  const term = (name: string) => must(lb.models[0].terms.find((t: any) => t.name === name), `left-behind term ${name}`);
  const pct2 = (n: number) => `${(n * 100).toFixed(2)}%`;
  const or = (name: string, d = 1) => `${term(name).oddsRatio.toFixed(d)} (range ${term(name).oddsLo.toFixed(d)} to ${term(name).oddsHi.toFixed(d)})`;
  const okIdx = json("public-data/live/ok/index.json");
  const okBlind = must(notes.match(/(\d+) new random Confirmed pairs[\s\S]*?\*\*(\d+) wrong, (\d+) right/), "Oklahoma blind check in DATA-NOTES.md");
  const okRange = range95(Number(okBlind[3]), Number(okBlind[1]));
  // The plain name search (analysis/baseline): a count of every group, not a sample, so it has no range.
  const base = json("analysis/baseline/results.json");
  if (base.part1.groups !== index.totals.confirmed.orgsWithCash) throw new Error("The baseline study is on a different set of groups; re-run analysis/baseline/run.ts.");
  const extra = (id: string): number => must(base.part2.categories.find((c: any) => c.category === id)?.properties, `baseline category ${id}`);
  const extraBad = extra("published_for_other_group") + extra("name_shared_by_several_groups");
  if (extraBad * 2 >= base.part2.extraProperties) throw new Error("Most extra results are now wrong or shared names; reword the baseline row.");
  // Confirmed money where the State's own file says a claim is already started (claimState "pending").
  let startedCents = 0, startedCount = 0;
  for (const f of readdirSync(path.join(ROOT, "public-data/live/orgs")).filter((n) => n.endsWith(".json"))) {
    const o = json(`public-data/live/orgs/${f}`);
    const confirmed = new Set(o.matches.filter((m: { tier: string }) => m.tier === "confirmed").map((m: { propertyId: string }) => m.propertyId));
    for (const p of o.properties) if (confirmed.has(p.id) && p.claimState === "pending") { startedCents += cents(p.amount ?? 0); startedCount += 1; }
  }
  const old = bench.previous;
  const fresh = bench.fresh.confirmed;
  type OkOrg = { name: string; totalConfirmed: number };
  const okTopOrg = (okIdx.orgs as OkOrg[]).reduce((a, b) => (b.totalConfirmed > a.totalConfirmed ? b : a));
  if (!/hospital/i.test(okTopOrg.name)) throw new Error("Oklahoma's top group is no longer a hospital; reword the Oklahoma row.");
  return {
    aiHelp: aiHelp(),
    "ok.topShare": `${Math.round((okTopOrg.totalConfirmed / okIdx.totals.confirmed.dollars) * 100)}%`,
    "totals.confirmed.cents": usd(index.totals.confirmed.dollars).slice(1),
    "totals.confirmed.orgsWithCash": int(index.totals.confirmed.orgsWithCash),
    "totals.confirmed.properties": int(index.totals.confirmed.properties),
    "claim.started": usd(startedCents / 100),
    "claim.startedCount": int(startedCount),
    "claim.open": usd((cents(index.totals.confirmed.dollars) - startedCents) / 100),
    "tagline.money": `$${(index.totals.confirmed.dollars / 1e6).toFixed(2)}M`,
    "example.ein": EXAMPLE_EIN,
    "example.name": String(example.org.name).toLowerCase().replace(/\b\w/g, (c: string) => c.toUpperCase()),
    "example.city": String(example.org.city),
    "example.amount": (exCents / 100).toFixed(2),
    "ok.cash": usd(okIdx.totals.confirmed.dollars),
    "ok.groups": int(okIdx.totals.confirmed.orgs),
    "ok.pairs": okBlind[1],
    "ok.wrong": okBlind[2],
    "ok.right": okBlind[3],
    "ok.unsure": String(Number(okBlind[1]) - Number(okBlind[2]) - Number(okBlind[3])),
    "ok.low": okRange.low,
    "ok.high": okRange.high,
    "base.found": int(base.part1.foundGroups),
    "base.groups": int(base.part1.groups),
    "base.missed": int(base.part1.missedGroups),
    "base.dollarShare": pct1(base.part1.foundDollars / base.part1.dollars),
    "base.extra": int(base.part2.extraProperties),
    "base.extraBad": int(extraBad),
    fileDate: day(ins.fileDate),
    irsDate: day(ins.irsDate),
    irsPosted: must(IRS_POSTED[ins.irsDate], `the IRS posting date for the ${ins.irsDate} list (read it on the IRS page, then add it to IRS_POSTED)`),
    "a300.pairs": int(a300.pairs),
    "a300.right": int(a300.same),
    "a300.wrong": int(a300.different),
    "a300.unsure": int(a300.cantTell),
    "a300.low": pct1(a300.excluded.low),
    "a300.high": pct1(a300.excluded.high),
    "a300.again": int(json("analysis/accuracy-300/results.json").main.rechecked.pairs),
    halfBelow: usd(median).replace(".00", ""),
    "nff.share": nff,
    "state.total": stateTotal[2],
    "state.totalUrl": stateTotal[1],
    "peer.total": "$" + (Number(peer.replace(/,/g, "")) / 1e6).toFixed(1) + " million",
    "topType.label": topType.label,
    "topType.share": pct1(topType.cash / total),
    "topProperty.dollars": usd(topType.cash),
    "topProperty.share": pct1(topType.cash / total),
    "holderOther.share": pct1(other.cash / total),
    "example.cash": usd(exCents / 100),
    "example.cap": usd(capCents / 100),
    "example.keep": usd((exCents - capCents) / 100),
    savingsSentence,
    "newSince.groups": int(ins.newSince.newGroups),
    "newSince.cash": usd(ins.newSince.newCash),
    "newSince.prev": day(ins.newSince.prevFileDate).replace(/, \d+$/, ""),
    "acc.pairs": String(accPairs),
    "acc.right": acc[1],
    "acc.wrong": acc[2],
    "acc.low": accLow,
    stateRows: int(pipe.stateRows),
    irsOrgs: int(pipe.irsGroups),
    pairs: int(pipe.pairsScored),
    heldBack: int(pipe.heldBack.groups),
    tests: int(facts.testsPassed),
    feeCeiling: usd(ins.finderFee.maxFeesAvoided),
    "old.right": String(old.confirmedRight),
    "old.shown": String(old.confirmedShown),
    "old.low": `${old.context.rangeLow}%`,
    "old.high": `${old.context.rangeHigh}%`,
    "fresh.right": String(fresh.right),
    "fresh.wrong": String(fresh.different),
    "fresh.unsure": String(fresh.cantTell),
    "fresh.low": `${fresh.rangeLow}%`,
    "fresh.high": `${fresh.rangeHigh}%`,
    "skew.topCash": usd(Math.round(topOrg.totalConfirmed)).replace(/\.\d\d$/, ""),
    "skew.topShare": `${Math.round((topOrg.totalConfirmed / index.totals.confirmed.dollars) * 100)}%`,
    "skew.restCash": usd(Math.round(index.totals.confirmed.dollars - topOrg.totalConfirmed)).replace(/\.\d\d$/, ""),
    "skew.restOrgs": int(index.totals.confirmed.orgsWithCash - 1),
    "recall2.pairs": int(json("analysis/recall-v2/results.json").countedSampled),
    "recall2.pct": pct0(r2.pointRecallConfirmed),
    "recall2.lo": pct0(r2.recallConfirmed.low),
    "recall2.hi": pct0(r2.recallConfirmed.high),
    "recall.pct": `${rec[1]}%`,
    "recall.lo": `${rec[2]}%`,
    "recall.hi": `${rec[3]}%`,
    "recall.pairs": int(json("analysis/recall-v2/results.json").original.countedSampled),
    "blind.pairs": blind,
    "blind.low": range95(Number(blind), Number(blind)).low,
    "robust.allProps": strictAll[1],
    "robust.allCash": strictAll[2],
    "robust.noTopCash": noTop[2],
    "robust.noTop10Cash": noTop10[2],
    "hold.top1": pct1(hc.top1Share),
    "hold.top1Name": String(hTop.name).toLowerCase().replace(/\b\w/g, (c: string) => c.toUpperCase()),
    "hold.top10": pct1(hc.top10Share),
    "hold.top10Lo": pct1(hc.top10Range.lo),
    "hold.top10Hi": pct1(hc.top10Range.hi),
    "hold.n": int(hc.holders),
    "lb.orgs": int(lb.headline.orgs),
    "lb.confirmed": int(lb.headline.confirmedOrgs),
    "lb.bigRate": pct1(cell("size-income", "9").rate),
    "lb.zeroRate": pct2(cell("size-income", "0").rate),
    "lb.bigOdds": or("income:9", 0),
    "lb.oldRate": pct2(cell("age", "pre1950").rate),
    "lb.newRate": pct2(cell("age", "2020s").rate),
    "lb.oldOdds": or("age:pre1950", 2),
    "lb.newOdds": or("age:2020s", 2),
    "lb.healthRate": pct2(cell("field", "E").rate),
    "lb.healthOdds": or("field:E", 1),
  };
}

// The shared top of both write-ups lives in DEVPOST-TOP.template.md and is dropped in as {{top}}.
const withTop = (values: Record<string, string>) => ({ ...values, top: render(read("docs/gf/DEVPOST-TOP.template.md"), values) });

export function render(template: string, values: Record<string, string>): string {
  const out = template.replace(/\{\{([^}]+)\}\}/g, (_m, key: string) => {
    const v = values[key.trim()];
    if (v === undefined) throw new Error(`No value for {{${key}}}`);
    return v;
  });
  if (out.includes("{{")) throw new Error("A placeholder is left over");
  return out;
}

const STAMP = "Filled from public-data/live/*.json, bench/results.json, docs/DATA-NOTES.md and docs/SOURCES.md by `node docs/gf/fill.ts`. Do not edit by hand: edit the matching docs/gf/*.template.md and re-run. `npx vitest run tests/docs` checks it.";

export function buildDevpost(): string {
  const body = render(read("docs/gf/DEVPOST.template.md"), withTop(buildValues()));
  return `# DEVPOST — Owed for Global FinTech Innovation Challenge 2026 (filled, short version)\n\n${STAMP}\n\n${body}`;
}

export function buildDevpostLong(): string {
  const body = render(read("docs/gf/DEVPOST-LONG.template.md"), withTop(buildValues()));
  return `# DEVPOST (long version) — Owed for Global FinTech Innovation Challenge 2026\n\nThe short version in DEVPOST.md is what gets pasted. This long one keeps every number, the law quotes and the challenges. ${STAMP}\n\n${body}`;
}

export function buildPaste(): string {
  const body = render(read("docs/gf/DEVPOST.template.md"), withTop(buildValues()));
  const field = (name: string) => {
    const m = body.match(new RegExp(`## ${name}[^\\n]*\\n([\\s\\S]*?)(?=\\n## |$)`));
    return must(m?.[1], `section ${name}`).trim();
  };
  const about = must(body.match(/-----\n([\s\S]*?)\n-----/)?.[1], "about text");
  const tagline = field("Tagline").split("\n")[0];
  const links = field("Try-it links");
  return `# DEVPOST-PASTE — Owed for Global FinTech: paste each block into its Devpost field\n\n${STAMP}\n<ANGLE BRACKETS> are filled in at submit.\n\n` +
    `## Field: Project name\n${field("Project name")}\n\n` +
    `## Field: Tagline (60 characters or less)\n${tagline}\n\n` +
    `## Field: About the project (paste everything between the two lines; ${about.length} characters)\n-----\n${about}\n-----\n\n` +
    `## Field: Built with (tags, comma separated)\n${field("Built with")}\n\n` +
    `## Field: Try-it links\n${links}\n\n` +
    `## Field: Prize picks\n${field("Prize picks")}\n\n` +
    `## Field: Image gallery\nFiles and captions: docs/gf/GALLERY-CARDS.md (the 13 designed cards in docs/gf/gallery-cards/, upload in file order). Project image: docs/gf/thumbnail.jpg. Do not upload docs/gf/gallery/ (old raw shots).\n\n` +
    `## Field: AI disclosure (if the form has a box)\n${aiHelp()} Two blind Claude reviewers labeled name pairs in the accuracy checks (not a person). No AI in the matcher, the money math or the offer checker; the site makes no AI call. I recorded the video voiceover myself; there is no AI voice.\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(path.join(ROOT, "docs/gf/DEVPOST.md"), buildDevpost());
  writeFileSync(path.join(ROOT, "docs/gf/DEVPOST-PASTE.md"), buildPaste());
  writeFileSync(path.join(ROOT, "docs/gf/DEVPOST-LONG.md"), buildDevpostLong());
  console.log("wrote docs/gf/DEVPOST.md and docs/gf/DEVPOST-PASTE.md");
}
