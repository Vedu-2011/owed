import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { duckRows, sqlText } from "../scripts/match/duck";
import { score } from "../engine/score";
import { normalizeName, exactNameMatch, splitDba } from "../engine/normalize";
import type { OrganizationInput, OwnerInput } from "../engine/inputs";

type Sample = {
  tier: "confirmed" | "likely";
  anchor: boolean;
  nameScore: number;
  addressScore: number;
  margin: number | null;
  owner: OwnerInput;
  org: OrganizationInput;
};

function verifiedTrade(owner: OwnerInput, org: OrganizationInput) {
  const name = normalizeName(owner.ownerName);
  const primary = normalizeName(org.name);
  const secondary = normalizeName(org.altName);
  const ownerTrade = splitDba(name);
  const orgTrade = splitDba(primary);
  if (ownerTrade) {
    return exactNameMatch(ownerTrade.primary, orgTrade?.primary ?? primary)
      && exactNameMatch(ownerTrade.trade, secondary)
      && (!orgTrade || exactNameMatch(ownerTrade.trade, orgTrade.trade));
  }
  return orgTrade && exactNameMatch(name, secondary) && exactNameMatch(orgTrade.trade, secondary);
}

async function main() {
  const root = process.env.DATA_DIR;
  if (!root) throw new Error("Missing DATA_DIR");
  const match = join(root, "match");
  const { run } = JSON.parse(await readFile(join(match, "stats.json"), "utf8"));
  if (!/^[0-9a-f]{64}$/.test(run)) throw new Error("Unrecognized match run");
  const database = join(match, run, "blocks.duckdb");
  const parquet = sqlText(join(match, "matches.parquet"));
  // SANITY_ALL=1 checks every Confirmed and Likely row instead of 30 each.
  const everyRow = process.env.SANITY_ALL === "1";
  const sampleSize = everyRow ? 1_000_000 : 30;
  const results = {
    confirmed: { sampled: 0, exactName: 0, verifiedTrade: 0, sameCity: 0, sameZip: 0, sameStreet: 0, failures: 0 },
    likely: { sampled: 0, exactName: 0, verifiedTrade: 0, sameCity: 0, sameZip: 0, sameStreet: 0, failures: 0 },
  };
  for await (const row of duckRows<Sample>(`
    WITH sampled AS (
      SELECT * FROM read_parquet(${parquet}) WHERE tier IN ('confirmed', 'likely')
      QUALIFY row_number() OVER (
        PARTITION BY tier ORDER BY sha256('owed-sanity-2026-12-06:' || propertyId), propertyId
      ) <= ${sampleSize}
    )
    SELECT sampled.*, o.input AS owner, i.input AS org
    FROM sampled JOIN owners o ON ownerRow = o.row_id AND propertyId = o.input->>'id'
    JOIN organizations i ON ein = i.input->>'ein';
  `, database)) {
    const count = results[row.tier];
    const evidence = score(row.owner, row.org);
    const trade = Boolean(verifiedTrade(row.owner, row.org));
    count.sampled++;
    count.exactName += Number(evidence.exactName);
    count.verifiedTrade += Number(trade);
    count.sameCity += Number(evidence.sameCity);
    count.sameZip += Number(evidence.sameZip);
    count.sameStreet += Number(evidence.sameStreet);
    const failed = !evidence.sameCity || evidence.zipConflict || evidence.cityConflict
      || evidence.streetConflict || row.org.statusWarning
      || row.nameScore !== evidence.nameScore || row.addressScore !== evidence.addressScore
      || row.anchor !== evidence.anchor || (row.margin !== null && row.margin < 10)
      || (row.tier === "confirmed"
        ? !(evidence.anchor && (evidence.exactName || trade))
        : evidence.nameScore < 80 || !evidence.sharedInformativeTokens.length);
    count.failures += Number(Boolean(failed));
  }
  // The joins above drop rows silently if the Parquet and the run folder are from different runs.
  const expected: Record<string, number> = {};
  for await (const row of duckRows<{ tier: string; n: number }>(
    `SELECT tier, count(*)::BIGINT AS n FROM read_parquet(${parquet}) WHERE tier IN ('confirmed', 'likely') GROUP BY tier;`)) {
    expected[row.tier] = Number(row.n);
  }
  const mismatch = (["confirmed", "likely"] as const).some((tier) =>
    results[tier].sampled !== (everyRow ? expected[tier] ?? 0 : Math.min(30, expected[tier] ?? 0)));
  if (mismatch) throw new Error("Sample does not line up with the Parquet.");
  console.log(JSON.stringify(results));
  if (Object.values(results).some(({ sampled, failures }) => (!everyRow && sampled !== 30) || failures)) process.exitCode = 1;
}

main().catch(() => {
  console.error("Sanity check failed to read or validate its inputs.");
  process.exitCode = 1;
});
