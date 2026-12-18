import { describe, expect, test } from "vitest";
import { fitLogistic } from "../../analysis/lib/logistic";

describe("logistic regression", () => {
  test("a 2x2 table matches the closed form", () => {
    // exposed: 30 of 1000; not exposed: 10 of 2000
    const fit = fitLogistic(
      [
        { x: [1, 0], n: 2000, k: 10 },
        { x: [1, 1], n: 1000, k: 30 },
      ],
      ["(intercept)", "exposed"],
    );
    const b0 = Math.log(10 / 1990);
    const or = (30 / 970) / (10 / 1990);
    const se = Math.sqrt(1 / 30 + 1 / 970 + 1 / 10 + 1 / 1990);
    expect(fit.converged).toBe(true);
    expect(fit.coefficients[0].beta).toBeCloseTo(b0, 8);
    expect(fit.coefficients[1].oddsRatio).toBeCloseTo(or, 7);
    expect(fit.coefficients[1].se).toBeCloseTo(se, 7);
    expect(fit.coefficients[1].oddsLo).toBeCloseTo(Math.exp(Math.log(or) - 1.959963984540054 * se), 6);
    expect(fit.coefficients[1].oddsHi).toBeCloseTo(Math.exp(Math.log(or) + 1.959963984540054 * se), 6);
    expect(fit.n).toBe(3000);
    expect(fit.events).toBe(40);
  });

  test("two predictors match scipy (BFGS on the exact likelihood)", () => {
    const fit = fitLogistic(
      [
        { x: [1, 0, 0], n: 400, k: 4 },
        { x: [1, 1, 0], n: 300, k: 9 },
        { x: [1, 0, 1], n: 250, k: 12 },
        { x: [1, 1, 1], n: 150, k: 15 },
      ],
      ["(intercept)", "a", "b"],
    );
    const beta = [-4.44557757, 0.89379516, 1.40092928];
    const se = [0.35194954, 0.33252308, 0.34573195];
    fit.coefficients.forEach((c, i) => {
      expect(c.beta).toBeCloseTo(beta[i], 5);
      expect(c.se).toBeCloseTo(se[i], 5);
    });
    expect(fit.logLik).toBeCloseTo(-159.83569981451905, 5);
    expect(fit.logLik).toBeGreaterThan(fit.nullLogLik);
  });

  test("a level with no events is refused instead of giving a nonsense answer", () => {
    expect(() =>
      fitLogistic(
        [
          { x: [1, 0], n: 100, k: 5 },
          { x: [1, 1], n: 100, k: 0 },
        ],
        ["(intercept)", "z"],
      ),
    ).toThrow();
  });
});
