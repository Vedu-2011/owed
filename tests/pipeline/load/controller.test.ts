import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { PropertySchema } from "../../../lib/schema";
import { assertControllerHeader, controllerColumns, loadController } from "../../../pipeline/load/controller";

type Fixture = Partial<Record<(typeof controllerColumns)[number], string>>;

const duckdb = process.env.DUCKDB_BIN ?? "duckdb";
const haveDuckDB = spawnSync(duckdb, ["--version"], { stdio: "ignore" }).status === 0;
const header = controllerColumns.map((column) => `"${column}"`).join(",");
const tempDirectories: string[] = [];

function testPaths() {
  const root = mkdtempSync(join(tmpdir(), "owed-controller-"));
  tempDirectories.push(root);
  return { csv: join(root, "fixture's.csv"), parquet: join(root, "controller_orgs.parquet") };
}

function writeCsv(path: string, rows: Fixture[]) {
  const records = rows.map((row) =>
    controllerColumns.map((column) => `"${(row[column] ?? "").replaceAll('"', '""')}"`).join(",")
  );
  writeFileSync(path, [header, ...records, ""].join("\n"));
}

afterEach(() => {
  for (const directory of tempDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

it("requires all source columns in the exact order", () => {
  const { csv } = testPaths();
  writeFileSync(csv, `\uFEFF${header}\r\n`);
  expect(() => assertControllerHeader(csv)).not.toThrow();
  writeFileSync(csv, `${header.replace('"PROPERTY_ID","PROPERTY_TYPE"', '"PROPERTY_TYPE","PROPERTY_ID"')}\n`);
  expect(() => assertControllerHeader(csv)).toThrow("Unexpected Controller CSV header");
});

describe.runIf(haveDuckDB || process.env.REQUIRE_CONTROLLER_DUCKDB === "1")("DuckDB Controller load", () => {
  it("drops people, cuts care-of names, handles odd fields, and counts shared money once", () => {
    const { csv, parquet } = testPaths();
    const secondCsv = join(dirname(csv), "part2.csv");
    writeCsv(csv, [
      { PROPERTY_ID: "0001", OWNER_NAME: "Tivri Mallowmere", CASH_REPORTED: "500.10" },
      {
        PROPERTY_ID: "0002", OWNER_NAME: "Moon Moth PTA, c/o Tivri\nMallowmere",
        OWNER_STREET_1: "C/O Tivri Mallowmere", OWNER_STREET_2: "42 Copper Finch Lane",
        OWNER_STREET_3: "ATTN Lead Volunteer", OWNER_CITY: "Juniper\nHollow", OWNER_ZIP: "00234-0001",
        PROPERTY_TYPE: "Uncashed check", HOLDER_NAME: "Velvet Kite Inc., Attn Lead\nVolunteer",
        CASH_REPORTED: "680.15", CURRENT_CASH_BALANCE: "620.00",
        NUMBER_OF_PENDING_CLAIMS: "1", NUMBER_OF_PAID_CLAIMS: "2",
      },
      { PROPERTY_ID: "0003", OWNER_NAME: "c/o Tivri Mallowmere, Moon Moth PTA", CASH_REPORTED: "500" },
      { PROPERTY_ID: "0004", OWNER_NAME: "Tivri Church", CASH_REPORTED: "505" },
    ]);
    writeCsv(secondCsv, [
      {
        PROPERTY_ID: "0002", OWNER_NAME: "Farnen Mallowmere", CASH_REPORTED: "680.15",
        CURRENT_CASH_BALANCE: "620.00", NUMBER_OF_PENDING_CLAIMS: "1", NUMBER_OF_PAID_CLAIMS: "2",
      },
      {
        PROPERTY_ID: "0005", OWNER_NAME: 'Glass "Finch" Fndn', OWNER_STREET_1: "Odd street value",
        OWNER_ZIP: "??", CASH_REPORTED: "unreadable", NUMBER_OF_PENDING_CLAIMS: "-1",
      },
      {
        PROPERTY_ID: "0006", OWNER_NAME: "Copper Comet Inc.", PROPERTY_TYPE: "SC16: MUTUAL FUND SHARES",
        SHARES_REPORTED: "6", CASH_REPORTED: "0", NUMBER_OF_PENDING_CLAIMS: "2", NUMBER_OF_PAID_CLAIMS: "0",
      },
      {
        PROPERTY_ID: "0007", OWNER_NAME: "Quiet Comet Foundation", OWNER_CITY: "Larkspur Vale",
        OWNER_ZIP: "00235", OWNER_COUNTRY_CODE: "US", CASH_REPORTED: "600.00",
        NUMBER_OF_PENDING_CLAIMS: "0", NUMBER_OF_PAID_CLAIMS: "0",
      },
      { PROPERTY_ID: "0008", OWNER_NAME: " ", CASH_REPORTED: "" },
    ]);

    expect(loadController([csv, secondCsv], parquet)).toMatchObject({
      rows: 9,
      organizationRows: 4,
      excludedRows: 5,
      uniqueProperties: 8,
      propertiesWithOrganization: 4,
      propertiesWithoutOrganization: 4,
      mixedProperties: 1,
      unreadableCashRows: 2,
      reportedCashByRow: "3465.40",
      organizationReportedCashByRow: "1280.15",
      excludedReportedCashByRow: "2185.25",
      reportedCashByProperty: "2785.25",
      organizationReportedCashByProperty: "1280.15",
      excludedReportedCashByProperty: "1505.10",
      currentCashByProperty: "620.00",
    });

    const sql = `SELECT * REPLACE (amount::DOUBLE AS amount)
      FROM read_parquet('${parquet.replaceAll("'", "''")}') ORDER BY id`;
    const raw = JSON.parse(execFileSync(duckdb, ["-no-agent", "-json", "-c", sql], { encoding: "utf8" }));
    const rows = PropertySchema.array().parse(raw);
    expect(rows).toEqual([
      {
        id: "0002", ownerName: "Moon Moth PTA", ownerStreet: "42 Copper Finch Lane",
        ownerCity: "Juniper Hollow", ownerZip: "00234-0001", amount: 680.15, type: "Uncashed check",
        holder: "Velvet Kite Inc.", reportedOn: null, claimState: "paid",
      },
      {
        id: "0005", ownerName: 'Glass "Finch" Fndn', ownerStreet: null, ownerCity: null, ownerZip: null,
        amount: null, type: "", holder: "", reportedOn: null, claimState: "unknown",
      },
      {
        id: "0006", ownerName: "Copper Comet Inc.", ownerStreet: null, ownerCity: null,
        ownerZip: null, amount: null, type: "SC16: MUTUAL FUND SHARES", holder: "", reportedOn: null, claimState: "pending",
      },
      {
        id: "0007", ownerName: "Quiet Comet Foundation", ownerStreet: null, ownerCity: "Larkspur Vale",
        ownerZip: "00235", amount: 600, type: "", holder: "", reportedOn: null, claimState: "none",
      },
    ]);
    expect(statSync(parquet).mode & 0o777).toBe(0o600);
  });

  it("keeps each valid money field when only the other field conflicts", () => {
    const { csv, parquet } = testPaths();
    writeCsv(csv, [
      { PROPERTY_ID: "0001", CASH_REPORTED: "600", CURRENT_CASH_BALANCE: "550" },
      { PROPERTY_ID: "0001", CASH_REPORTED: "600", CURRENT_CASH_BALANCE: "500" },
      { PROPERTY_ID: "0002", CASH_REPORTED: "701", CURRENT_CASH_BALANCE: "610" },
      { PROPERTY_ID: "0002", CASH_REPORTED: "700", CURRENT_CASH_BALANCE: "610" },
    ]);
    expect(loadController([csv], parquet)).toMatchObject({
      inconsistentCashProperties: 2,
      reportedCashByProperty: "600.00",
      currentCashByProperty: "610.00",
    });
  });

  function exportedRows(parquet: string) {
    const sql = `SELECT id, "ownerName", "ownerStreet", "ownerCity", amount::DOUBLE AS amount
      FROM read_parquet('${parquet.replaceAll("'", "''")}') ORDER BY id, "ownerName"`;
    return JSON.parse(execFileSync(duckdb, ["-no-agent", "-json", "-c", sql], { encoding: "utf8" })) as Array<{
      id: string; ownerName: string; ownerStreet: string | null; ownerCity: string | null; amount: number | null;
    }>;
  }

  it("withholds disputed cash amounts from every exported row of that property", () => {
    const { csv, parquet } = testPaths();
    writeCsv(csv, [
      { PROPERTY_ID: "0101", OWNER_NAME: "Moon Moth PTA", CASH_REPORTED: "700.00" },
      { PROPERTY_ID: "0101", OWNER_NAME: "Moon Moth PTA", CASH_REPORTED: "701.00" },
      { PROPERTY_ID: "0102", OWNER_NAME: "Quiet Comet Foundation", CASH_REPORTED: "300.00" },
      { PROPERTY_ID: "0102", OWNER_NAME: "Quiet Comet Foundation", CASH_REPORTED: "300.00" },
      { PROPERTY_ID: "0103", OWNER_NAME: "Glass Finch Fndn", CASH_REPORTED: "400.00" },
      { PROPERTY_ID: "0103", OWNER_NAME: "Glass Finch Fndn", CASH_REPORTED: "unreadable" },
    ]);
    loadController([csv], parquet);
    const byId = (id: string) => exportedRows(parquet).filter((row) => row.id === id).map((row) => row.amount);
    expect(byId("0101")).toEqual([null, null]);
    expect(byId("0102")).toEqual([300, 300]);
    expect(byId("0103")).toEqual([null, null]);
  });

  it("screens out owners that name a trustee or other representative", () => {
    const { csv, parquet } = testPaths();
    const names = [
      "Tivri Mallowmere, Trustee of Moon Moth Foundation", "Moon Moth Foundation Trustees",
      "Moon Moth Foundation FBO Tivri Mallowmere", "Tivri Mallowmere TTEE Moon Moth Fndn",
      "Tivri Mallowmere Exec Moon Moth PTA", "Estate of Tivri Mallowmere Foundation",
      "Moon Moth PTA Attorney in Fact", "Moon Moth Society Custodian", "Moon Moth Guild Guardian",
      "Moon Moth Boosters Authorized Representative", "Moon Moth PTA Conservator", "Moon Moth Council Administrator",
    ];
    writeCsv(csv, [
      ...names.map((OWNER_NAME, index) => ({ PROPERTY_ID: String(200 + index), OWNER_NAME, CASH_REPORTED: "10" })),
      { PROPERTY_ID: "0300", OWNER_NAME: "Moon Moth PTA", CASH_REPORTED: "10" },
    ]);
    const summary = loadController([csv], parquet);
    expect(exportedRows(parquet).map((row) => row.ownerName)).toEqual(["Moon Moth PTA"]);
    expect(summary.organizationRows).toBe(1);
  });

  it("keeps only the street itself in delivery lines", () => {
    const { csv, parquet } = testPaths();
    const org = { OWNER_NAME: "Moon Moth PTA", CASH_REPORTED: "10" };
    writeCsv(csv, [
      { ...org, PROPERTY_ID: "0401", OWNER_STREET_1: "42 Copper Finch Lane\nTivri Mallowmere" },
      { ...org, PROPERTY_ID: "0402", OWNER_STREET_1: "42 Copper Finch Lane % Tivri Mallowmere" },
      { ...org, PROPERTY_ID: "0403", OWNER_STREET_1: "42 Copper Finch Lane, care of Tivri Mallowmere" },
      { ...org, PROPERTY_ID: "0404", OWNER_STREET_1: "42 Copper Finch Lane FAO Tivri Mallowmere" },
      { ...org, PROPERTY_ID: "0405", OWNER_STREET_1: "42 Copper Finch Lane Att: Tivri Mallowmere" },
      { ...org, PROPERTY_ID: "0406", OWNER_STREET_1: "42 Copper Finch Lane\r\n  Tivri Mallowmere", OWNER_STREET_2: "7 Other Road" },
    ]);
    loadController([csv], parquet);
    expect(exportedRows(parquet).map((row) => row.ownerStreet)).toEqual([
      "42 Copper Finch Lane", "42 Copper Finch Lane", "42 Copper Finch Lane",
      "42 Copper Finch Lane", "42 Copper Finch Lane", "42 Copper Finch Lane",
    ]);
  });

  it("checks phone numbers after whitespace is tidied", () => {
    const { csv, parquet } = testPaths();
    writeCsv(csv, [
      { PROPERTY_ID: "0501", OWNER_NAME: "Moon Moth PTA 650\t555\n1234", CASH_REPORTED: "10" },
      {
        PROPERTY_ID: "0502", OWNER_NAME: "Moon Moth PTA", CASH_REPORTED: "10",
        OWNER_STREET_1: "42 Copper Finch Lane Suite 650  555  1234", OWNER_STREET_2: "7 Other Road",
        OWNER_CITY: "Juniper 650 \t 555 \n 1234",
      },
    ]);
    const summary = loadController([csv], parquet);
    expect(summary.organizationRows).toBe(1);
    expect(exportedRows(parquet)).toEqual([
      { id: "0502", ownerName: "Moon Moth PTA", ownerStreet: "7 Other Road", ownerCity: null, amount: 10 },
    ]);
  });

  it("cuts name and holder at a trailing % or a new line, and keeps a % inside a word", () => {
    const { csv, parquet } = testPaths();
    writeCsv(csv, [
      { PROPERTY_ID: "0601", OWNER_NAME: "Moon Moth PTA % Tivri Mallowmere", HOLDER_NAME: "Velvet Kite Inc.\nTivri Mallowmere", CASH_REPORTED: "10" },
      { PROPERTY_ID: "0602", OWNER_NAME: "Moon Moth PTA\nTivri Mallowmere", CASH_REPORTED: "10" },
      { PROPERTY_ID: "0603", OWNER_NAME: "100% Kids Foundation", CASH_REPORTED: "10" },
      { PROPERTY_ID: "0604", OWNER_NAME: "% Tivri Mallowmere Foundation", CASH_REPORTED: "10" },
    ]);
    const summary = loadController([csv], parquet);
    expect(exportedRows(parquet).map((row) => row.ownerName)).toEqual(["Moon Moth PTA", "Moon Moth PTA", "100% Kids Foundation"]);
    const holders = execFileSync(duckdb, ["-no-agent", "-json", "-c",
      `SELECT holder FROM read_parquet('${parquet.replaceAll("'", "''")}') WHERE id = '0601'`], { encoding: "utf8" });
    expect(JSON.parse(holders)).toEqual([{ holder: "Velvet Kite Inc." }]);
    expect(summary.organizationRows).toBe(3);
  });

  it("recognizes phone numbers written with slashes, spaced dashes or spaced parentheses", () => {
    const { csv, parquet } = testPaths();
    const org = { OWNER_NAME: "Moon Moth PTA", CASH_REPORTED: "10", OWNER_STREET_2: "7 Other Road" };
    writeCsv(csv, [
      { ...org, PROPERTY_ID: "0701", OWNER_STREET_1: "42 Copper Finch Lane 650/555/1234" },
      { ...org, PROPERTY_ID: "0702", OWNER_STREET_1: "42 Copper Finch Lane 650 - 555 - 1234" },
      { ...org, PROPERTY_ID: "0703", OWNER_STREET_1: "42 Copper Finch Lane ( 650 ) 555 1234" },
      { ...org, PROPERTY_ID: "0704", OWNER_STREET_1: "12345 Copper Finch Lane" },
    ]);
    loadController([csv], parquet);
    expect(exportedRows(parquet).map((row) => row.ownerStreet)).toEqual(
      ["7 Other Road", "7 Other Road", "7 Other Road", "12345 Copper Finch Lane"]);
  });

  it("also screens owners written as in trust for, deceased, executor short forms or d/b/a", () => {
    const { csv, parquet } = testPaths();
    writeCsv(csv, [
      "Moon Moth PTA In Trust For Tivri", "Moon Moth PTA Dec'd", "Moon Moth PTA Exr", "Moon Moth PTA Pers Rep",
      "Moon Moth PTA DBA Tivri Mallowmere", "Moon Moth PTA",
    ].map((OWNER_NAME, index) => ({ PROPERTY_ID: String(800 + index), OWNER_NAME, CASH_REPORTED: "10" })));
    loadController([csv], parquet);
    expect(exportedRows(parquet).map((row) => row.ownerName)).toEqual(["Moon Moth PTA"]);
  });

  it("writes the same bytes every time, whatever order the rows and parts arrive in", () => {
    const { csv, parquet } = testPaths();
    const partTwo = join(dirname(csv), "part2.csv");
    const again = join(dirname(csv), "again.parquet");
    const shuffled = join(dirname(csv), "shuffled.parquet");
    const org = { PROPERTY_ID: "0900", OWNER_NAME: "Moon Moth PTA", CASH_REPORTED: "10" };
    // Rows that tie on the property number and differ in only one later column, blanks and an exact repeat included.
    const rows: Fixture[] = [
      { ...org, NUMBER_OF_PENDING_CLAIMS: "1" }, { ...org, HOLDER_NAME: "Velvet Kite Inc." }, { ...org, OWNER_CITY: "Larkspur Vale" },
      { ...org, OWNER_ZIP: "00235" }, { ...org, OWNER_STREET_1: "7 Other Road" }, { ...org, PROPERTY_TYPE: "Uncashed check" },
      { ...org, OWNER_NAME: "Glass Finch Fndn" }, org, org,
      ...Array.from({ length: 40 }, (_, i) => ({ ...org, PROPERTY_ID: String(1000 + ((i * 7) % 40)) })),
    ];
    const [first, second] = [rows.slice(0, 20), rows.slice(20)];
    writeCsv(csv, first);
    writeCsv(partTwo, second);
    loadController([csv, partTwo], parquet);
    loadController([csv, partTwo], again);
    writeCsv(csv, first.toReversed());
    writeCsv(partTwo, second.toReversed());
    loadController([partTwo, csv], shuffled);
    expect(readFileSync(again).equals(readFileSync(parquet))).toBe(true);
    expect(readFileSync(shuffled).equals(readFileSync(parquet))).toBe(true);
  });

  it("keeps the prior Parquet if a replacement fails to parse", () => {
    const { csv, parquet } = testPaths();
    writeCsv(csv, [{ PROPERTY_ID: "0020", OWNER_NAME: "Moon Moth PTA" }]);
    loadController([csv], parquet);
    const original = readFileSync(parquet);
    writeFileSync(csv, `${header}\n"unterminated field\n`);
    expect(() => loadController([csv], parquet)).toThrow("Raw diagnostics are suppressed");
    expect(readFileSync(parquet)).toEqual(original);
  });
});
