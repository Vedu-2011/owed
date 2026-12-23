import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { chmodSync, closeSync, mkdirSync, openSync, readSync, renameSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const controllerColumns = [
  "PROPERTY_ID", "PROPERTY_TYPE", "CASH_REPORTED", "SHARES_REPORTED",
  "NAME_OF_SECURITIES_REPORTED", "NO_OF_OWNERS", "OWNER_NAME",
  "OWNER_STREET_1", "OWNER_STREET_2", "OWNER_STREET_3", "OWNER_CITY",
  "OWNER_STATE", "OWNER_ZIP", "OWNER_COUNTRY_CODE", "CURRENT_CASH_BALANCE",
  "NUMBER_OF_PENDING_CLAIMS", "NUMBER_OF_PAID_CLAIMS", "HOLDER_NAME",
  "HOLDER_STREET_1", "HOLDER_STREET_2", "HOLDER_STREET_3", "HOLDER_CITY",
  "HOLDER_STATE", "HOLDER_ZIP", "CUSIP",
] as const;

const expectedHeader = controllerColumns.map((column) => `"${column}"`).join(",");
const contact = String.raw`(?i)(^|[^\p{L}\p{N}])(c\s*/\s*o|(?:in )?care\s+of|att(?:n|ention)?\.?|fao)([^\p{L}\p{N}]|$)`;
// A "%" before a name is the old way to write "care of"; only delivery lines are cut at it (a name may hold "100%").
const percentContact = String.raw`(^|\s)%[\s\S]*`;
// Owners that name a trustee or other representative may be a private person acting for the group: leave them out.
const representativeWords = String.raw`\b(?:TRUSTEES?|TTEES?|TRS?|EXECUTORS?|EXECUTRIX|EXEC|ADMINISTRATORS?|ADMINISTRATRIX|ADMR|CONSERVATORS?|GUARDIANS?|CUSTODIANS?|CUST|FBO|F/B/O|FOR THE BENEFIT OF|ATTORNEYS?[- ]IN[- ]FACT|AGENTS?|REPRESENTATIVES?|ESTATE OF|DECEASED|DEC'D|IN TRUST FOR|EXRS?|PERS REP|DBA|D/B/A|UTMA|UGMA|RECEIVER|ASSIGNEE|NOMINEE|POA)\b`;
const phone = String.raw`(^|[^0-9])(?:\+?1[ ./-]*)?(?:\([ ]*[0-9]{3}[ ]*\)|[0-9]{3})[ ./-]*[0-9]{3}[ ./-]*[0-9]{4}([^0-9]|$)`;
const orgWords = String.raw`\b(?:FOUNDATION|FNDN|ASSOCIATION|ASSN|ASSOC|PTA|PTSA|PTO|BOOSTERS?|MINISTR(?:Y|IES)|SOCIETY|NONPROFIT|NON-PROFIT|COOPERATIVE|CO-OP|COUNCIL|COMMITTEE|GUILD|SYNAGOGUE|MOSQUE|UNIVERSITY|COLLEGE|HOSPITAL|FOOD BANK|YOUTH CENT(?:ER|RE)|CHURCH (?:OF|AT|IN)|(?:BAPTIST|METHODIST|COMMUNITY|CATHOLIC|LUTHERAN|PRESBYTERIAN|EPISCOPAL) CHURCH|(?:ELEMENTARY|MIDDLE|HIGH|CHARTER) SCHOOL)\b`;
const legalEnding = String.raw`[\s,.](?:INC|INCORPORATED|CORP|CORPORATION|LLC|L\.L\.C|LLP|LTD|LIMITED|COMPANY|CO)[.,\s]*$`;
const street = String.raw`(?i)^(?:[0-9]{1,8}[A-Z]?(?:-[0-9]+)?\s+.*\p{L}|P\.?\s*O\.?\s+BOX\s+[0-9]|POST OFFICE BOX\s+[0-9])`;

interface ControllerSummary {
  rows: number;
  organizationRows: number;
  excludedRows: number;
  uniqueProperties: number;
  propertiesWithOrganization: number;
  propertiesWithoutOrganization: number;
  mixedProperties: number;
  missingIds: number;
  unreadableCashRows: number;
  inconsistentCashProperties: number;
  disputedCashProperties: number;
  reportedCashByRow: string;
  organizationReportedCashByRow: string;
  excludedReportedCashByRow: string;
  reportedCashByProperty: string;
  organizationReportedCashByProperty: string;
  excludedReportedCashByProperty: string;
  currentCashByProperty: string;
}

function sqlString(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

export function assertControllerHeader(path: string): void {
  const fd = openSync(path, "r");
  try {
    const buffer = Buffer.alloc(expectedHeader.length + 5);
    const length = readSync(fd, buffer);
    const contents = buffer.subarray(0, length).toString("utf8");
    const newline = contents.indexOf("\n");
    if (newline < 0 || contents.slice(0, newline).replace(/^\uFEFF|\r$/g, "") !== expectedHeader) {
      throw new Error("Unexpected Controller CSV header. Compare all parts with the recorded header before loading.");
    }
  } finally {
    closeSync(fd);
  }
}

export function loadController(csvPaths: readonly string[], parquetPath: string): ControllerSummary {
  if (csvPaths.length === 0) throw new Error("Provide at least one Controller CSV part.");
  for (const path of csvPaths) assertControllerHeader(path);

  const stage = join(dirname(parquetPath), ".controller-stage");
  mkdirSync(stage, { recursive: true, mode: 0o700 });
  chmodSync(stage, 0o700);
  const partial = join(stage, `${randomUUID()}.parquet.partial`);
  const sql = String.raw`
    SET temp_directory = '';
    SET memory_limit = '2GB';
    CREATE MACRO tidy(value) AS (nullif(trim(regexp_replace(value, '[[:space:][:cntrl:]]+', ' ', 'g')), ''));
    CREATE MACRO safe_text(value) AS (
      CASE WHEN NOT contains(tidy(value), '@') AND NOT regexp_matches(tidy(value), ${sqlString(phone)})
        THEN tidy(value)
      END
    );
    CREATE MACRO without_contact(value) AS (
      safe_text(regexp_replace(
        regexp_replace(value, ${sqlString(contact + String.raw`[\s\S]*`)}, ''),
        '[,;[:space:]]+$', ''
      ))
    );
    -- A phone number anywhere in the cell (even on a later line) means the whole cell is dropped.
    CREATE MACRO no_phone(value) AS (CASE WHEN NOT regexp_matches(tidy(value), ${sqlString(phone)}) THEN value END);
    CREATE MACRO one_line(value) AS (
      regexp_replace(regexp_replace(regexp_replace(value, '^[[:space:]]+', ''), '[\r\n][\s\S]*', ''),
        ${sqlString(percentContact)}, '')
    );
    CREATE MACRO delivery_line(value) AS (
      CASE WHEN regexp_matches(without_contact(one_line(value)), ${sqlString(street)})
        THEN without_contact(one_line(value))
      END
    );
    CREATE MACRO cash_value(value) AS (
      CASE WHEN regexp_full_match(trim(value), '[0-9]+([.][0-9]{1,2})?')
        THEN try_cast(trim(value) AS DECIMAL(24,2))
      END
    );
    CREATE MACRO claim_count(value) AS (
      CASE WHEN regexp_full_match(trim(value), '[0-9]+') THEN try_cast(trim(value) AS BIGINT) END
    );

    CREATE TEMP TABLE owners AS
    WITH source AS (
      SELECT * FROM read_csv([ ${csvPaths.map((path) => sqlString(resolve(path))).join(", ")} ],
        all_varchar=true, delim=',', header=true, quote='"', escape='"',
        auto_detect=false, columns={ ${controllerColumns.map((column) => `${sqlString(column)}: 'VARCHAR'`).join(", ")} })
    ), cleaned AS (
      SELECT *,
        CASE WHEN regexp_full_match(trim(PROPERTY_ID), '[0-9]+') THEN trim(PROPERTY_ID) END AS id,
        cash_value(CASH_REPORTED) AS cash,
        cash_value(CURRENT_CASH_BALANCE) AS balance,
        without_contact(one_line(no_phone(OWNER_NAME))) AS cleaned_name
      FROM source
    ), screened AS (
      SELECT *,
        id IS NOT NULL
        AND coalesce(
          regexp_matches(upper(cleaned_name), ${sqlString(orgWords + "|" + legalEnding)})
          AND NOT regexp_matches(upper(cleaned_name), '[;|]|\b(ET AL|AND/OR)\b')
          AND NOT regexp_matches(upper(cleaned_name), ${sqlString(representativeWords)}),
          false
        ) AS kept
      FROM cleaned
    )
    SELECT id, cash, balance, kept,
      CASE WHEN kept THEN cleaned_name END AS "ownerName",
      CASE WHEN kept THEN coalesce(delivery_line(OWNER_STREET_1), delivery_line(OWNER_STREET_2),
        delivery_line(OWNER_STREET_3)) END AS "ownerStreet",
      CASE WHEN kept THEN without_contact(OWNER_CITY) END AS "ownerCity",
      CASE WHEN kept AND regexp_full_match(trim(OWNER_ZIP), '[0-9]{5}([ -]?[0-9]{4})?')
        AND coalesce(upper(trim(OWNER_COUNTRY_CODE)), '') IN ('', 'US', 'USA', 'UNITED STATES', 'UNITED STATES OF AMERICA')
        THEN trim(OWNER_ZIP) END AS "ownerZip",
      CASE WHEN kept THEN coalesce(safe_text(PROPERTY_TYPE), '') END AS type,
      CASE WHEN kept THEN coalesce(without_contact(one_line(no_phone(HOLDER_NAME))), '') END AS holder,
      CASE WHEN kept THEN
        CASE WHEN cash = 0 AND (
          try_cast(SHARES_REPORTED AS DOUBLE) > 0
          OR regexp_matches(upper(trim(PROPERTY_TYPE)), '^(SC[0-9]|SD[0-9])|SHARES|SECURITIES|SAFE[- ]?DEPOSIT')
        ) THEN NULL ELSE cash END
      END AS amount,
      CASE WHEN kept THEN
        CASE WHEN claim_count(NUMBER_OF_PAID_CLAIMS) > 0 THEN 'paid'
          WHEN claim_count(NUMBER_OF_PENDING_CLAIMS) > 0 THEN 'pending'
          WHEN claim_count(NUMBER_OF_PENDING_CLAIMS) = 0 AND claim_count(NUMBER_OF_PAID_CLAIMS) = 0 THEN 'none'
          ELSE 'unknown' END
      END AS "claimState"
    FROM screened;

    -- A property whose owner rows disagree on cash (or only some rows have readable cash) has no trusted amount.
    CREATE TEMP TABLE disputed AS
      SELECT id FROM owners WHERE id IS NOT NULL GROUP BY id
      HAVING min(cash) <> max(cash) OR (count(cash) > 0 AND count(cash) < count(*));

    WITH rows AS (
      SELECT count(*) AS rows, count(*) FILTER (WHERE kept) AS "organizationRows",
        count(*) FILTER (WHERE NOT kept) AS "excludedRows",
        count(*) FILTER (WHERE id IS NULL) AS "missingIds",
        count(*) FILTER (WHERE cash IS NULL) AS "unreadableCashRows",
        coalesce(sum(cash), 0)::VARCHAR AS "reportedCashByRow",
        coalesce(sum(cash) FILTER (WHERE kept), 0)::VARCHAR AS "organizationReportedCashByRow",
        coalesce(sum(cash) FILTER (WHERE NOT kept), 0)::VARCHAR AS "excludedReportedCashByRow"
      FROM owners
    ), properties AS (
      SELECT bool_or(kept) AS has_org, bool_and(kept) AS all_org,
        coalesce(min(cash) <> max(cash), false) OR (count(cash) > 0 AND count(cash) < count(*)) AS inconsistent_cash,
        min(balance) <> max(balance) AS inconsistent_balance,
        min(cash) AS cash, min(balance) AS balance
      FROM owners WHERE id IS NOT NULL GROUP BY id
    ), totals AS (
      SELECT count(*) AS "uniqueProperties",
        count(*) FILTER (WHERE has_org) AS "propertiesWithOrganization",
        count(*) FILTER (WHERE NOT has_org) AS "propertiesWithoutOrganization",
        count(*) FILTER (WHERE has_org AND NOT all_org) AS "mixedProperties",
        count(*) FILTER (WHERE inconsistent_cash OR inconsistent_balance) AS "inconsistentCashProperties",
        count(*) FILTER (WHERE inconsistent_cash) AS "disputedCashProperties",
        coalesce(sum(cash) FILTER (WHERE NOT inconsistent_cash), 0)::VARCHAR AS "reportedCashByProperty",
        coalesce(sum(cash) FILTER (WHERE has_org AND NOT inconsistent_cash), 0)::VARCHAR AS "organizationReportedCashByProperty",
        coalesce(sum(cash) FILTER (WHERE NOT has_org AND NOT inconsistent_cash), 0)::VARCHAR AS "excludedReportedCashByProperty",
        coalesce(sum(balance) FILTER (WHERE NOT inconsistent_balance), 0)::VARCHAR AS "currentCashByProperty"
      FROM properties
    )
    SELECT * FROM rows CROSS JOIN totals;

    COPY (
      SELECT o.id, "ownerName", "ownerStreet", "ownerCity", "ownerZip",
        CASE WHEN d.id IS NULL THEN amount END AS amount, type, holder,
        NULL::VARCHAR AS "reportedOn", "claimState"
      FROM owners o LEFT JOIN disputed d ON o.id = d.id WHERE kept
      -- Sorted by every column, so rows that tie are identical and the same input always gives the same bytes. The matcher's
      -- run key hashes this file.
      ORDER BY ALL ASC NULLS LAST
    ) TO ${sqlString(resolve(partial))} (FORMAT PARQUET, COMPRESSION ZSTD);
  `;

  // Failed CSV parses can include raw owner data in DuckDB's diagnostics.
  const result = spawnSync(process.env.DUCKDB_BIN ?? "duckdb", [
    "-no-agent", "-batch", "-bail", "-json", "-init", "/dev/null", "-c", sql,
  ], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  if (result.error || result.status !== 0) {
    rmSync(partial, { force: true }); // our own half-written temp file; the previous Parquet stays untouched
    throw new Error("Controller load failed. Check DuckDB 2.0+, the CSV format and available memory. Raw diagnostics are suppressed.");
  }
  const summaries: ControllerSummary[] = JSON.parse(result.stdout);
  if (summaries.length !== 1) throw new Error("Controller load did not return one aggregate summary.");
  chmodSync(partial, 0o600);
  renameSync(partial, parquetPath);
  return summaries[0];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (!process.env.DATA_DIR) throw new Error("Set DATA_DIR to the shared folder containing raw/ and parquet/.");
    const root = resolve(process.env.DATA_DIR);
    const paths = [1, 2, 3, 4].map((part) => join(root, "raw", `From_500_To_Beyond_${part}_of_4.csv`));
    const summary = loadController(paths, join(root, "parquet", "controller_orgs.parquet"));
    console.log(JSON.stringify(summary, null, 2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Controller load failed.");
    process.exitCode = 1;
  }
}
