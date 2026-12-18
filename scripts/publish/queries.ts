// DuckDB queries for the publisher (read-only; nothing is written by them).
import { join } from "node:path";
import { sqlText } from "../match/duck";
import { irsParquetName } from "../match/prepare";

export function rowsQuery(root: string, blocks: string): string {
  const p = (f: string) => sqlText(join(root, f));
  return `
    ATTACH ${sqlText(blocks)} AS b (READ_ONLY);
    WITH m AS (
      SELECT * FROM read_parquet(${p("match/matches.parquet")}) WHERE tier IN ('confirmed', 'likely')
    ), props AS (
      SELECT id, max(amount)::DECIMAL(24,2)::VARCHAR AS amount, any_value(type) AS type, any_value(holder) AS holder,
             any_value(reportedOn) AS reportedOn,
             CASE WHEN bool_or(claimState = 'paid') THEN 'paid' WHEN bool_or(claimState = 'pending') THEN 'pending'
                  ELSE min(claimState) END AS claimState
      FROM read_parquet(${p("parquet/controller_orgs.parquet")}) WHERE id IN (SELECT propertyId FROM m) GROUP BY id
    )
    SELECT m.propertyId, json_extract_string(o.input, '$.id') AS ownerRowPropertyId, m.ein, m.tier,
           m.nameScore, m.addressScore, m.anchor, m.why,
           json_extract_string(o.input, '$.ownerName') AS ownerName,
           json_extract_string(o.input, '$.ownerCity') AS ownerCity,
           json_extract_string(o.input, '$.ownerZip') AS ownerZip,
           props.amount, props.type, props.holder, props.reportedOn, props.claimState,
           struct_pack(ein := g.ein, name := g.name, altName := g.altName, street := g.street, city := g.city,
                       zip := g.zip, county := g.county, kind := g.kind) AS org
    FROM m
    JOIN b.owners o ON o.row_id = m.ownerRow
    JOIN props ON props.id = m.propertyId
    JOIN read_parquet(${p(`parquet/${irsParquetName}`)}) g ON g.ein = m.ein
    ORDER BY m.propertyId;`;
}

// Real Can't tell = rows without "names too different" (weak_name); those are treated as no match (job C handoff).
export const cantTellQuery = (root: string) => `
  SELECT count(*) AS properties, count(DISTINCT ein) AS orgs
  FROM read_parquet(${sqlText(join(root, "match/matches.parquet"))})
  WHERE tier = 'cant_tell' AND NOT coalesce(list_contains(reasonCodes, 'weak_name'), false);`;
