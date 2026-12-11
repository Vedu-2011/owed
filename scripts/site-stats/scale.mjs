// "How big is this?" numbers for the home page: how much money the State lists under organization-looking owner names,
// and how much of it Owed has proven belongs to a specific IRS nonprofit. Counts and dollars only — never a name.
//
// Reads DATA_DIR/parquet/controller_orgs.parquet (the loader's output: only rows whose owner name passed the loader's
// organization filter, before any matching) with the duckdb CLI. Word rules are written out in docs/DATA-NOTES.md.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

// One kind per property, first rule that hits wins (so the three kinds never add up to more than the whole).
// Rules are on the upper-cased owner name. "Org-looking" includes companies; the kinds are only a rough sort.
export const KIND_RULES = [
  ["school", String.raw`\b(?:PTA|PTSA|PTO|BOOSTERS?|SCHOOLS?|ACADEMY|UNIVERSITY|COLLEGE|PARENT[- ]TEACHER)\b`],
  ["church", String.raw`\b(?:CHURCH|CHURCHES|MINISTR(?:Y|IES)|SYNAGOGUE|MOSQUE|PARISH|DIOCESE|CONGREGATION)\b`],
  ["foodBank", String.raw`\b(?:FOOD BANK|FOODBANK|FOOD PANTR(?:Y|IES)|SOUP KITCHEN|MEALS ON WHEELS)\b`],
];
// A separate yes/no (a name can be in a kind AND end like a company): the name ends in INC, LLC, CORP and so on.
export const COMPANY_ENDING = String.raw`[\s,.](?:INC|INCORPORATED|CORP|CORPORATION|LLC|L\.L\.C|LLP|LTD|LIMITED|COMPANY|CO)[.,\s]*$`;

const sqlString = (value) => `'${String(value).replaceAll("'", "''")}'`;
const toCents = (text) => {
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(text));
  if (!m) throw new Error(`Not a dollar amount: ${text}`);
  return BigInt(m[1]) * 100n + BigInt((m[2] ?? "").padEnd(2, "0") || "0");
};
const centsText = (cents) => `${cents / 100n}.${String(cents % 100n).padStart(2, "0")}`;
const money = (cents) => ({ dollars: Number(cents) / 100, cents: centsText(cents) });

// One property can have several owner rows. Each row gets a kind; the property takes the first kind (in rule order) any row has.
function query(parquetPath) {
  const rank = KIND_RULES.map(([kind, re], i) => `WHEN regexp_matches(upper(ownerName), ${sqlString(re)}) THEN ${i + 1}`).join(" ");
  const names = KIND_RULES.map(([kind], i) => `WHEN ${i + 1} THEN ${sqlString(kind)}`).join(" ");
  return `
    CREATE TEMP TABLE props AS
      SELECT id, max(amount) AS amount,
        min(CASE ${rank} ELSE ${KIND_RULES.length + 1} END) AS rank,
        bool_or(regexp_matches(upper(ownerName), ${sqlString(COMPANY_ENDING)})) AS company_ending
      FROM read_parquet(${sqlString(path.resolve(parquetPath))}) WHERE id IS NOT NULL GROUP BY id;
    SELECT CASE rank ${names} ELSE 'other' END AS kind, company_ending,
      count(*)::BIGINT AS properties,
      count(*) FILTER (WHERE amount > 0)::BIGINT AS with_cash,
      coalesce(sum(amount), 0)::VARCHAR AS cash
    FROM props GROUP BY ALL;
  `;
}

export function scaleFromParquet(parquetPath, { duckdb = "duckdb" } = {}) {
  if (!fs.existsSync(parquetPath)) throw new Error("controller_orgs.parquet is missing; cannot write the scale numbers.");
  const run = spawnSync(duckdb, ["-batch", "-bail", "-no-init", "-no-agent", "-jsonlines", ":memory:"], {
    input: query(parquetPath), encoding: "utf8", maxBuffer: 1 << 26,
  });
  if (run.status !== 0) throw new Error("DuckDB could not read controller_orgs.parquet for the scale numbers.");
  const groups = run.stdout.split("\n").filter(Boolean).map((line) => JSON.parse(line));
  const sum = (pick) => groups.filter(pick).reduce((t, g) => ({
    properties: t.properties + Number(g.properties), withCash: t.withCash + Number(g.with_cash), cents: t.cents + toCents(g.cash),
  }), { properties: 0, withCash: 0, cents: 0n });
  const shape = (t) => ({ properties: t.properties, propertiesWithCash: t.withCash, ...money(t.cents) });
  /** @type {Record<string, ReturnType<typeof shape>>} */
  const kinds = {};
  for (const kind of [...KIND_RULES.map(([k]) => k), "other"]) kinds[kind] = shape(sum((g) => g.kind === kind));
  return { orgLooking: shape(sum(() => true)), kinds, endsLikeCompany: shape(sum((g) => g.company_ending === true)) };
}

/** `confirmed` = index.json totals.confirmed (what Owed publishes). Share is whole basis points, so the math is exact. */
export function buildScale(parquetPath, confirmed, options) {
  const found = scaleFromParquet(parquetPath, options);
  const orgCents = toCents(found.orgLooking.cents);
  const provenCents = toCents(confirmed.cents);
  if (!Number.isInteger(confirmed.properties) || confirmed.properties < 0) throw new Error("Confirmed property count is not a whole number.");
  if (provenCents > orgCents) throw new Error("Confirmed total is bigger than all organization-looking cash; something is out of date.");
  const partsCents = Object.values(found.kinds).reduce((t, k) => t + toCents(k.cents), 0n);
  if (partsCents !== orgCents) throw new Error("The kinds do not add up to the organization-looking total.");
  const basisPoints = orgCents === 0n ? 0 : Number((provenCents * 10000n + orgCents / 2n) / orgCents);
  return {
    ...found,
    proven: { properties: confirmed.properties, ...money(provenCents), shareOfDollarsPercent: `${Math.floor(basisPoints / 100)}.${String(basisPoints % 100).padStart(2, "0")}` },
  };
}
