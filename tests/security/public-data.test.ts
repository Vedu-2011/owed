// Every file the site publishes is scanned for people's data. Counts only: a failure never prints a name.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain .mjs without types
import { problemWithName } from "@/pipeline/audit/people.mjs";

const ROOT = path.join(process.cwd(), "public-data", "live");
const EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
const PHONE = /(^|[^0-9])(?:\+?1[ ./-]*)?(?:\([ ]*[0-9]{3}[ ]*\)|[0-9]{3})[ ./-]*[0-9]{3}[ ./-]*[0-9]{4}([^0-9]|$)/;
const ID_COLUMNS = new Set(["state_property_id", "ein", "org_zip", "id", "propertyId"]);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => { const p = path.join(dir, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
}
const files = walk(ROOT);

function jsonStrings(v: unknown, key = "", out: string[] = []): string[] {
  if (typeof v === "string") { if (!ID_COLUMNS.has(key)) out.push(v); }
  else if (Array.isArray(v)) v.forEach((x) => jsonStrings(x, key, out));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) jsonStrings(x, k, out);
  return out;
}

function csvRows(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cur = ""; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
    else if (c !== "\r") cur += c;
  }
  return rows;
}

describe("published files hold no emails, phone numbers or person-looking owner names", () => {
  it("scans the live folder (it is not empty)", () => { expect(files.length).toBeGreaterThan(100); });

  it("JSON files: 0 emails, 0 phone numbers", () => {
    let emails = 0, phones = 0;
    for (const f of files.filter((x) => x.endsWith(".json"))) {
      for (const s of jsonStrings(JSON.parse(readFileSync(f, "utf8")))) { if (EMAIL.test(s)) emails++; if (PHONE.test(s)) phones++; }
    }
    expect({ emails, phones }).toEqual({ emails: 0, phones: 0 });
  });

  it("download CSVs: 0 emails, 0 phone numbers, 0 person-looking owner or group names, 0 formula-looking cells", () => {
    const bad = { emails: 0, phones: 0, persons: 0, formulas: 0 };
    for (const f of files.filter((x) => x.endsWith(".csv"))) {
      const [head, ...rows] = csvRows(readFileSync(f, "utf8"));
      const nameCols = ["owner_name_in_state_file", "irs_org_name"].map((c) => head.indexOf(c)).filter((i) => i >= 0);
      for (const r of rows) {
        if (r.length < 2) continue;
        r.forEach((cell, i) => {
          if (ID_COLUMNS.has(head[i])) return;
          if (EMAIL.test(cell)) bad.emails++;
          if (PHONE.test(cell)) bad.phones++;
          if (/^[=+\-@\t\r]/.test(cell) && !/^-?\d+(\.\d+)?$/.test(cell)) bad.formulas++;
        });
        for (const i of nameCols) if (problemWithName(r[i]) === "person") bad.persons++;
      }
    }
    expect(bad).toEqual({ emails: 0, phones: 0, persons: 0, formulas: 0 });
  });
});
