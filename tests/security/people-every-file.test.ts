// CI gate: EVERY file under public-data/ (California, Oklahoma, research, download, sample) is scanned. Any email, phone
// number, person-looking org or owner name, or trustee/estate wording fails the build. Every row is checked (no
// sampling). Failures print counts only, never the name.
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { problems, scanFolder, walk } from "./people-scan";

const PUBLIC = path.join(process.cwd(), "public-data");
const LIVE = path.join(PUBLIC, "live");
const SAMPLE = path.join(PUBLIC, "sample");
const CLEAN = { emails: 0, phones: 0, persons: 0, representatives: 0, unknownType: 0, unreadable: 0 };

function inventedNames(): Set<string> {
  const list = JSON.parse(readFileSync(path.join(SAMPLE, "invented-names.json"), "utf8")) as Record<string, unknown>;
  return new Set(Object.values(list).filter(Array.isArray).flat().map(String));
}

describe("people check over every published file", () => {
  it("covers California, Oklahoma, research and download files", () => {
    const files = walk(LIVE).map((f) => path.relative(LIVE, f));
    expect(files.filter((f) => /^orgs\//.test(f)).length).toBeGreaterThan(400);
    expect(files.filter((f) => /^ok\/orgs\//.test(f)).length).toBeGreaterThan(100);
    expect(files.filter((f) => /^research\//.test(f)).length).toBeGreaterThanOrEqual(2);
    expect(files.filter((f) => /^download\/.*\.csv$/.test(f)).length).toBeGreaterThanOrEqual(3);
  });

  it("live: 0 emails, phones, person-looking names, trustee wording, unknown or unreadable files", () => {
    const c = scanFolder(LIVE);
    expect(c.files).toBeGreaterThan(700);
    expect(problems(c)).toEqual(CLEAN);
  });

  it("sample: same check; made-up names on invented-names.json are allowed", () => {
    const c = scanFolder(SAMPLE, inventedNames());
    expect(c.files).toBeGreaterThan(10);
    expect(problems(c)).toEqual(CLEAN);
  });
});

describe("the scan really fails on bad data (invented examples)", () => {
  function folderWith(files: Record<string, string>): string {
    const dir = mkdtempSync(path.join(tmpdir(), "owed-people-"));
    for (const [name, body] of Object.entries(files)) {
      mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
      writeFileSync(path.join(dir, name), body);
    }
    return dir;
  }

  it("passes a clean folder and ignores 10-digit ids, EINs and file hashes", () => {
    const dir = folderWith({
      "orgs/1.json": JSON.stringify({ org: { ein: "123456789", name: "Moon Moth PTA" }, properties: [{ id: "1234567890", ownerName: "Moon Moth PTA" }] }),
      "places/index.json": JSON.stringify({ places: [{ name: "San Nowhere" }] }),
      "download/SHA256SUMS.txt": `${"a1234567890b".padEnd(64, "0")}  groups.csv\n`,
      "download/groups.csv": "state_property_id,ein,owner_name_in_state_file\n1234567890,123456789,Moon Moth PTA\n",
    });
    expect(problems(scanFolder(dir))).toEqual(CLEAN);
  });

  it("flags a person-looking owner deep in an org file", () => {
    const dir = folderWith({ "orgs/1.json": JSON.stringify({ org: { ein: "1", name: "Moon Moth PTA" }, properties: [{ ownerName: "Moon Moth PTA" }, { ownerName: "Pat Example" }] }) });
    expect(scanFolder(dir).persons).toBe(1);
  });

  it("flags a person in a column-style file (search.json shape)", () => {
    const dir = folderWith({ "search.json": JSON.stringify({ fields: ["ein", "name"], rows: [["1", "Moon Moth PTA"], ["2", "Example, Pat Q"]] }) });
    expect(scanFolder(dir).persons).toBe(1);
  });

  it("flags person names and trustee wording in download CSVs", () => {
    const dir = folderWith({ "d/x.csv": 'owner_name_in_state_file,irs_alt_name\n"Example, Pat",\nEstate of Pat Example,Moon Moth PTA\n' });
    expect(scanFolder(dir)).toMatchObject({ persons: 1, representatives: 1 });
  });

  it("flags emails and phones in markdown, CFF and text files", () => {
    const dir = folderWith({ "a.md": "write to moth@example.test\n", "b.cff": "phone: (555) 010-1234\n", "c.txt": "ok\n" });
    expect(scanFolder(dir)).toMatchObject({ emails: 1, phones: 1 });
  });

  it("fails on an unknown file type or unreadable JSON instead of skipping it", () => {
    const dir = folderWith({ "x.xlsx": "binary", "y.json": "{not json" });
    expect(scanFolder(dir)).toMatchObject({ unknownType: 1, unreadable: 1 });
  });

  it("does not allow a person name in live data just because a sample list exists", () => {
    const dir = folderWith({ "orgs/1.json": JSON.stringify({ org: { name: "Pat Example" } }) });
    expect(scanFolder(dir).persons).toBe(1);
    expect(scanFolder(dir, new Set(["Pat Example"])).persons).toBe(0);
  });
});
