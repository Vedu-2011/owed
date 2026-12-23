// Accuracy-300: recomputes every number in REPORT.md from labels.json (no private files needed).
//   npx tsx analysis/accuracy-300/score.ts
// Prints the numbers and writes results.json next to this file.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { finalAnswer, precision, scoreAll, withNeutral } from "./tally";
import type { LabelRow } from "./tally";
import type { DetailRow } from "./build";

const precisionOf = (rows: readonly LabelRow[]) => precision(rows.map((r) => finalAnswer(r, "main")));
const pct = (x: number | null) => (x === null ? "n/a" : `${(x * 100).toFixed(1)}%`);

function main() {
  const file = JSON.parse(readFileSync(join(__dirname, "labels.json"), "utf8")) as { run: string; pairs: DetailRow[] };
  const result = scoreAll(file.pairs);
  const byNameSource = {
    sortName: precisionOf(file.pairs.filter((r) => r.sortNameMatch)),
    legalName: precisionOf(file.pairs.filter((r) => !r.sortNameMatch)),
  };
  const sensitivity = scoreAll(file.pairs.map(withNeutral));
  const notSame = file.pairs
    .filter((r) => finalAnswer(r, "strict") !== "same" || finalAnswer(withNeutral(r), "strict") !== "same")
    .map((r) => ({
      id: r.id, main: finalAnswer(r, "main"), strict: finalAnswer(r, "strict"), a: r.a, b: r.b, c: r.c,
      ownerName: r.ownerName, orgName: r.orgName, orgSortName: r.orgSortName, ein: r.ein, band: r.band, fresh: r.fresh,
      neutral: r.neutral, neutralMain: finalAnswer(withNeutral(r), "main"), neutralStrict: finalAnswer(withNeutral(r), "strict"),
      reasons: r.reasons, matcherWhy: r.matcherWhy,
    }));
  writeFileSync(join(__dirname, "results.json"), `${JSON.stringify({ run: file.run, ...result, byNameSource, sensitivityNeutralReviewer2: { agreementAB: sensitivity.agreementAB, main: sensitivity.main, strict: sensitivity.strict }, notSame }, null, 2)}\n`);

  const line = (label: string, p: (typeof result.main)["all"]) =>
    console.log(
      `${label.padEnd(28)} ${String(p.pairs).padStart(3)} pairs · same ${p.same} · different ${p.different} · can't tell ${p.cantTell}` +
        ` · excl ${pct(p.excluded.value)} (${pct(p.excluded.low)}–${pct(p.excluded.high)})` +
        ` · as wrong ${pct(p.asWrong.value)} (${pct(p.asWrong.low)}–${pct(p.asWrong.high)})`,
    );
  console.log(`Run ${file.run.slice(0, 12)} · A/B agreed on ${result.agreementAB.agree} of ${result.agreementAB.of}`);
  for (const rule of ["main", "strict"] as const) {
    console.log(`\n${rule === "main" ? "MAIN rule (disagreement → reviewer 3)" : "STRICT rule (any disagreement → can't tell)"}`);
    line("all", result[rule].all);
    line("never checked before", result[rule].fresh);
    line("re-checked", result[rule].rechecked);
  }
  console.log("\nBy dollar band (main rule)");
  for (const band of result.byBand) line(band.band, band);
  console.log(
    `\nWeighted (main rule, can't tell as wrong): ${pct(result.weighted.rowsShareSame)} of ${result.weighted.rows} property rows,` +
      ` ${pct(result.weighted.dollarsShareSame)} of $${result.weighted.dollars.toLocaleString("en-US")}`,
  );
  console.log("\nBy how the name matched (main rule)");
  line("IRS sort name", byNameSource.sortName);
  line("IRS legal name", byNameSource.legalName);
  console.log(`\nSensitivity: reviewer 2 re-run on A151–A300 with neutral instructions · A/B agreed on ${sensitivity.agreementAB.agree} of 300`);
  line("main rule, all", sensitivity.main.all);
  line("strict rule, all", sensitivity.strict.all);
  console.log("\nNot a clean same (in either version)");
  for (const r of notSame) {
    const n = r.neutral ? ` · neutral b=${r.neutral.b} c=${r.neutral.c ?? "-"} → main=${r.neutralMain} strict=${r.neutralStrict}` : "";
    console.log(`${r.id} main=${r.main} strict=${r.strict} (a=${r.a} b=${r.b} c=${r.c ?? "-"})${n} · ${r.matcherWhy?.[0] ?? ""}`);
  }
}

main();
