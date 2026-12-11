// "What if this hold-back rule were relaxed?" on the DEV labels only. PROPOSALS: nothing in engine/ changes.
//   npx tsx bench/whatif.ts
import { BenchError, dataDirOf, loadBench } from "./load";
import { formatCents, formatInterval, formatPercent, renderTally, tally, whatIf } from "./tally";
import type { RelaxableRule, Shift } from "./tally";

export const PROPOSALS: readonly { label: string; rules: readonly RelaxableRule[] }[] = [
  { label: "Ignore a STREET conflict (446 properties statewide were held back by it)", rules: ["street_conflict"] },
  { label: "Ignore a ZIP conflict (255 properties statewide were held back by it)", rules: ["zip_conflict"] },
];

export function renderShift(label: string, shift: Shift): string[] {
  const { toConfirmed, toLikely } = shift.moved;
  const before = shift.before.tiers.confirmed;
  const after = shift.after.tiers.confirmed;
  return [
    "",
    `PROPOSAL: ${label}`,
    `  Dev pairs with this reason: ${shift.hit}`,
    `  Would move to Confirmed: ${toConfirmed.pairs} (people said same ${toConfirmed.same}, different ${toConfirmed.different}, can't tell ${toConfirmed.unsure})`,
    `  Would move to Likely: ${toLikely.pairs} (same ${toLikely.same}, different ${toLikely.different}, can't tell ${toLikely.unsure})`,
    `  Confirmed precision: ${formatPercent(before.precision)} -> ${formatPercent(after.precision)} ${formatInterval(after.interval)}`.trimEnd(),
    `  Confirmed count: ${before.pairs} -> ${after.pairs}`,
    `  Confirmed money in the dev sample: ${formatCents(shift.before.confirmedCents)} -> ${formatCents(shift.after.confirmedCents)}`,
    `    added and said same: ${formatCents(shift.addedCents.same)} · added and said different (would be WRONG money): ${formatCents(shift.addedCents.different)} · added, can't tell: ${formatCents(shift.addedCents.unsure)}`,
    ...(toConfirmed.pairs + toLikely.pairs < 10 ? ["  Warning: fewer than 10 pairs move, so this is too small to trust."] : []),
  ];
}

export async function runWhatIf(dataDir = dataDirOf()): Promise<string[]> {
  const loaded = await loadBench("dev", dataDir);
  if (loaded.answered === 0) return [`Waiting for labels: 0 of ${loaded.total} DEV pairs have an answer yet.`];
  const lines = [
    `DEV set · ${loaded.answered} of ${loaded.total} pairs answered. Proposals only: no engine rule was changed.`,
    "Each pair is judged on its own (no rival organizations). Dev pairs are spread over name-score bands, not statewide.",
    ...renderTally("Today", tally(loaded.rows)),
  ];
  const proposals = [
    ...PROPOSALS,
    { label: "Ignore BOTH conflicts together", rules: PROPOSALS.flatMap(({ rules }) => rules) },
  ];
  for (const { label, rules } of proposals) lines.push(...renderShift(label, whatIf(loaded.rows, rules)));
  return lines;
}

async function main() {
  if (process.argv.length > 2) throw new BenchError("This command takes no options. It only ever reads the DEV pairs.");
  for (const line of await runWhatIf()) console.log(line);
}

if (process.argv[1]?.endsWith("whatif.ts")) {
  main().catch((error) => {
    console.error(error instanceof BenchError ? error.message : error instanceof Error && error.name === "LabelDataError" ? error.message : "Bench what-if failed.");
    process.exitCode = 1;
  });
}
