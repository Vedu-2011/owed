// Fills docs/gf/PAPER.template.md from the data files -> docs/gf/PAPER.md.
// Run: node docs/gf/paper.ts      Every {{name}} must have a value. No number is typed into the template.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildValues, render } from "./fill.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");
const json = (p: string) => JSON.parse(read(p));
const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const int = (n: number) => n.toLocaleString("en-US");
const pct1 = (n: number) => `${(n * 100).toFixed(1)}%`;

// Gap markers stay in the file on purpose: they say what is missing and where it will come from.
export const GAPS = {
  validation: "[GAP: the validation report (recall estimate, sensitivity) from the data lane is not on branch gf yet; replace this sentence with its numbers.]",
  leftBehind: "[GAP: analysis/REPORT.md (left-behind analysis against all California nonprofits) is not on branch gf yet. No left-behind number is claimed here.]",
  dataset: "[GAP: the downloadable dataset and codebook are not on branch gf yet; link them when they are.]",
};

export function buildPaperValues(): Record<string, string> {
  const base = buildValues();
  const ins = json("public-data/live/insights.json");
  const pipe = json("public-data/live/pipeline.json");
  const bench = json("bench/results.json");
  const stats = json("public-data/live/stats.json");
  const total: number = ins.totals.cash;
  const sizes: { bucket: string; groups: number; cash: number }[] = ins.bySize;
  const sum = (bs: string[], f: "groups" | "cash") => sizes.filter((s) => bs.includes(s.bucket)).reduce((a, s) => a + s[f], 0);
  const small = ["<100", "100-499", "500-1999"];
  const big = ["10000-49999", "50000+"];
  const smallCash = sum(small, "cash");
  const bigCash = sum(big, "cash");
  const kind = (k: string) => ins.byHolderKind.find((x: any) => x.kind === k);
  const top = ins.topHolders[0];
  const fresh = bench.fresh;
  return {
    ...base,
    groupsSmall: String(sum(small, "groups")),
    smallCash: usd(smallCash),
    smallShare: pct1(smallCash / total),
    bigGroups: String(sum(big, "groups")),
    bigCash: usd(bigCash),
    bigShare: pct1(bigCash / total),
    "totals.confirmed.properties": int(ins.totals.properties),
    "topHolder.name": top.name,
    "topHolder.groups": String(top.groups),
    "topHolder.cash": usd(top.cash),
    "bank.cash": usd(kind("bank").cash),
    "ins.cash": usd(kind("insurance").cash),
    "old.date": bench.previous.date,
    "old.pairs": String(bench.previous.pairs),
    "fresh.date": fresh.date,
    "fresh.pairs": String(fresh.pairs),
    "fresh.pct": fresh.confirmed.percent,
    freshConfirmedTotal: int(fresh.confirmedTotal),
    likelyRight: String(fresh.likely.right),
    likelyWrong: String(fresh.likely.different),
    likelyUnsure: String(fresh.likely.cantTell),
    likelyLow: fresh.likely.rangeLow,
    likelyHigh: fresh.likely.rangeHigh,
    stateProperties: int(pipe.stateProperties),
    pairsIfAll: int(pipe.pairsIfAll),
    tierConfirmed: int(pipe.tiers.confirmed),
    heldBackPairs: int(pipe.heldBack.confirmed),
    tierLikely: int(pipe.tiers.likely),
    tierCantTell: int(pipe.tiers.cantTell),
    rerunDiff: String(pipe.twice.onlyInFirst + pipe.twice.onlyInSecond),
    lookingOrgs: int(stats.scale.orgLooking.properties),
    lookingDollars: usd(stats.scale.orgLooking.dollars),
    provenShare: stats.scale.proven.shareOfDollarsPercent,
    studyCount: "five",
    groupsSmallAmount: "$2,000",
    GAP_VALIDATION: GAPS.validation,
    GAP_LEFTBEHIND: GAPS.leftBehind,
    GAP_DATASET: GAPS.dataset,
    REFS_EXTRA: read("docs/gf/PAPER.refs.md").trim(),
  };
}

export function buildPaper(): string {
  return render(read("docs/gf/PAPER.template.md"), buildPaperValues());
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(path.join(ROOT, "docs/gf/PAPER.md"), buildPaper());
  console.log("wrote docs/gf/PAPER.md");
}
