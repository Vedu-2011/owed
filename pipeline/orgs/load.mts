import { execFileSync, spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { once } from "node:events";
import { createReadStream } from "node:fs";
import { mkdir, readFile, rename } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import type { Org, OrgKind } from "../../lib/schema";

export const rawCodes = [
  "GROUP", "SUBSECTION", "AFFILIATION", "CLASSIFICATION", "RULING",
  "DEDUCTIBILITY", "FOUNDATION", "ACTIVITY", "ORGANIZATION", "STATUS",
  "TAX_PERIOD", "ASSET_CD", "INCOME_CD", "FILING_REQ_CD", "PF_FILING_REQ_CD",
  "ACCT_PD", "NTEE_CD",
] as const;

const irsHeader = [
  "EIN", "NAME", "ICO", "STREET", "CITY", "STATE", "ZIP",
  ...rawCodes.slice(0, -1), "ASSET_AMT", "INCOME_AMT", "REVENUE_AMT",
  "NTEE_CD", "SORT_NAME",
];
const keptFields = ["EIN", "NAME", "STREET", "CITY", "STATE", "ZIP", "SORT_NAME", ...rawCodes] as const;
const novemberSnapshotHash = "52150fcd43fa8755e102ce9e8619a7875ff0ee1c961c328291e46212db048677";

export type IrsRow = Partial<Record<(typeof keptFields)[number], string | null>>;
type ParquetOrg = Org & Record<(typeof rawCodes)[number], string | null> & {
  STATE: string;
  zip_raw: string | null;
};

export function zip5(value: string): string {
  return /^(\d{5})(?:-?\d{4})?$/.exec(value.trim())?.[1] ?? "";
}

const nameContact = /(?:^|[\s,;])(?:C\s*\/\s*O|ATTN\.?(?=\s|:|$))/i;
const mailingContact = /(?:^|[\s,;])(?:C\s*\/\s*O|(?:CARE[ -]+OF|ATTN\.?|ATTENTION)(?=\s|:|$))/i;

function beforeContact(value: string | null | undefined, marker = mailingContact): string {
  const text = value?.trim() ?? "";
  const start = text.search(marker);
  return start === -1 ? text : text.slice(0, start).trimEnd().replace(/[,;]$/, "").trimEnd();
}

export function classifyOrg(name: string, altName: string | null, ntee: string | null): OrgKind {
  const code = ntee?.trim().toUpperCase() ?? "";
  const core = /^[A-Z][0-9][A-Z0-9][A-Z0-9]?$/.test(code) ? code.slice(0, 3) : "";
  if (core === "B94") return "pta";
  if (["K30", "K31", "K34", "K35", "K36", "K40"].includes(core)) return "food";
  if (/^[EFGH]/.test(core)) return "health";
  if (core.startsWith("O")) return "youth";
  if (core.startsWith("X")) return "faith";

  const names = [name, altName ?? ""].map((line) =>
    line.toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim());
  const has = (words: RegExp) => names.some((line) => words.test(line));
  const unknown = !core || core.startsWith("Z");
  if (unknown || /^[BN]/.test(core)) {
    const school = /\b(SCHOOLS?|ELEMENTARY|K 12)\b/;
    const pta = /\b(PTA|PTSA|P T A|P T S A|PARENT TEACHER(?: STUDENT)? (?:ASSOCIATION|ASSN|ORGANIZATION|ORG|GROUP))\b/;
    if (has(pta) || names.some((line) => school.test(line) && /\b(PTO|P T O)\b/.test(line))) return "pta";

    const support = /\b(BOOSTERS?|FOUNDATION|FOUND|FDN|FNDN|SUPPORT|FRIENDS OF)\b/;
    if (names.some((line) => school.test(line) && support.test(line))) return "school_support";
    if (["B11", "B12", "B19", "B82"].includes(core) && has(school)) return "school_support";
  }
  if (unknown) {
    if (has(/\b(FOOD BANKS?|FOOD PANTR(?:Y|IES)|SOUP KITCHENS?)\b/)) return "food";
    if (has(/\b(FREE CLINIC|COMMUNITY HEALTH CLINIC|MEDICAL CLINIC)\b/)) return "health";
    if (has(/\b(YOUTH DEVELOPMENT|YOUTH MENTORING|YOUTH CENTERS?)\b/)) return "youth";
    if (has(/\b(CHURCH|SYNAGOGUE|MOSQUE|CONGREGATION)\b/)) return "faith";
  }
  return "other";
}

/** Two-letter state this run covers (OWED_STATE, default CA). California's file names and output stay exactly as before. */
export function runState(env: Record<string, string | undefined> = process.env): string {
  const state = (env.OWED_STATE ?? "CA").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(state)) throw new Error("OWED_STATE must be a two-letter state code.");
  return state;
}

export function parseHudCounties(text: string, state = "CA"): ReadonlyMap<string, string> {
  const rowsByZip = new Map<string, Set<string>>();
  for (const record of text.trimEnd().split(/\r?\n/)) {
    const line = record.trimEnd();
    const zip = line.slice(4, 9);
    const state = line.slice(30, 32);
    const code = line.slice(32, 35);
    const name = line.slice(35, 50).trim();
    if (line.length !== 51 || !/^\d{9}$/.test(line.slice(4, 13)) ||
        !/^[A-Z]{2}$/.test(state) || !/^\d{3}$/.test(code) || !name) {
      throw new Error("Unexpected fixed-width HUD ZIP file record.");
    }
    const counties = rowsByZip.get(zip) ?? new Set<string>();
    counties.add(`${state}${code}${name}`);
    rowsByZip.set(zip, counties);
  }
  const result = new Map<string, string>();
  for (const [zip, counties] of rowsByZip) {
    const [county] = counties;
    if (counties.size === 1 && county.startsWith(state)) result.set(zip, county.slice(5));
  }
  return result;
}

export function mapOrg(row: IrsRow, counties: ReadonlyMap<string, string>, state = "CA"): ParquetOrg {
  const ein = row.EIN?.trim() ?? "";
  const name = beforeContact(row.NAME, nameContact);
  if (row.STATE !== state || !/^\d{9}$/.test(ein) || !name) {
    throw new Error(`Expected a ${state === "CA" ? "California" : state} IRS row with a nine-digit EIN and a primary name.`);
  }

  const codes = Object.fromEntries(rawCodes.map((code) => [code, row[code] ?? null])) as
    Record<(typeof rawCodes)[number], string | null>;
  const altName = beforeContact(row.SORT_NAME) || null;
  const zip = zip5(row.ZIP ?? "");

  return {
    ein,
    name,
    altName,
    street: beforeContact(row.STREET),
    city: row.CITY?.trim() ?? "",
    zip,
    county: counties.get(zip) ?? null,
    kind: classifyOrg(name, altName, codes.NTEE_CD),
    STATE: row.STATE,
    zip_raw: row.ZIP ?? null,
    ...codes,
  };
}

const duckdbArgs = ["-no-agent", "-batch", "-bail", "-no-init"];
const sqlString = (value: string) => "'" + value.replaceAll("'", "''") + "'";
const sqlIdentifier = (name: string) => '"' + name + '"';

function query<T>(bin: string, sql: string, stage: string): T {
  try {
    const stdout = execFileSync(bin, [...duckdbArgs, "-json", "-c", sql], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return JSON.parse(stdout) as T;
  } catch {
    // DuckDB diagnostics can repeat an entire CSV record.
    throw new Error(`DuckDB failed during ${stage}. Check the input file and DuckDB CLI installation.`);
  }
}

async function verifySnapshot(csv: string, expectedHash: string) {
  if (!/^[0-9a-f]{64}$/i.test(expectedHash)) {
    throw new Error("IRS_EXPECTED_SHA256 must contain a 64-character hexadecimal SHA-256.");
  }
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(csv)) hash.update(chunk);
  if (hash.digest("hex") !== expectedHash.toLowerCase()) {
    throw new Error("IRS CSV checksum differs from the verified snapshot. The prior Parquet was preserved.");
  }
}

async function load(dataDir: string, bin: string, output: string, expectedHash: string, state: string) {
  const csv = join(dataDir, "raw", `eo_${state.toLowerCase()}.csv`);
  await verifySnapshot(csv, expectedHash);
  const counties = parseHudCounties(await readFile(join(dataDir, "raw", "hud-fha-zip.txt"), "latin1"), state);
  const source = `read_csv(${sqlString(csv)}, header = true, delim = ',', quote = '"', escape = '"',
    all_varchar = true, strict_mode = true)`;
  const columns = query<{ column_name: string }[]>(bin, `DESCRIBE SELECT * FROM ${source}`, "header validation");
  if (columns.map(({ column_name }) => column_name).join(",") !== irsHeader.join(",")) {
    throw new Error("IRS CSV header differs from the expected 28 fields.");
  }
  const [input] = query<{ rows: number; unique_eins: number; other_states: number }[]>(bin, `
    SELECT count(*) AS rows, count(DISTINCT trim(EIN)) AS unique_eins,
      count(*) FILTER (WHERE STATE IS DISTINCT FROM ${sqlString(state)}) AS other_states
    FROM ${source}`, "row validation");
  if (!input.rows || input.rows !== input.unique_eins || input.other_states !== 0) {
    throw new Error(`IRS CSV is empty, has missing or duplicate EINs, or contains rows outside ${state}.`);
  }

  await mkdir(dirname(output), { recursive: true });
  const pending = join(dirname(output), `.irs-ca-orgs-${randomUUID()}.tmp`);
  const fields = ["ein", "name", "altName", "street", "city", "zip", "county", "kind", "STATE", "zip_raw", ...rawCodes];
  const schema = fields.map((name) => `${sqlString(name)}: 'VARCHAR'`).join(", ");
  const reader = spawn(bin, [...duckdbArgs, "-jsonlines", "-c", `
    SELECT ${keptFields.map(sqlIdentifier).join(", ")} FROM ${source}
  `], { stdio: ["ignore", "pipe", "ignore"] });
  // On macOS DuckDB opens /dev/stdin as a file. Bridge Node's child socket
  // with a pipe, passing each command argument separately.
  const writer = spawn("/bin/bash", ["-o", "pipefail", "-c", 'cat | "$@"', "duckdb-stdin", bin, ...duckdbArgs, "-c", `
    COPY (SELECT * FROM read_ndjson('/dev/stdin', columns = {${schema}}))
    TO ${sqlString(pending)} (FORMAT PARQUET)
  `], { stdio: ["pipe", "ignore", "ignore"] });

  let mapped = 0;
  async function* mappedRows() {
    const lines = createInterface({ input: reader.stdout, crlfDelay: Infinity });
    for await (const line of lines) {
      let row: IrsRow;
      try {
        row = JSON.parse(line) as IrsRow;
      } catch {
        throw new Error("DuckDB returned an invalid projected IRS record.");
      }
      mapped += 1;
      yield JSON.stringify(mapOrg(row, counties, state)) + "\n";
    }
  }

  try {
    const [[readCode], [writeCode]] = await Promise.all([
      once(reader, "close"),
      once(writer, "close"),
      pipeline(Readable.from(mappedRows()), writer.stdin),
    ]);
    if (readCode !== 0 || writeCode !== 0 || mapped !== input.rows) {
      throw new Error(`DuckDB copied ${mapped} of ${input.rows} IRS records (reader ${readCode}, writer ${writeCode}). The prior Parquet was preserved.`);
    }
    const parquet = `read_parquet(${sqlString(pending)})`;
    const counts = query<{ kind: OrgKind; rows: number }[]>(bin, `
      SELECT kind, count(*) AS rows FROM ${parquet} GROUP BY kind ORDER BY kind
    `, "Parquet count verification");
    const written = counts.reduce((total, entry) => total + entry.rows, 0);
    if (written !== mapped) {
      throw new Error("Parquet row count differs from the IRS file.");
    }
    const sample = query<Pick<ParquetOrg, "kind" | "name" | "altName" | "NTEE_CD">[]>(bin, `
      SELECT kind, name, altName, NTEE_CD FROM ${parquet}
      ORDER BY hash(ein, 20261205), ein LIMIT 20
    `, "Parquet kind spot-check");
    if (sample.some(({ kind, name, altName, NTEE_CD }) => kind !== classifyOrg(name, altName, NTEE_CD))) {
      throw new Error("A sampled Parquet kind differs from the code rule.");
    }
    const [coverage] = query<{ county_matched: number }[]>(bin, `
      SELECT count(county) AS county_matched FROM ${parquet}
    `, "Parquet county coverage");
    await verifySnapshot(csv, expectedHash);
    await rename(pending, output);
    console.log(JSON.stringify({
      rows: written,
      otherStates: input.other_states,
      countyMatched: coverage.county_matched,
      countyUnknown: written - coverage.county_matched,
      counts,
    }));
    for (const { kind, NTEE_CD } of sample) {
      const code = NTEE_CD && /^[A-Z0-9]{2,4}$/i.test(NTEE_CD.trim()) ? NTEE_CD.trim() : null;
      console.log(JSON.stringify({ kind, NTEE_CD: code }));
    }
  } finally {
    if (reader.exitCode === null) reader.kill();
    if (writer.exitCode === null) writer.kill();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dataDir = process.env.DATA_DIR;
  if (!dataDir) {
    console.error("Set DATA_DIR to the shared Owed data folder outside the repo.");
    process.exitCode = 1;
  } else {
    process.umask(0o077);
    const base = resolve(dataDir);
    const state = runState();
    const output = join(base, "parquet", `irs_${state.toLowerCase()}_orgs.parquet`);
    const hash = process.env.IRS_EXPECTED_SHA256 ?? novemberSnapshotHash;
    await load(base, process.env.DUCKDB_BIN || "duckdb", output, hash, state).catch((error: unknown) => {
      const message = error instanceof Error ? error.message : "Unknown pipeline failure.";
      console.error(message);
      process.exitCode = 1;
    });
  }
}
