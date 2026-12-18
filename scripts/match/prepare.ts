import { createWriteStream } from "node:fs";
import { once } from "node:events";
import { finished } from "node:stream/promises";
import { join } from "node:path";
import { duckRows, runDuck, sqlText } from "./duck";
import { organizationKeys, ownerKeys } from "./block";
import { normalizeOrganization, normalizeOwner } from "../../engine/inputs";
import type { OrganizationInput, OwnerInput } from "../../engine/inputs";

export const shardCount = 16;
/** Two-letter state this run covers (OWED_STATE, default CA): picks irs_<state>_orgs.parquet and the IRS rows of that state. */
export const runState = (process.env.OWED_STATE ?? "CA").trim().toUpperCase();
if (!/^[A-Z]{2}$/.test(runState)) throw new Error("OWED_STATE must be a two-letter state code.");
export const irsParquetName = `irs_${runState.toLowerCase()}_orgs.parquet`;
// A fresh State/IRS file sets OWED_FILE_DATE / OWED_IRS_DATE (YYYY-MM-DD); with none set the Dec 2 / Nov 10 run is unchanged.
export const sourceDates = {
  fileDate: process.env.OWED_FILE_DATE ?? "2026-12-02",
  irsDate: process.env.OWED_IRS_DATE ?? "2026-11-10",
};

async function writeKeys<Row>(
  path: string,
  rows: AsyncIterable<Row>,
  derive: (row: Row) => ReturnType<typeof ownerKeys>,
) {
  const output = createWriteStream(path, { mode: 0o600, flags: "wx" });
  const done = finished(output);
  try {
    let rowId = 0;
    for await (const row of rows) {
      const record = JSON.stringify({ row_id: ++rowId, ...derive(row) });
      if (!output.write(record + "\n")) await once(output, "drain");
    }
  } finally {
    output.end();
    await done;
  }
}

export async function prepare(root: string, work: string, database: string) {
  const owners = sqlText(join(root, "parquet", "controller_orgs.parquet"));
  const orgs = sqlText(join(root, "parquet", irsParquetName));
  const ownerFile = join(work, "owner-keys.jsonl");
  const orgFile = join(work, "org-keys.jsonl");

  await runDuck(`
    CREATE TABLE owners AS
      WITH names AS (
        SELECT DISTINCT id, ownerName, ownerCity, ownerZip, ownerStreet FROM read_parquet(${owners})
      )
      SELECT row_number() OVER (ORDER BY id, ownerName, ownerCity, ownerZip, ownerStreet) AS row_id,
             hash(id) % ${shardCount} AS shard,
             to_json(names) AS input
      FROM names;
    CREATE TABLE organizations AS
      WITH fields AS (
        SELECT ein, name, altName, city, zip, street,
               coalesce(STATUS <> '01', true) AS statusWarning
        FROM read_parquet(${orgs}) WHERE STATE = ${sqlText(runState)}
      )
      SELECT row_number() OVER (ORDER BY ein) AS row_id, to_json(fields) AS input
      FROM fields;
  `, database);

  const input = <T>(table: string) => duckRows<{ input: T }>(
    `SELECT input FROM ${table} ORDER BY row_id;`, database,
  );
  await writeKeys(ownerFile, input<OwnerInput>("owners"), ({ input }) => ownerKeys(normalizeOwner(input)));
  await writeKeys(orgFile, input<OrganizationInput>("organizations"),
    ({ input }) => organizationKeys(normalizeOrganization(input)));

  const keys = (file: string) => `
    SELECT row_id, city, generic, UNNEST(keys) AS block_key
    FROM read_json(${sqlText(file)},
      columns={row_id: 'BIGINT', city: 'VARCHAR', generic: 'BOOLEAN', keys: 'VARCHAR[]'})
  `;
  await runDuck(`
    CREATE TABLE owner_keys AS
      SELECT keys.*, split_part(block_key, chr(0), 1) AS kind, owners.shard
      FROM (${keys(ownerFile)}) keys JOIN owners USING (row_id) ORDER BY owners.shard;
    CREATE TABLE org_keys AS SELECT * FROM (${keys(orgFile)});
  `, database);
}
