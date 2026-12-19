// Every file the site publishes is scanned for people's data. Counts only: a failure never prints a name.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { problemWithName } from "../../pipeline/audit/people.mjs";
import { csvRows, EMAIL, ID_KEYS as ID_COLUMNS, PHONE, walk } from "./people-scan";

const ROOT = path.join(process.cwd(), "public-data", "live");
const files = walk(ROOT);

function jsonStrings(v: unknown, key = "", out: string[] = []): string[] {
  if (typeof v === "string") { if (!ID_COLUMNS.has(key)) out.push(v); }
  else if (Array.isArray(v)) v.forEach((x) => jsonStrings(x, key, out));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) jsonStrings(x, k, out);
  return out;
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
