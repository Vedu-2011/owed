// README.md is filled from the data files. If a data file changes and README.md is not re-made, this fails.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildReadme } from "../../docs/readme/fill-readme";

const ROOT = process.cwd();
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");
const json = (p: string) => JSON.parse(read(p));
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

describe("README.md", () => {
  const readme = read("README.md");

  it("is exactly what the fill script makes from the template and the data (re-run: node docs/readme/fill-readme.ts)", () => {
    expect(readme).toBe(buildReadme());
  });

  it("has no placeholder left, and runs the browser tests on the real data (site and test command)", () => {
    expect(readme).not.toMatch(/\{\{|\}\}|<LIVE URL>/);
    // On sample data some browser tests fail, so both commands need OWED_DATA=live.
    expect(readme).toMatch(/^OWED_DATA=live npm run dev$/m);
    expect(readme).toMatch(/^OWED_DATA=live npx playwright test$/m);
    expect(readme.indexOf("\nOWED_DATA=live npm run dev\n")).toBeLessThan(readme.indexOf("\nOWED_DATA=live npx playwright test\n"));
    expect(readme).not.toMatch(/^(?!.*OWED_DATA=live).*npx playwright test/m);
  });

  it("headline equals the live index to the cent, with the State file date", () => {
    const idx = json("public-data/live/index.json");
    const ins = json("public-data/live/insights.json");
    const usd = `$${Number(idx.totals.confirmed.dollars).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    expect(readme).toContain(`**${usd}**`);
    expect(readme).toContain(`**${idx.totals.confirmed.orgsWithCash}**`);
    const [y, m, d] = String(ins.fileDate).split("-").map(Number);
    expect(readme).toContain(`the State's ${MONTHS[m - 1]} ${d}, ${y} file`);
  });

  it("State rows, IRS groups and pairs equal pipeline.json", () => {
    const pipe = json("public-data/live/pipeline.json");
    for (const n of [pipe.stateRows, pipe.irsGroups, pipe.pairsScored]) {
      expect(readme).toContain(Number(n).toLocaleString("en-US"));
    }
  });

  it("carries the not-the-State and not-advice lines, the AI disclosure and 'not a person'", () => {
    expect(readme).toContain("Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.");
    expect(readme).toContain("For learning and checking only. Not financial or legal advice.");
    expect(readme).toMatch(/## AI disclosure/);
    expect(readme).toContain("not a person");
  });

  it("every local link points to a file that exists", () => {
    const links = [...readme.matchAll(/\]\(([^)#]+)\)/g)].map((m) => m[1]).filter((l) => !/^https?:/.test(l));
    expect(links.length).toBeGreaterThan(5);
    for (const l of links) expect(() => read(l), l).not.toThrow();
  });
});
