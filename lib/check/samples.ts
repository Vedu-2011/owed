// Three one-click sample offers for /check, plus the worked dollar examples. Pure: no data files, no AI.
import { capCents, type FlagKey } from "./rules";

export type SampleId = "fair" | "overCap" | "upfrontBank";

export interface Sample {
  id: SampleId;
  fee: string;
  unit: "pct";
  flags: readonly FlagKey[];
}

/** Used when the page doesn't know a group. With ?org= the group's own Confirmed cash is used instead. */
export const SAMPLE_AMOUNT_CENTS = 250_000;

export const SAMPLES: readonly Sample[] = [
  { id: "fair", fee: "8", unit: "pct", flags: [] },
  { id: "overCap", fee: "25", unit: "pct", flags: [] },
  { id: "upfrontBank", fee: "10", unit: "pct", flags: ["upfront", "bank"] },
];

const dollars = (cents: number) => (cents / 100).toFixed(2);

/** A link that fills the form with this sample and shows the answer right away. */
export function sampleHref(base: string, s: Sample, amountCents: number, org: string | null): string {
  const q = new URLSearchParams({ go: "1", amount: dollars(amountCents), fee: s.fee, unit: s.unit });
  for (const f of s.flags) q.set(f, "1");
  if (org) q.set("org", org);
  q.set("ex", "1");
  return `${base}?${q.toString()}#result`;
}

export interface WorkedExample { amountCents: number; capCents: number; keepCents: number }

/** Made-up amounts that show the 10% math: the cap is rounded down to the cent so it is never over. */
export const EXAMPLE_AMOUNTS_CENTS: readonly number[] = [87_400, 250_000, 1_234_567];

export function workedExamples(amounts: readonly number[] = EXAMPLE_AMOUNTS_CENTS): WorkedExample[] {
  return amounts.map((a) => ({ amountCents: a, capCents: capCents(a), keepCents: a - capCents(a) }));
}
