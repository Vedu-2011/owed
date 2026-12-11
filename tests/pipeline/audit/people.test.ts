import { mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { auditResults, problemWithName, sampleRows } from "../../../pipeline/audit/people.mjs";

// Every name below is invented.
const org = (name: string, ein = "FIC-1") => ({ ein, name, altName: null, street: "1 Made Up Way", city: "Nowhere", zip: "00001" });
const row = (ownerName: string, extra: Record<string, string | null> = {}) => ({ id: "P", ownerName, ownerStreet: null, ownerCity: "Nowhere", ownerZip: "00001", holder: "Pretend Bank", ...extra });

describe("problemWithName", () => {
  it("passes group names", () => {
    for (const n of ["Moon Moth PTA", "The Moon Moth Parent Teacher Association", "Copper Comet Foundation Incorporated", "Juniper Hollow Rotary Club"]) {
      expect(problemWithName(n)).toBeNull();
    }
  });
  it("flags person-looking names", () => {
    expect(problemWithName("Pat Example")).toBe("person");
    expect(problemWithName("Example, Pat Q")).toBe("person");
    expect(problemWithName("Pat Q Example JR")).toBe("person");
  });
  it("flags surnames that are also group words, longer names and trusts", () => {
    for (const n of ["Robert Church", "Mary Ann Smith", "John Robert Smith", "John & Mary Smith", "Maria De La Cruz", "Smith Family Trust"]) {
      expect(problemWithName(n), n).not.toBeNull();
    }
    expect(problemWithName("Larkspur Vale Food Pantry")).toBeNull();
  });
  it("flags trustees, estates, emails and phones", () => {
    expect(problemWithName("Moon Moth PTA FBO Pat Example")).toBe("representative");
    expect(problemWithName("Estate of Pat Example")).toBe("representative");
    expect(problemWithName("moth@example.test")).toBe("email");
    expect(problemWithName("Call 555-010-1234")).toBe("phone");
  });
});

describe("auditResults", () => {
  it("does not read 10-digit id and propertyId fields as phone numbers", () => {
    const r = auditResults([{ org: org("Moon Moth PTA"), properties: [row("Moon Moth PTA", { id: "1234567890", propertyId: "123-456-7890" })] }]);
    expect(r.failures.phone).toBe(0);
    expect(r.ok).toBe(true);
  });
  it("still flags a phone number in any other field", () => {
    const r = auditResults([{ org: org("Moon Moth PTA"), properties: [row("Moon Moth PTA", { note: "1234567890" })] }]);
    expect(r.failures.phone).toBe(1);
  });
  it("passes clean made-up data", () => {
    const r = auditResults([{ org: org("Moon Moth PTA"), properties: [row("Moon Moth PTA")] }]);
    expect(r).toMatchObject({ ok: true, orgs: 1, rows: 1, sampled: 1 });
  });
  it("fails on a person-looking owner row, an email in a holder and a missing EIN", () => {
    const r = auditResults([{ org: org("Moon Moth PTA", ""), properties: [row("Pat Example"), row("Moon Moth PTA", { holder: "a@b.test" })] }]);
    expect(r.ok).toBe(false);
    expect(r.failures).toMatchObject({ person: 1, email: 1, missingEin: 1 });
  });
  it("checks every org name even when rows are many", () => {
    const rows = Array.from({ length: 500 }, () => row("Moon Moth PTA"));
    const r = auditResults([{ org: org("Pat Example"), properties: rows }]);
    expect(r.sampled).toBe(200);
    expect(r.failures.person).toBe(1);
  });
  it("sample is repeatable and capped", () => {
    const rows = Array.from({ length: 300 }, (_, i) => i);
    expect(sampleRows(rows, 200, 7)).toEqual(sampleRows(rows, 200, 7));
    expect(sampleRows(rows, 200, 7)).toHaveLength(200);
  });
});

describe("every field and bad input", () => {
  it("finds an email or phone in any field, including ones not named in the schema", () => {
    const r = auditResults([{ org: org("Moon Moth PTA"), properties: [row("Moon Moth PTA", { ownerAddress2: "x@y.test", ownerZip: "555-010-1234" })] }]);
    expect(r.failures).toMatchObject({ email: 1, phone: 1 });
  });
  it("counts null entries as bad files instead of crashing", () => {
    const r = auditResults([null, { org: org("Moon Moth PTA"), properties: [] }]);
    expect(r.failures.badFile).toBe(1);
    expect(r.ok).toBe(false);
  });
});

describe("command line", () => {
  const run = (dir: string) => spawnSync("node", [path.resolve("pipeline/audit/people.mjs"), dir], { encoding: "utf8" });
  it("exits 1 on a failure and prints counts, never the name", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "owed-people-"));
    writeFileSync(path.join(dir, "a.json"), JSON.stringify({ org: org("Moon Moth PTA"), properties: [row("Pat Example")] }));
    const r = run(dir);
    expect(r.status).toBe(1);
    expect(r.stdout).toContain("FAIL");
    expect(r.stdout + r.stderr).not.toContain("Pat Example");
  });
  it("bad JSON fails with counts only (no file text)", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "owed-people-"));
    writeFileSync(path.join(dir, "a.json"), '{"org": {"name": "Pat Example" oops');
    const r = run(dir);
    expect(r.status).toBe(1);
    expect(r.stdout + r.stderr).not.toContain("Pat Example");
  });
  it("still runs when started through a symlink", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "owed-people-"));
    writeFileSync(path.join(dir, "a.json"), JSON.stringify({ org: org("Moon Moth PTA"), properties: [row("Pat Example")] }));
    const link = path.join(dir, "link.mjs");
    symlinkSync(path.resolve("pipeline/audit/people.mjs"), link);
    expect(spawnSync("node", [link, dir], { encoding: "utf8" }).status).toBe(1);
  });
  it("exits 0 on clean data and 2 when there is nothing to check", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "owed-people-"));
    writeFileSync(path.join(dir, "a.json"), JSON.stringify({ org: org("Moon Moth PTA"), properties: [row("Moon Moth PTA")] }));
    expect(run(dir).status).toBe(0);
    expect(run(path.join(dir, "missing")).status).toBe(2);
  });
});
