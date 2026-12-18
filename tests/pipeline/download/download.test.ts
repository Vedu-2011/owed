// Download pack tests. Made-up rows only for the unit tests; the live-file tests read the committed public-data/live/download files
// and print counts only (never a name).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GROUP_COLUMNS, PROPERTY_COLUMNS, WITHHELD_HOLDER, buildRows, centsToText, csvField, peopleCheckCsv, sha256, toCsv, type OrgFile } from "@/scripts/download/build";
import { sumsText } from "@/scripts/download/seal";
import { parseCsv } from "@/pipeline/insights/run";

const LABELS = new Map([["MS08", "Accounts Payable"]]);
const org = (ein: string, name: string): OrgFile["org"] => ({ ein, name, altName: null, city: "Madeup City", zip: "00001", county: "Fake County", kind: "other" });
const prop = (id: string, amount: number | null, claimState = "none", holder = "ACME BANK NA") =>
  ({ id, ownerName: "TIN THISTLE YOUTH CENTER", amount, type: "MS08: Accounts Payable", holder, claimState });
const match = (propertyId: string, tier: string) => ({ propertyId, tier, nameScore: 100, addressScore: 100, why: ["Same ZIP", "Same city"] });

describe("download builder (made-up rows)", () => {
  const file: OrgFile = {
    org: org("123456789", "TIN THISTLE YOUTH CENTER"),
    properties: [prop("1000000001", 10.1), prop("1000000002", 0.2), prop("1000000003", null), prop("1000000004", 99, "paid"), prop("1000000005", 5, "none", "JANE SMITH"), prop("1000000006", 7)],
    matches: [match("1000000001", "confirmed"), match("1000000002", "confirmed"), match("1000000003", "confirmed"), match("1000000004", "confirmed"),
      match("1000000005", "likely"), match("1000000006", "cant_tell")],
  };

  it("adds whole cents without float drift and leaves out paid rows and can't-tell rows", () => {
    const r = buildRows([file], LABELS);
    expect(r.confirmed.map((x) => x.cents)).toEqual([1010, 20, 0]);
    expect(r.confirmed.reduce((s, x) => s + x.cents, 0)).toBe(1030);
    expect(r.skippedPaid).toEqual({ confirmed: 1, likely: 0 });
    expect(r.likely).toHaveLength(1);
    expect(r.groups).toEqual([["123456789", "TIN THISTLE YOUTH CENTER", null, "Madeup City", "00001", "Fake County", "other", 3, "10.30", 1, "5.00"]]);
  });

  it("writes an empty cash cell (not 0) for a property with no amount, and the official label", () => {
    const r = buildRows([file], LABELS);
    const cells = Object.fromEntries(PROPERTY_COLUMNS.map((c, i) => [c, r.confirmed[2].cells[i]]));
    expect(cells.cash_usd).toBeNull();
    expect(cells.property_type_code).toBe("MS08");
    expect(cells.property_type_label).toBe("Accounts Payable");
  });

  it("withholds a holder name that looks like a private person but keeps its cash", () => {
    const r = buildRows([file], LABELS);
    expect(r.likely[0].cells[PROPERTY_COLUMNS.indexOf("holder_name")]).toBe(WITHHELD_HOLDER);
    expect(r.likely[0].cents).toBe(500);
    expect(r.holdersWithheld).toBe(1);
  });

  it("quotes commas and quotes, and the file reads back to the same cells", () => {
    expect(csvField('A "B", C')).toBe('"A ""B"", C"');
    const text = toCsv(["a", "b"], [['x, "y"', null], ["2", "3"]]);
    expect(parseCsv(text)).toEqual([["a", "b"], ['x, "y"', ""], ["2", "3"]]);
  });

  it("centsToText keeps two digits", () => {
    expect(centsToText(5)).toBe("0.05");
    expect(centsToText(100000)).toBe("1000.00");
  });
});

describe("people check on CSV text", () => {
  const header = "ein,irs_org_name,state_property_id\n";
  it("passes an organization and ignores the 10-digit property id", () => {
    expect(peopleCheckCsv([`${header}123456789,TIN THISTLE YOUTH CENTER INC,4155550123\n`]).ok).toBe(true);
  });
  it("fails a private-person name, an email, a phone number, a trustee wording and a short row", () => {
    const r = peopleCheckCsv([`${header}123456789,JANE Q SMITH,1\n`, `${header}123456789,a@b.org INC,1\n`, `${header}123456789,CALL 415-555-0123 INC,1\n`,
      `${header}123456789,SMITH FAMILY TRUST,1\n`, `${header}123456789\n`]);
    expect(r.failures).toEqual({ email: 1, phone: 1, representative: 1, person: 1, missingEin: 0, badRow: 1 });
    expect(r.ok).toBe(false);
  });
  it("fails a bad EIN", () => {
    expect(peopleCheckCsv([`${header}12345,TIN THISTLE INC,1\n`]).failures.missingEin).toBe(1);
  });
});

describe("seal", () => {
  it("lists every file except itself, sorted, with a real SHA-256", () => {
    const text = sumsText([{ name: "b.csv", data: Buffer.from("b") }, { name: "SHA256SUMS.txt", data: Buffer.from("x") }, { name: "a.csv", data: Buffer.from("a") }]);
    expect(text).toBe(`${sha256("a")}  a.csv\n${sha256("b")}  b.csv\n`);
    expect(sha256("a")).toBe("ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb");
  });
});

const LIVE = path.join(process.cwd(), "public-data", "live");
const DL = path.join(LIVE, "download");
const hasDl = fs.existsSync(path.join(DL, "confirmed.csv"));

describe.skipIf(!hasDl)("public-data/live/download (committed files)", () => {
  const index = JSON.parse(fs.readFileSync(path.join(LIVE, "index.json"), "utf8"));
  const read = (name: string) => fs.readFileSync(path.join(DL, name), "utf8");
  const table = (name: string) => { const [h, ...rows] = parseCsv(read(name)); return rows.map((r) => Object.fromEntries(h.map((c, i) => [c, r[i]]))); };
  const cents = (t: string) => { const [d, c = "0"] = t.split("."); return Number(d) * 100 + Number(c.padEnd(2, "0")); };

  it("confirmed.csv adds to index.json to the cent, with the same row count; likely.csv too", () => {
    const confirmed = table("confirmed.csv");
    const likely = table("likely.csv");
    expect(confirmed.reduce((s, r) => s + (r.cash_usd ? cents(r.cash_usd) : 0), 0)).toBe(cents(index.totals.confirmed.cents));
    expect(confirmed).toHaveLength(index.totals.confirmed.properties);
    expect(likely.reduce((s, r) => s + (r.cash_usd ? cents(r.cash_usd) : 0), 0)).toBe(cents(index.totals.likely.cents));
    expect(likely).toHaveLength(index.totals.likely.properties);
    expect(confirmed.every((r) => r.tier === "confirmed")).toBe(true);
    expect(likely.every((r) => r.tier === "likely")).toBe(true);
  });

  it("groups.csv has one row per group and adds to the same totals", () => {
    const groups = table("groups.csv");
    expect(groups).toHaveLength(index.orgs.length);
    expect(new Set(groups.map((g) => g.ein)).size).toBe(groups.length);
    expect(groups.reduce((s, g) => s + cents(g.confirmed_cash_usd), 0)).toBe(cents(index.totals.confirmed.cents));
    expect(groups.reduce((s, g) => s + cents(g.likely_cash_usd), 0)).toBe(cents(index.totals.likely.cents));
    expect(groups.filter((g) => cents(g.confirmed_cash_usd) > 0)).toHaveLength(index.totals.confirmed.orgsWithCash);
    expect(parseCsv(read("groups.csv"))[0]).toEqual([...GROUP_COLUMNS]);
  });

  it("every property id appears once across confirmed + likely", () => {
    const ids = [...table("confirmed.csv"), ...table("likely.csv")].map((r) => r.state_property_id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("passes the people check on every row: 0 failures", () => {
    const r = peopleCheckCsv(["confirmed.csv", "groups.csv", "likely.csv"].map(read));
    expect(r.failures).toEqual({ email: 0, phone: 0, representative: 0, person: 0, missingEin: 0, badRow: 0 });
    expect(r.rows).toBe(index.totals.confirmed.properties + index.totals.likely.properties + index.orgs.length);
  });

  it("SHA256SUMS.txt matches every file in the folder", () => {
    const names = fs.readdirSync(DL).filter((n) => n !== "SHA256SUMS.txt");
    const listed = read("SHA256SUMS.txt").trim().split("\n").map((l) => l.split("  "));
    expect(listed.map((l) => l[1])).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    for (const [hash, name] of listed) expect(sha256(fs.readFileSync(path.join(DL, name)))).toBe(hash);
  });

  it("the VALIDATION.md copy equals docs/VALIDATION.md, and both quote the published headline and the recall range", () => {
    const docs = fs.readFileSync(path.join(process.cwd(), "docs", "VALIDATION.md"), "utf8");
    expect(read("VALIDATION.md")).toBe(docs);
    const dollars = Number(index.totals.confirmed.cents).toLocaleString("en-US", { minimumFractionDigits: 2 });
    expect(docs).toContain(`$${dollars}`);
    expect(docs).toContain("two blind AI reviewers");
    expect(docs).toMatch(/not a person/i);
    expect(docs).toMatch(/3\.5% to 23\.5%/);
  });

  it("the doc files hold no email or phone number, and CITATION.cff names only the author", () => {
    for (const n of ["CODEBOOK.md", "VALIDATION.md", "REPRODUCE.md", "CITATION.cff"]) {
      const t = read(n);
      expect(t, n).not.toMatch(/[^\s@]+@[^\s@]+\.[a-z]{2,}/i);
      expect(t, n).not.toMatch(/\(?\b[0-9]{3}\)?[ .-][0-9]{3}[ .-][0-9]{4}\b/);
    }
    const cff = read("CITATION.cff");
    expect(cff).toContain("family-names: Mellamputi");
    expect(cff).toContain("given-names: Vedhanth");
    expect(cff.match(/family-names:/g)).toHaveLength(1);
  });

  it("ships the codebook, validation, reproduce and citation files", () => {
    for (const n of ["CODEBOOK.md", "VALIDATION.md", "REPRODUCE.md", "CITATION.cff"]) expect(fs.existsSync(path.join(DL, n)), n).toBe(true);
  });
});
