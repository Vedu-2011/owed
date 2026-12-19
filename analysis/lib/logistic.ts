// Logistic regression on grouped binomial data (Newton / IRLS), with Wald intervals.
// No dependencies. Checked against a closed-form 2x2 case and against scipy in tests/analysis/.

import { Z95 } from "./stats";

export type Pattern = { x: readonly number[]; n: number; k: number };

export type Coefficient = {
  name: string;
  beta: number;
  se: number;
  oddsRatio: number;
  oddsLo: number;
  oddsHi: number;
  z: number;
};

export type Fit = {
  coefficients: Coefficient[];
  logLik: number;
  nullLogLik: number;
  iterations: number;
  converged: boolean;
  n: number;
  events: number;
  /** Model-based covariance matrix of the coefficients (same order as `coefficients`). */
  cov: number[][];
};

const MAX_ITER = 50;
const TOL = 1e-10;

/** Cholesky factor L (lower) of a symmetric positive-definite matrix. Throws if not positive definite. */
function cholesky(a: number[][]): number[][] {
  const m = a.length;
  const l = Array.from({ length: m }, () => new Array<number>(m).fill(0));
  for (let i = 0; i < m; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = a[i][j];
      for (let t = 0; t < j; t++) sum -= l[i][t] * l[j][t];
      if (i === j) {
        if (sum <= 1e-12) throw new Error("logistic: matrix not positive definite (a level may have no events or no non-events)");
        l[i][j] = Math.sqrt(sum);
      } else {
        l[i][j] = sum / l[j][j];
      }
    }
  }
  return l;
}

function solveWithFactor(l: number[][], b: number[]): number[] {
  const m = l.length;
  const y = new Array<number>(m).fill(0);
  for (let i = 0; i < m; i++) {
    let s = b[i];
    for (let t = 0; t < i; t++) s -= l[i][t] * y[t];
    y[i] = s / l[i][i];
  }
  const x = new Array<number>(m).fill(0);
  for (let i = m - 1; i >= 0; i--) {
    let s = y[i];
    for (let t = i + 1; t < m; t++) s -= l[t][i] * x[t];
    x[i] = s / l[i][i];
  }
  return x;
}

function inverseWithFactor(l: number[][]): number[][] {
  const m = l.length;
  const cols = Array.from({ length: m }, (_, j) => solveWithFactor(l, Array.from({ length: m }, (_, i) => (i === j ? 1 : 0))));
  return Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => cols[j][i]));
}

function logLikelihood(patterns: readonly Pattern[], beta: readonly number[]): number {
  let ll = 0;
  for (const pt of patterns) {
    let eta = 0;
    for (let j = 0; j < beta.length; j++) eta += pt.x[j] * beta[j];
    // k*eta - n*log(1+e^eta), written to stay finite for large |eta|
    ll += pt.k * eta - pt.n * (Math.max(eta, 0) + Math.log1p(Math.exp(-Math.abs(eta))));
  }
  return ll;
}

/**
 * Fit logit(p) = X beta by Newton steps. Each pattern is one distinct row of the design matrix
 * (include the intercept column yourself) with n trials and k events.
 */
export function fitLogistic(patterns: readonly Pattern[], names: readonly string[]): Fit {
  const m = names.length;
  if (patterns.length === 0) throw new Error("logistic: no data");
  for (const pt of patterns) if (pt.x.length !== m) throw new Error("logistic: design row has the wrong width");
  const events = patterns.reduce((s, p) => s + p.k, 0);
  const total = patterns.reduce((s, p) => s + p.n, 0);

  let beta = new Array<number>(m).fill(0);
  let converged = false;
  let iterations = 0;
  let factor: number[][] | null = null;

  for (iterations = 1; iterations <= MAX_ITER; iterations++) {
    const info = Array.from({ length: m }, () => new Array<number>(m).fill(0));
    const score = new Array<number>(m).fill(0);
    for (const pt of patterns) {
      let eta = 0;
      for (let j = 0; j < m; j++) eta += pt.x[j] * beta[j];
      const p = 1 / (1 + Math.exp(-eta));
      const w = pt.n * p * (1 - p);
      const resid = pt.k - pt.n * p;
      for (let a = 0; a < m; a++) {
        if (pt.x[a] === 0) continue;
        score[a] += pt.x[a] * resid;
        for (let b = 0; b <= a; b++) info[a][b] += w * pt.x[a] * pt.x[b];
      }
    }
    for (let a = 0; a < m; a++) for (let b = a + 1; b < m; b++) info[a][b] = info[b][a];
    factor = cholesky(info);
    const step = solveWithFactor(factor, score);
    beta = beta.map((v, j) => v + step[j]);
    if (Math.max(...step.map(Math.abs)) < TOL) {
      converged = true;
      break;
    }
  }
  if (!factor) throw new Error("logistic: no iterations ran");

  // Information matrix at the final beta, for the standard errors.
  const info = Array.from({ length: m }, () => new Array<number>(m).fill(0));
  for (const pt of patterns) {
    let eta = 0;
    for (let j = 0; j < m; j++) eta += pt.x[j] * beta[j];
    const p = 1 / (1 + Math.exp(-eta));
    const w = pt.n * p * (1 - p);
    for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) info[a][b] += w * pt.x[a] * pt.x[b];
  }
  const cov = inverseWithFactor(cholesky(info));

  const pNull = events / total;
  const nullLogLik = events * Math.log(pNull) + (total - events) * Math.log(1 - pNull);

  const coefficients = names.map((name, j): Coefficient => {
    const se = Math.sqrt(cov[j][j]);
    return {
      name,
      beta: beta[j],
      se,
      oddsRatio: Math.exp(beta[j]),
      oddsLo: Math.exp(beta[j] - Z95 * se),
      oddsHi: Math.exp(beta[j] + Z95 * se),
      z: beta[j] / se,
    };
  });

  return { coefficients, logLik: logLikelihood(patterns, beta), nullLogLik, iterations, converged, n: total, events, cov };
}
