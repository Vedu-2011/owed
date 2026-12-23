// Accuracy-300: recomputes every number in REPORT.md from labels.json (no private files needed).
//   npx tsx analysis/accuracy-300/score.ts
// Prints the numbers and writes results.json next to this file.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { finalAnswer, scoreAll } from "./tally";
import type { DetailRow } from "./build";

const pct = (x: number | null) => (x === null ? "n/a" : `${(x * 100).toFixed(1)}%`);

function main() {
  const file = JSON.parse(readFileSync(join(__dirname, "labels.json"), "utf8")) as { run: string; pairs: DetailRow[] };
  const result = scoreAll(file.pairs);
  const notSame = file.pairs
    .filter((r) => finalAnswer(r, "strict") !== "same")
    .map((r) => ({
      id: r.id, main: finalAnswer(r, "main"), strict: finalAnswer(r, "strict"), a: r.a, b: r.b, c: r.c,
      ownerName: r.ownerName, orgName: r.orgName, orgSortName: r.orgSortName, ein: r.ein, band: r.band, fresh: r.fresh,
      reasons: r.reasons, matcherWhy: r.matcherWhy,
    }));
  writeFileSync(join(__dirname, "results.json"), `${JSON.stringify({ run: file.run, ...result, notSame }, null, 2)}\n`);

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
  console.log("\nNot a clean same");
  for (const r of notSame) console.log(`${r.id} main=${r.main} strict=${r.strict} (a=${r.a} b=${r.b} c=${r.c ?? "-"}) · ${r.matcherWhy?.[0] ?? ""}`);
}

main();
