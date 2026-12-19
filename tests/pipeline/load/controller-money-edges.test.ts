// Money edge cases of the Controller loader (made-up owners only; needs the DuckDB CLI).
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { controllerColumns, loadController } from "../../../pipeline/load/controller";
import { adaptOklahoma, oklahomaColumns, parseOklahomaLine, toControllerRow } from "../../../pipeline/load/oklahoma";

type Fixture = Partial<Record<(typeof controllerColumns)[number], string>>;
const duckdb = process.env.DUCKDB_BIN ?? "duckdb";
const haveDuckDB = spawnSync(duckdb, ["--version"], { stdio: "ignore" }).status === 0;
const header = controllerColumns.map((c) => `"${c}"`).join(",");
const dirs: string[] = [];
afterEach(() => { for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true }); });

function load(rows: Fixture[]) {
  const root = mkdtempSync(join(tmpdir(), "owed-money-edges-"));
  dirs.push(root);
  const csv = join(root, "part.csv");
  const parquet = join(root, "out.parquet");
  const records = rows.map((r) => controllerColumns.map((c) => `"${(r[c] ?? "").replaceAll('"', '""')}"`).join(","));
  writeFileSync(csv, [header, ...records, ""].join("\n"));
  const summary = loadController([csv], parquet);
  const sql = `SELECT id, "claimState", amount::VARCHAR AS amount FROM read_parquet('${parquet}') ORDER BY id`;
  const out = JSON.parse(execFileSync(duckdb, ["-no-agent", "-json", "-c", sql], { encoding: "utf8" })) as
    { id: string; claimState: string; amount: string | null }[];
  return { summary, out: Object.fromEntries(out.map((r) => [r.id, r])) };
}
const pta = (id: string, over: Fixture = {}): Fixture => ({ PROPERTY_ID: id, OWNER_NAME: "Moon Moth PTA", CASH_REPORTED: "10.00", ...over });

describe.runIf(haveDuckDB || process.env.REQUIRE_CONTROLLER_DUCKDB === "1")("Controller cash and claims edges", () => {
  it("reads cash only when it is plain dollars and cents; anything else is unreadable and never guessed", () => {
    const bad = ["1,000.00", "$5.00", "5.005", "-3.00", "1e3", ".50", "5."];
    const { summary, out } = load([
      pta("1", { CASH_REPORTED: "0.07" }),
      pta("2", { CASH_REPORTED: " 12.5 " }),
      ...bad.map((cash, i) => pta(String(10 + i), { CASH_REPORTED: cash })),
    ]);
    expect(out["1"].amount).toBe("0.07");
    expect(out["2"].amount).toBe("12.50");
    for (let i = 0; i < bad.length; i++) expect(out[String(10 + i)].amount, bad[i]).toBeNull();
    expect(summary.unreadableCashRows).toBe(bad.length);
    expect(summary.reportedCashByRow).toBe("12.57");
  });

  it("adds large totals to the cent without float drift", () => {
    const rows = Array.from({ length: 300 }, (_, i) => pta(String(100 + i), { CASH_REPORTED: "0.10" }));
    expect(load(rows).summary.organizationReportedCashByProperty).toBe("30.00");
  });

  it("claim state: any paid claim wins over pending; 0/0 is none; missing counts are unknown", () => {
    const { out } = load([
      pta("1", { NUMBER_OF_PAID_CLAIMS: "1", NUMBER_OF_PENDING_CLAIMS: "3" }),
      pta("2", { NUMBER_OF_PAID_CLAIMS: "0", NUMBER_OF_PENDING_CLAIMS: "3" }),
      pta("3", { NUMBER_OF_PAID_CLAIMS: "0", NUMBER_OF_PENDING_CLAIMS: "0" }),
      pta("4", { NUMBER_OF_PAID_CLAIMS: "", NUMBER_OF_PENDING_CLAIMS: "" }),
      pta("5", { NUMBER_OF_PAID_CLAIMS: "0", NUMBER_OF_PENDING_CLAIMS: "" }),
      pta("6", { NUMBER_OF_PAID_CLAIMS: "x", NUMBER_OF_PENDING_CLAIMS: "2" }),
    ]);
    expect(Object.values(out).map((r) => r.claimState)).toEqual(["paid", "pending", "none", "unknown", "unknown", "pending"]);
  });

  it("safe-deposit and share properties have no dollar amount even when cash reads 0", () => {
    const { out } = load([
      pta("1", { CASH_REPORTED: "0", PROPERTY_TYPE: "SD01: SAFE DEPOSIT BOX CONTENTS" }),
      pta("2", { CASH_REPORTED: "0", SHARES_REPORTED: "12.5" }),
      pta("3", { CASH_REPORTED: "0" }),
      pta("4", { CASH_REPORTED: "5.00", PROPERTY_TYPE: "SC01: SHARES" }),
    ]);
    expect(out["1"].amount).toBeNull();
    expect(out["2"].amount).toBeNull();
    expect(out["3"].amount).toBe("0.00");
    expect(out["4"].amount).toBe("5.00");
  });

  it("the same property in two rows with the same cash is counted once; a row with no readable cash disputes it", () => {
    const same = load([pta("7"), pta("7", { OWNER_NAME: "Moon Moth Boosters" })]);
    expect(same.summary).toMatchObject({ uniqueProperties: 1, organizationReportedCashByRow: "20.00", organizationReportedCashByProperty: "10.00" });
    const half = load([pta("8"), pta("8", { OWNER_NAME: "Moon Moth Boosters", CASH_REPORTED: "" })]);
    expect(half.summary.disputedCashProperties).toBe(1);
    expect(half.summary.organizationReportedCashByProperty).toBe("0.00");
    expect(half.out["8"].amount).toBeNull();
  });

  it("a row without a property id is excluded and counted, never published", () => {
    const { summary, out } = load([pta("1"), pta("", { CASH_REPORTED: "99.00" }), pta("abc", { CASH_REPORTED: "99.00" })]);
    expect(summary).toMatchObject({ missingIds: 2, organizationRows: 1 });
    expect(Object.keys(out)).toEqual(["1"]);
  });

  it("refuses an empty list of files", () => {
    expect(() => loadController([], "/tmp/never.parquet")).toThrow("at least one");
  });
});

describe("Oklahoma adapter money and state edges", () => {
  const fields = (over: Partial<Record<(typeof oklahomaColumns)[number], string>>) => {
    const base = Object.fromEntries(oklahomaColumns.map((c) => [c, ""])) as Record<(typeof oklahomaColumns)[number], string>;
    return { ...base, PropertyID: "1", OwnerName: "Test Fund", ...over };
  };
  const toLine = (row: Record<string, string>) => oklahomaColumns.map((c) => `"${row[c]}"`).join(",");

  it("passes RemainingCash through unchanged as both cash and balance (no rounding)", () => {
    const row = toControllerRow(fields({ RemainingCash: "0.07" })) ;
    expect(row[controllerColumns.indexOf("CASH_REPORTED")]).toBe("0.07");
    expect(row[controllerColumns.indexOf("CURRENT_CASH_BALANCE")]).toBe("0.07");
  });

  it("owner states: blank stays blank, any US state or territory is US, anything else is not", () => {
    const country = (OwnerState: string) => toControllerRow(fields({ OwnerState }))[controllerColumns.indexOf("OWNER_COUNTRY_CODE")];
    expect(country("")).toBe("");
    expect(country("ok")).toBe("US");
    expect(country("PR")).toBe("US");
    expect(country("DC")).toBe("US");
    expect(country("ON")).toBe("XX");
    expect(country("ZZ")).toBe("XX");
  });

  it("claim counts are always empty (the State's file has none), so every property reads as unknown", () => {
    const row = toControllerRow(fields({}));
    expect(row[controllerColumns.indexOf("NUMBER_OF_PAID_CLAIMS")]).toBe("");
    expect(row[controllerColumns.indexOf("NUMBER_OF_PENDING_CLAIMS")]).toBe("");
  });

  it("tidies whitespace and quote marks, and handles CRLF endings", () => {
    const parsed = parseOklahomaLine(toLine(fields({ OwnerName: '  Test   "Big"  Fund ' })) + "\r", oklahomaColumns.length);
    expect(parsed?.OwnerName).toBe("Test Big Fund");
  });

  it("rejects an empty line, a lone quote and a line with a quote missing at the end", () => {
    for (const bad of ["", '"', '"a","b']) expect(parseOklahomaLine(bad, oklahomaColumns.length)).toBeNull();
  });

  it("an Insurance line is dropped in a Regular file, and a 26th column other than AccountNumber is refused", async () => {
    const root = mkdtempSync(join(tmpdir(), "owed-ok-edges-"));
    dirs.push(root);
    const head = oklahomaColumns.join(",");
    const regular = join(root, "RegularFinderFile_20261001.csv");
    writeFileSync(regular, `${head}\n${toLine(fields({ PropertyID: "5", RemainingCash: "3.20" }))}\n${toLine(fields({ PropertyID: "6" }))},"ACC-1"\n`);
    const counts = await adaptOklahoma([regular], join(root, "adapted.csv"), join(root, "rejects.txt"));
    expect(counts).toMatchObject({ written: 1, rejected: 1 });

    const odd = join(root, "InsuranceFinderFile_20261001.csv");
    writeFileSync(odd, `${head},Surprise\n`);
    await expect(adaptOklahoma([odd], join(root, "o2.csv"), join(root, "r2.txt"))).rejects.toThrow("Unexpected Oklahoma CSV header");
  });
});
