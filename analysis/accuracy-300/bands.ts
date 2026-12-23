// Dollar bands for the accuracy-300 report. Fixed before any label existed.
export const BANDS = ["under $1,000", "$1,000 to $4,999", "$5,000 to $24,999", "$25,000 and up"] as const;
export type Band = (typeof BANDS)[number];

export function bandOf(amount: number): Band {
  if (amount < 1_000) return BANDS[0];
  if (amount < 5_000) return BANDS[1];
  if (amount < 25_000) return BANDS[2];
  return BANDS[3];
}
