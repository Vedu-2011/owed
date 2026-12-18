// Oklahoma input adapter + the state setting (made-up names only; no real owner appears anywhere in this file).
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { controllerColumns } from "../../../pipeline/load/controller";
import { adaptOklahoma, oklahomaColumns, parseOklahomaLine, toControllerRow } from "../../../pipeline/load/oklahoma";
import { mapOrg, parseHudCounties, runState } from "../../../pipeline/orgs/load.mjs";
import { countyLabel, buildPublicData } from "../../../scripts/publish/build";

const line = (fields: string[]) => fields.map((f) => `"${f}"`).join(",");
const sample = (over: Partial<Record<(typeof oklahomaColumns)[number], string>> = {}) => {
  const base: Record<(typeof oklahomaColumns)[number], string> = {
    PropertyID: "12345", PropertyTypeCD: "MS01", OwnerRelationshipTypeCode: "P", OwnerName: " ACME TEST FOUNDATION",
    OwnerAddress1: "1 TEST ST", OwnerAddress2: "", OwnerAddress3: "", OwnerCity: "TULSA", OwnerState: "OK", OwnerZipCode: "74101",
    RemainingCash: "12.50", StartTransactionDT: "", EndTransactionDT: "", ReportYear: "2020", ReportReceivedDT: "2021-01-01",
    HolderName: "TEST HOLDER INC", HolderAddress1: "9 HOLDER RD", HolderAddress2: "", HolderAddress3: "", HolderCity: "DALLAS",
    HolderState: "TX", HolderZipCode: "75001", RemainingShares: "0.000000", Symbol: "", CUSIP: "",
  };
  return { ...base, ...over };
};
const lineOf = (row: Record<string, string>) => line(oklahomaColumns.map((c) => row[c]));

describe("parseOklahomaLine", () => {
  it("reads a normal 25-field line and trims the name", () => {
    const row = parseOklahomaLine(lineOf(sample()), 25);
    expect(row?.OwnerName).toBe("ACME TEST FOUNDATION");
    expect(row?.RemainingCash).toBe("12.50");
  });

  it("repairs stray quote marks inside a value", () => {
    const row = parseOklahomaLine(lineOf(sample({ OwnerName: ' ANN, "TESTER"' })).replace('"TESTER"', '"TESTER""'), 25);
    expect(row?.OwnerName).toBe("ANN, TESTER");
    const lead = lineOf(sample({ OwnerAddress1: '"8 TEST AVE  STE 5' }));
    expect(parseOklahomaLine(lead, 25)?.OwnerAddress1).toBe("8 TEST AVE STE 5");
  });

  it("drops the extra AccountNumber column of the Insurance file", () => {
    const withAccount = lineOf(sample()) + ',"ACCT-1"';
    expect(parseOklahomaLine(withAccount, 26)?.PropertyID).toBe("12345");
  });

  it("returns null when the field count is wrong or the line is not quoted", () => {
    expect(parseOklahomaLine(lineOf(sample()), 26)).toBeNull();
    expect(parseOklahomaLine("not,a,quoted,line", 25)).toBeNull();
    expect(parseOklahomaLine("", 25)).toBeNull();
  });
});

describe("toControllerRow", () => {
  it("fills every Controller column in order and leaves the claim counts empty", () => {
    const out = toControllerRow(sample());
    expect(out).toHaveLength(controllerColumns.length);
    const at = (name: (typeof controllerColumns)[number]) => out[controllerColumns.indexOf(name)];
    expect(at("PROPERTY_ID")).toBe("12345");
    expect(at("CASH_REPORTED")).toBe("12.50");
    expect(at("CURRENT_CASH_BALANCE")).toBe("12.50");
    expect(at("NUMBER_OF_PAID_CLAIMS")).toBe("");
    expect(at("NUMBER_OF_PENDING_CLAIMS")).toBe("");
    expect(at("OWNER_COUNTRY_CODE")).toBe("US");
  });

  it("marks a non-US owner state so the loader drops the ZIP", () => {
    const out = toControllerRow(sample({ OwnerState: "ON", OwnerZipCode: "K1A0B1" }));
    expect(out[controllerColumns.indexOf("OWNER_COUNTRY_CODE")]).toBe("XX");
    expect(toControllerRow(sample({ OwnerState: "" }))[controllerColumns.indexOf("OWNER_COUNTRY_CODE")]).toBe("");
  });
});

describe("adaptOklahoma", () => {
  it("writes the Controller header, counts rejected lines and never loses a good one", async () => {
    const dir = mkdtempSync(join(tmpdir(), "ok-adapt-"));
    const header = oklahomaColumns.join(",");
    const regular = join(dir, "RegularFinderFile_20261029.csv");
    const insurance = join(dir, "InsuranceFinderFile_20261029.csv");
    writeFileSync(regular, [header, lineOf(sample()), "broken line"].join("\r\n") + "\r\n");
    writeFileSync(insurance, [header + ",AccountNumber", lineOf(sample({ PropertyID: "777" })) + ',"A1"'].join("\r\n") + "\r\n");
    const out = join(dir, "out.csv");
    const counts = await adaptOklahoma([regular, insurance], out, join(dir, "rejects.txt"));
    expect(counts).toEqual({ files: 2, lines: 3, written: 2, rejected: 1 });
    const text = readFileSync(out, "utf8").split("\n");
    expect(text[0]).toBe(controllerColumns.map((c) => `"${c}"`).join(","));
    expect(text).toHaveLength(4); // header + 2 rows + trailing newline
  });

  it("refuses a file with another header", async () => {
    const dir = mkdtempSync(join(tmpdir(), "ok-adapt-"));
    const bad = join(dir, "RegularFinderFile_20261029.csv");
    writeFileSync(bad, "A,B,C\n");
    await expect(adaptOklahoma([bad], join(dir, "o.csv"), join(dir, "r.txt"))).rejects.toThrow("Unexpected Oklahoma CSV header");
  });
});

describe("state setting", () => {
  it("defaults to CA and accepts only two letters", () => {
    expect(runState({})).toBe("CA");
    expect(runState({ OWED_STATE: " ok " })).toBe("OK");
    expect(() => runState({ OWED_STATE: "Oklahoma" })).toThrow();
  });

  it("maps an IRS row of the run's state and rejects other states", () => {
    const row = { EIN: "012345678", NAME: "Test Fund", STATE: "OK", CITY: "Tulsa", ZIP: "74101", STREET: "1 Test St" };
    expect(mapOrg(row, new Map([["74101", "TULSA"]]), "OK").county).toBe("TULSA");
    expect(() => mapOrg(row, new Map())).toThrow(/California IRS row/);
  });

  it("reads only the state's counties from the HUD file", () => {
    const hud = (zip: string, state: string, code: string, name: string) =>
      "0000" + zip + "0000" + "TEST TOWN".padEnd(17) + state + code + name.padEnd(15) + "N ";
    const text = [hud("74101", "OK", "143", "TULSA"), hud("90001", "CA", "037", "LOS ANGELES")].join("\n");
    expect(parseHudCounties(text, "OK").get("74101")).toBe("TULSA");
    expect(parseHudCounties(text, "OK").has("90001")).toBe(false);
    expect(parseHudCounties(text).get("90001")).toBe("LOS ANGELES");
  });

  it("California county names still need the map; other states show the IRS county", () => {
    expect(countyLabel("LOS ANGELES")).toBe("Los Angeles County");
    expect(countyLabel("TULSA")).toBeNull();
    expect(countyLabel("TULSA", "OK")).toBe("Tulsa County");
    expect(countyLabel("OKLAHOMA COUNTY", "OK")).toBe("Oklahoma County");
  });

  it("an Oklahoma publish lists no California map counties", () => {
    const empty = { rows: [], cantTell: { properties: 0, orgs: 0 }, fileDate: "2026-10-29", irsDate: "2026-12-07", nameProblem: () => null };
    expect(buildPublicData(empty).places.places.length).toBeGreaterThan(40);
    expect(buildPublicData({ ...empty, state: "OK" }).places.places).toHaveLength(0);
  });
});
