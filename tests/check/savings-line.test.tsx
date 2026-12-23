import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SavingsLine } from "@/components/check/SavingsLine";
import { checkHref, readCheckForm } from "@/lib/check/params";

describe("SavingsLine", () => {
  it("says the 10% a finder could take and links to /check with the amount", () => {
    const html = renderToStaticMarkup(<SavingsLine confirmedDollars={3674775.5} />);
    expect(html).toContain("A finder could charge up to $367,477.55 (10%). Claiming yourself is free.");
    expect(html).toContain('href="/check?amount=3674775.50"');
  });
  it("Spanish links to /es/check", () => {
    const html = renderToStaticMarkup(<SavingsLine confirmedDollars={1234.56} lang="es" />);
    expect(html).toContain("Un gestor que lo reclame por usted podría cobrar hasta $123.45 (10%)");
    expect(html).toContain('href="/es/check?amount=1234.56"');
    expect(html).toContain('lang="es"');
  });
  it.each([0, -5, Number.NaN, 0.05])("shows nothing for %s", (d) => {
    expect(renderToStaticMarkup(<SavingsLine confirmedDollars={d} />)).toBe("");
  });
});

describe("params", () => {
  it("checkHref skips bad amounts", () => {
    expect(checkHref("/check", 0)).toBe("/check");
    expect(checkHref("/check", Number.NaN)).toBe("/check");
    expect(checkHref("/check", 10)).toBe("/check?amount=10.00");
  });
  it("reads the form: go, unit, flags, cut to 30 chars, first of repeated", () => {
    const f = readCheckForm({ go: "1", amount: ["50", "60"], fee: "x".repeat(99), unit: "usd", bank: "1", rush: "yes" });
    expect(f.submitted).toBe(true);
    expect(f.amount).toBe("50");
    expect(f.fee.length).toBe(30);
    expect(f.unit).toBe("usd");
    expect(f.flags.bank).toBe(true);
    expect(f.flags.rush).toBe(false);
  });
  it("a link with a fee or a ticked box runs the check without go=1", () => {
    expect(readCheckForm({ amount: "2000", fee: "15" }).submitted).toBe(true);
    expect(readCheckForm({ rush: "1" }).submitted).toBe(true);
    expect(readCheckForm({ org: "954651698" }).submitted).toBe(false);
  });
  it("a bare ?amount= link only prefills", () => {
    const f = readCheckForm({ amount: "99" });
    expect(f.submitted).toBe(false);
    expect(f.unit).toBe("pct");
  });
});
