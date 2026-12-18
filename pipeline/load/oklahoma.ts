// OKLAHOMA INPUT ADAPTER (Global FinTech, gf2). The State of Oklahoma's two bulk files (RegularFinderFile + InsuranceFinderFile,
// https://yourmoney.ok.gov/app/Oklahoma-Unclaimed-Property-Data-Portal) use different column names than California's Controller
// files and have stray quote marks inside some names and street lines. This file only renames the columns and repairs the
// quotes. Every RULE (which owners count as organizations, what is a person, what is cash) stays in pipeline/load/controller.ts,
// so Oklahoma goes through exactly the same loader as California.
//
//   DATA_DIR=~/Hackathons/_data/owed/gf/ok npx --offline tsx pipeline/load/oklahoma.ts
// Reads $DATA_DIR/raw/{RegularFinderFile,InsuranceFinderFile}_*.csv, writes $DATA_DIR/raw/ok-as-controller.csv (private, outside
// the repo), then $DATA_DIR/parquet/controller_orgs.parquet and $DATA_DIR/codex-b/controller-summary.json. Prints counts only.
import { createReadStream, createWriteStream, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { once } from "node:events";
import { createInterface } from "node:readline";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { controllerColumns, loadController } from "./controller";

export const oklahomaColumns = [
  "PropertyID", "PropertyTypeCD", "OwnerRelationshipTypeCode", "OwnerName", "OwnerAddress1", "OwnerAddress2", "OwnerAddress3",
  "OwnerCity", "OwnerState", "OwnerZipCode", "RemainingCash", "StartTransactionDT", "EndTransactionDT", "ReportYear",
  "ReportReceivedDT", "HolderName", "HolderAddress1", "HolderAddress2", "HolderAddress3", "HolderCity", "HolderState",
  "HolderZipCode", "RemainingShares", "Symbol", "CUSIP",
] as const;
type OkColumn = (typeof oklahomaColumns)[number];

const US_STATES = new Set(("AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD " +
  "TN TX UT VT VA WA WV WI WY PR GU VI AS MP AA AE AP MH FM PW").split(" "));

/** Quote marks inside a value are noise (the State did not escape them); whitespace is tidied. */
const clean = (value: string) => value.replace(/"/g, "").replace(/\s+/g, " ").trim();

/**
 * One line of the State's file → its 25 named fields, or null when the line does not have the expected shape.
 * Every field is wrapped in quotes and fields are joined by `","`, one record per line. A stray quote inside a value
 * (`"JOE "BIG" SMITH"`) never makes the joiner `","`, so splitting on the joiner is safe. The extra Insurance column
 * (AccountNumber, the 26th) is dropped.
 */
export function parseOklahomaLine(line: string, expectedFields: number): Record<OkColumn, string> | null {
  const text = line.replace(/\r$/, "");
  if (text.length < 2 || !text.startsWith('"') || !text.endsWith('"')) return null;
  const parts = text.slice(1, -1).split('","');
  if (parts.length !== expectedFields) return null;
  return Object.fromEntries(oklahomaColumns.map((name, i) => [name, clean(parts[i])])) as Record<OkColumn, string>;
}

const csvCell = (value: string) => `"${value}"`;

/** The row in the Controller column names. Claim counts are left empty: the State's file has none (claimState = unknown). */
export function toControllerRow(row: Record<OkColumn, string>): string[] {
  const country = row.OwnerState === "" ? "" : US_STATES.has(row.OwnerState.toUpperCase()) ? "US" : "XX";
  const byName: Record<(typeof controllerColumns)[number], string> = {
    PROPERTY_ID: row.PropertyID,
    PROPERTY_TYPE: row.PropertyTypeCD,
    CASH_REPORTED: row.RemainingCash,
    SHARES_REPORTED: row.RemainingShares,
    NAME_OF_SECURITIES_REPORTED: row.Symbol,
    NO_OF_OWNERS: "",
    OWNER_NAME: row.OwnerName,
    OWNER_STREET_1: row.OwnerAddress1,
    OWNER_STREET_2: row.OwnerAddress2,
    OWNER_STREET_3: row.OwnerAddress3,
    OWNER_CITY: row.OwnerCity,
    OWNER_STATE: row.OwnerState,
    OWNER_ZIP: row.OwnerZipCode,
    OWNER_COUNTRY_CODE: country,
    CURRENT_CASH_BALANCE: row.RemainingCash,
    NUMBER_OF_PENDING_CLAIMS: "",
    NUMBER_OF_PAID_CLAIMS: "",
    HOLDER_NAME: row.HolderName,
    HOLDER_STREET_1: row.HolderAddress1,
    HOLDER_STREET_2: row.HolderAddress2,
    HOLDER_STREET_3: row.HolderAddress3,
    HOLDER_CITY: row.HolderCity,
    HOLDER_STATE: row.HolderState,
    HOLDER_ZIP: row.HolderZipCode,
    CUSIP: row.CUSIP,
  };
  return controllerColumns.map((name) => byName[name]);
}

export interface AdaptCounts { files: number; lines: number; written: number; rejected: number }

/** Streams the State's files into one Controller-shaped CSV. Rejected lines (wrong field count) are counted, never printed. */
export async function adaptOklahoma(inputs: readonly string[], output: string, rejectsFile: string): Promise<AdaptCounts> {
  const out = createWriteStream(output, { mode: 0o600, flags: "w" });
  const rejects = createWriteStream(rejectsFile, { mode: 0o600, flags: "w" });
  const write = async (stream: typeof out, text: string) => { if (!stream.write(text)) await once(stream, "drain"); };
  await write(out, controllerColumns.map(csvCell).join(",") + "\n");
  const counts: AdaptCounts = { files: inputs.length, lines: 0, written: 0, rejected: 0 };
  for (const input of inputs) {
    const lines = createInterface({ input: createReadStream(input), crlfDelay: Infinity });
    let header = true;
    let expected: number = oklahomaColumns.length;
    for await (const line of lines) {
      if (header) {
        header = false;
        const names = line.replace(/^\uFEFF/, "").replace(/\r$/, "").split(",");
        if (names.slice(0, oklahomaColumns.length).join(",") !== oklahomaColumns.join(",")) throw new Error("Unexpected Oklahoma CSV header.");
        expected = names.length; // 25, or 26 for the Insurance file (AccountNumber)
        if (expected !== 25 && !(expected === 26 && names[25] === "AccountNumber")) throw new Error("Unexpected Oklahoma CSV header.");
        continue;
      }
      if (line.trim() === "") continue;
      counts.lines++;
      const row = parseOklahomaLine(line, expected);
      if (!row) {
        counts.rejected++;
        await write(rejects, line + "\n");
        continue;
      }
      await write(out, toControllerRow(row).map(csvCell).join(",") + "\n");
      counts.written++;
    }
  }
  await Promise.all([new Promise((done) => out.end(done)), new Promise((done) => rejects.end(done))]);
  return counts;
}

async function main(): Promise<void> {
  if (!process.env.DATA_DIR) throw new Error("Set DATA_DIR to the Oklahoma data folder (with raw/ and parquet/).");
  process.umask(0o077);
  const root = resolve(process.env.DATA_DIR);
  const raw = join(root, "raw");
  const inputs = readdirSync(raw).filter((f) => /^(Regular|Insurance)FinderFile_\d{8}\.csv$/.test(f)).sort().map((f) => join(raw, f));
  if (inputs.length !== 2) throw new Error("Expected one RegularFinderFile and one InsuranceFinderFile in raw/.");
  const adapted = join(raw, "ok-as-controller.csv");
  const counts = await adaptOklahoma(inputs, adapted, join(raw, "ok-rejected-lines.txt"));
  console.log(JSON.stringify({ adapt: counts }));
  mkdirSync(join(root, "parquet"), { recursive: true });
  mkdirSync(join(root, "codex-b"), { recursive: true });
  const summary = loadController([adapted], join(root, "parquet", "controller_orgs.parquet"));
  writeFileSync(join(root, "codex-b", "controller-summary.json"), JSON.stringify(summary, null, 2) + "\n", { mode: 0o600 });
  console.log(JSON.stringify(summary, null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Oklahoma load failed.");
    process.exitCode = 1;
  });
}
