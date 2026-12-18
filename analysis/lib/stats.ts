// Small, dependency-free statistics helpers. Every function is pure and tested in tests/analysis/.

export const Z95 = 1.959963984540054; // standard normal 97.5th percentile

export type Interval = { lo: number; hi: number };

/** Wilson score interval for a proportion k/n (Wilson 1927). n = 0 gives null. */
export function wilson(k: number, n: number, z: number = Z95): (Interval & { p: number }) | null {
  if (n <= 0) return null;
  if (k < 0 || k > n) throw new Error(`wilson: need 0 <= k <= n, got k=${k} n=${n}`);
  const p = k / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const centre = (p + z2 / (2 * n)) / denom;
  const half = (z / denom) * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n));
  return { p, lo: Math.max(0, centre - half), hi: Math.min(1, centre + half) };
}

/** Rate ratio (a/n1)/(b/n2) with the log (Katz) interval. Needs a > 0 and b > 0. */
export function rateRatio(a: number, n1: number, b: number, n2: number, z: number = Z95) {
  if (a <= 0 || b <= 0) return null;
  const rr = a / n1 / (b / n2);
  const se = Math.sqrt(1 / a - 1 / n1 + 1 / b - 1 / n2);
  return { rr, lo: Math.exp(Math.log(rr) - z * se), hi: Math.exp(Math.log(rr) + z * se) };
}

/** Deterministic random numbers in [0, 1). Same seed, same stream, on every machine. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One draw from Binomial(n, p) by geometric skipping: cost is about n*p, so it suits rare events. */
export function binomialDraw(n: number, p: number, rnd: () => number): number {
  if (p <= 0 || n <= 0) return 0;
  if (p >= 1) return n;
  const logq = Math.log1p(-p);
  let pos = 0;
  let hits = 0;
  for (;;) {
    pos += Math.floor(Math.log(1 - rnd()) / logq) + 1;
    if (pos > n) return hits;
    hits += 1;
  }
}

/** Linear-interpolated percentile of an already sorted array (q in 0..1). */
export function percentileSorted(sorted: readonly number[], q: number): number {
  if (sorted.length === 0) return Number.NaN;
  const idx = (sorted.length - 1) * q;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

export function median(values: readonly number[]): number {
  return percentileSorted([...values].sort((x, y) => x - y), 0.5);
}

/**
 * Bootstrap interval for "dollars per organisation" in one cell: n organisations of which the
 * listed amounts are the Confirmed ones (everyone else holds $0). Each resample draws how many
 * organisations hold money (binomial), then that many amounts with replacement.
 * Returns the percentile interval of total dollars divided by n.
 */
export function bootstrapDollarsPerOrg(
  n: number,
  amounts: readonly number[],
  resamples: number,
  rnd: () => number,
): Interval | null {
  if (n <= 0 || amounts.length === 0) return null;
  const p = amounts.length / n;
  const out: number[] = [];
  for (let r = 0; r < resamples; r++) {
    const k = binomialDraw(n, p, rnd);
    let sum = 0;
    for (let i = 0; i < k; i++) sum += amounts[Math.floor(rnd() * amounts.length)];
    out.push(sum / n);
  }
  out.sort((x, y) => x - y);
  return { lo: percentileSorted(out, 0.025), hi: percentileSorted(out, 0.975) };
}

/** Bootstrap percentile interval for the median of the listed amounts. */
export function bootstrapMedian(amounts: readonly number[], resamples: number, rnd: () => number): Interval | null {
  if (amounts.length === 0) return null;
  const out: number[] = [];
  for (let r = 0; r < resamples; r++) {
    const draw: number[] = [];
    for (let i = 0; i < amounts.length; i++) draw.push(amounts[Math.floor(rnd() * amounts.length)]);
    out.push(median(draw));
  }
  out.sort((x, y) => x - y);
  return { lo: percentileSorted(out, 0.025), hi: percentileSorted(out, 0.975) };
}

/** Round to cents without floating drift. */
export function cents(x: number): number {
  return Math.round(x * 100) / 100;
}
