// Owed vs a plain name search, same data (gf6 job 170, Dec 22, 2026). One command:
//   npx tsx analysis/baseline/run.ts
// Reads the same inputs Owed's matcher used for the published numbers (run e3eea5f42495: State Controller file of
// 2026-12-16, IRS California file of 2026-12-07), the published Confirmed groups (public-data/live/orgs), Owed's own
// match output and the earlier blind labels. Writes analysis/baseline/results.json and analysis/baseline/REPORT.md.
// Only aggregates and already-published names leave this script. Paths can be set with the env vars below.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { comparePart1, comparePart2, type ConfirmedGroup, type IrsOrg, type Label, type OwedMatch, type StateRow, type WholeFile } from "./compare";
import { createCandidateIndex } from "../../engine/block";
import { decide } from "../../engine/decide";
import { plainKey as plainKeyOf } from "./normalize";
import { renderReport, type BaselineOut } from "./report";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const gf = `${process.env.HOME}/Hackathons/_data/owed/gf`;
const run = process.env.RUN_DIR ?? join(gf, "gf2/rerun-dec16");
const paths = {
  controller: process.env.CONTROLLER_PARQUET ?? join(run, "parquet/controller_orgs.parquet"),
  irs: process.env.IRS_PARQUET ?? join(run, "parquet/irs_ca_orgs.parquet"),
  matches: process.env.MATCHES_PARQUET ?? join(run, "match/matches.parquet"),
  rawDir: process.env.RAW_DIR ?? join(gf, "gf2/run-dec16/raw"),
  recall: process.env.RECALL_DIR ?? join(gf, "gf2/recall"),
  variant: process.env.VARIANT_DIR ?? join(gf, "gf6"),
  orgs: join(root, "public-data/live/orgs"),
};

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
function duckdb<T>(sql: string): T[] {
  const env = { ...process.env };
  delete env.AI_AGENT;
  delete env.CLAUDECODE;
  const out = execFileSync("duckdb", ["-no-agent", "-json", "-c", sql], { encoding: "utf8", maxBuffer: 1 << 30, env }).trim();
  return out ? (JSON.parse(out) as T[]) : [];
}

function readConfirmed(): { groups: ConfirmedGroup[]; published: Map<string, string> } {
  const groups: ConfirmedGroup[] = [];
  const published = new Map<string, string>();
  for (const f of readdirSync(paths.orgs).filter((x) => x.endsWith(".json") && x !== "index.json").sort()) {
    const d = JSON.parse(readFileSync(join(paths.orgs, f), "utf8")) as {
      org: { ein: string; name: string; altName: string | null }; totalConfirmed: number;
      properties: { id: string; ownerName: string; amount: number | null; claimState: string }[];
      matches: { propertyId: string; tier: string; ein: string }[];
    };
    const ids = new Set(d.matches.filter((m) => m.tier === "confirmed" && m.ein === d.org.ein).map((m) => m.propertyId));
    for (const id of ids) published.set(id, d.org.ein);
    if (!(d.totalConfirmed > 0)) continue;
    const properties = d.properties
      .filter((p) => ids.has(p.id) && p.amount !== null && p.claimState !== "paid")
      .map((p) => ({ id: p.id, ownerName: p.ownerName, amount: p.amount as number }));
    groups.push({ ein: d.org.ein, name: d.org.name, altName: d.org.altName, properties });
  }
  return { groups, published };
}

function readLabels(propertyOfOwnerRow: Map<number, string>): Map<string, Label> {
  const out = new Map<string, Label>();
  const both = (dir: string): Map<string, Label> => {
    const read = (side: string) => Object.assign({}, ...readdirSync(join(dir, side)).filter((f) => f.startsWith("labels-"))
      .map((f) => JSON.parse(readFileSync(join(dir, side, f), "utf8")))) as Record<string, Label>;
    const a = read("blind-a"), b = read("blind-b");
    // Same rule as the earlier studies: a real match only when BOTH reviewers said "same".
    return new Map(Object.keys(a).map((id) => [id, a[id] === b[id] ? a[id] : "cant_tell"]));
  };
  if (existsSync(join(paths.recall, "key.json"))) {
    const key = JSON.parse(readFileSync(join(paths.recall, "key.json"), "utf8")) as { pairs: { id: string; pair: { oid: number; ein: string } }[] };
    const lab = both(paths.recall);
    for (const p of key.pairs) {
      const pid = propertyOfOwnerRow.get(p.pair.oid);
      const l = lab.get(p.id);
      if (pid && l) out.set(`${pid}|${p.pair.ein}`, l);
    }
  }
  if (existsSync(join(paths.variant, "key.json"))) {
    const key = JSON.parse(readFileSync(join(paths.variant, "key.json"), "utf8")) as { pairs: { id: string; pair: { pid: string; ein: string } }[] };
    const lab = both(paths.variant);
    // Both studies use the same rule (both reviewers agree, else can't tell); a pair in both sets keeps the later label.
    for (const p of key.pairs) {
      const l = lab.get(p.id);
      if (l) out.set(`${p.pair.pid}|${p.pair.ein}`, l);
    }
  }
  return out;
}

// The same plain key in SQL, for the whole-file check. tests/analysis/baseline.test.ts pins the TypeScript version;
// main() checks the two agree on every State row Owed reads.
const SQL_KEY = `create macro pk(s) as trim(regexp_replace(regexp_replace(regexp_replace(upper(coalesce(s, '')), '\\s+', ' ', 'g'), '[^A-Z0-9 ]', '', 'g'), ' +', ' ', 'g'));`;

/** Rows in the full State file whose owner name is exactly an IRS legal name but that Owed's first screen never reads. */
function wholeFileCheck(): WholeFile {
  const csvs = readdirSync(paths.rawDir).filter((f) => /^From_500_To_Beyond_\d_of_4\.csv$/.test(f)).sort().map((f) => q(join(paths.rawDir, f)));
  if (csvs.length !== 4) throw new Error(`expected the 4 State CSV parts in ${paths.rawDir}`);
  const [r] = duckdb<{ rows: number; in_rows: number; o_rows: number; o_props: number; o_unpaid: number; o_cash: number | null; o_shared: number; o_same: number; o_same_cash: number | null }>(`
    SET memory_limit = '2GB'; ${SQL_KEY}
    create temp table k as select pk(name) k, count(*) n, upper(trim(any_value(city))) icity from ${q(paths.irs)} where pk(name) <> '' group by 1;
    create temp table ids as select distinct id from ${q(paths.controller)};
    create temp table raw as select trim(PROPERTY_ID) id, pk(OWNER_NAME) k,
      try_cast(trim(CASH_REPORTED) as decimal(24,2)) cash, upper(trim(OWNER_CITY)) ocity, try_cast(trim(NUMBER_OF_PAID_CLAIMS) as bigint) paid
      from read_csv([${csvs.join(", ")}], all_varchar=true, header=true);
    create temp table o as select raw.*, k.n, k.icity from raw join k using (k) where id not in (select id from ids);
    -- One line per property: unpaid = no paid claim on any row and one readable cash amount > 0 on every row.
    create temp table op as select id, max(n) n, bool_or(coalesce(paid, 0) > 0) any_paid, bool_or(n = 1 and ocity = icity and ocity <> '') same_city,
      min(cash) cash, count(distinct cash) = 1 and count(cash) = count(*) one_cash from o group by id;
    select (select count(*) from raw) rows,
      (select count(*) from ${q(paths.controller)} c join k on k.k = pk(c.ownerName)) in_rows,
      (select count(*) from o) o_rows, (select count(*) from op) o_props,
      (select count(*) from op where not any_paid and one_cash and cash > 0) o_unpaid,
      (select sum(cash)::double from op where not any_paid and one_cash and cash > 0) o_cash,
      (select count(*) from op where n > 1) o_shared,
      (select count(*) from op where not any_paid and one_cash and cash > 0 and same_city) o_same,
      (select sum(cash)::double from op where not any_paid and one_cash and cash > 0 and same_city) o_same_cash;`);
  return {
    rows: r.rows, sqlHitRowsInOwedInput: r.in_rows,
    outside: { rows: r.o_rows, properties: r.o_props, unpaidProperties: r.o_unpaid, unpaidReportedCash: Math.round((r.o_cash ?? 0) * 100) / 100, sharedNameProperties: r.o_shared,
      unpaidOneGroupSameCity: r.o_same, unpaidOneGroupSameCityCash: Math.round((r.o_same_cash ?? 0) * 100) / 100 },
  };
}

function main() {
  for (const p of [paths.controller, paths.irs, paths.matches]) if (!existsSync(p)) throw new Error(`input not found: ${p}`);
  const stats = JSON.parse(readFileSync(join(root, "public-data/live/stats.json"), "utf8")) as { fileDate: string; irsDate: string };
  const index = JSON.parse(readFileSync(join(root, "public-data/live/index.json"), "utf8")) as { totals: { confirmed: { cents: string; orgsWithCash: number; properties: number } } };

  const { groups, published } = readConfirmed();
  const part1 = comparePart1(groups);
  // Owed's headline counts every published Confirmed property (782); the table counts only those with a cash amount in a
  // group with Confirmed dollars (772). The rest carry $0. Both counts are written out so nobody reads them as a mismatch.
  if (published.size !== index.totals.confirmed.properties) throw new Error(`published properties ${published.size} != index ${index.totals.confirmed.properties}`);
  if (part1.groups !== index.totals.confirmed.orgsWithCash) throw new Error(`groups ${part1.groups} != published ${index.totals.confirmed.orgsWithCash}`);
  if (part1.dollars.toFixed(2) !== index.totals.confirmed.cents) throw new Error(`dollars ${part1.dollars} != published ${index.totals.confirmed.cents}`);

  const stateRows = duckdb<StateRow>(`select id, ownerName, ownerCity, ownerZip, ownerStreet, amount::double amount, claimState from ${q(paths.controller)}`);
  // Same organization fields the production matcher feeds the engine (scripts/match/prepare.ts).
  const irs = duckdb<IrsOrg & { street: string; city: string; zip: string; statusWarning: boolean }>(
    `select ein, name, altName, coalesce(street, '') street, coalesce(city, '') city, coalesce(zip, '') zip, coalesce(STATUS <> '01', true) statusWarning from ${q(paths.irs)} where STATE = 'CA'`);
  const matches = duckdb<OwedMatch & { ownerRow: number }>(`select propertyId, ownerRow, ein, tier, reasonCodes from ${q(paths.matches)} where ein is not null`);
  const labels = readLabels(new Map(matches.map((m) => [m.ownerRow, m.propertyId])));
  const candidateIndex = createCandidateIndex(irs);
  const decided = new Map<string, ReturnType<typeof decide>>();
  const verdict = (row: StateRow, ein: string): string[] | null => {
    const key = `${row.id}|${row.ownerName}`;
    if (!decided.has(key)) decided.set(key, decide({ id: row.id, ownerName: row.ownerName ?? "", ownerCity: row.ownerCity, ownerZip: row.ownerZip ?? null, ownerStreet: row.ownerStreet ?? null }, candidateIndex));
    return decided.get(key)!.candidates.find((c) => c.ein === ein)?.reasonCodes ?? null;
  };
  const part2 = comparePart2({ stateRows, irs, matches, published, labels, verdict });

  // Check that re-scoring here agrees with the saved production output for the same properties.
  const saved = new Map(matches.map((m) => [m.propertyId, m]));
  const rescored = [...decided.entries()].map(([key, d]) => ({ id: key.split("|")[0], d })).filter(({ id }) => saved.has(id));
  const rescore = {
    properties: rescored.length,
    sameTier: rescored.filter(({ id, d }) => saved.get(id)!.tier === d.tier).length,
    sameBestGroup: rescored.filter(({ id, d }) => saved.get(id)!.ein === d.best?.ein).length,
  };

  const whole = wholeFileCheck();
  const tsHitRows = stateRows.filter((r) => irsKeys(irs).has(plainKeyOf(r.ownerName))).length;
  if (tsHitRows !== whole.sqlHitRowsInOwedInput) throw new Error(`SQL and TypeScript plain keys disagree: ${whole.sqlHitRowsInOwedInput} vs ${tsHitRows}`);

  const keyCounts = irs.reduce((m, o) => { const k = plainKeyOf(o.name); return k ? m.set(k, (m.get(k) ?? 0) + 1) : m; }, new Map<string, number>());
  const mostShared = [...keyCounts.entries()].reduce((a, b) => (b[1] > a[1] ? b : a), ["", 0] as [string, number]);
  const out: BaselineOut = {
    by: "analysis/baseline/run.ts", fileDate: stats.fileDate, irsDate: stats.irsDate,
    inputs: { stateRowsOwedReads: stateRows.length, stateRowsWholeFile: whole.rows, irsOrgs: irs.length, labelledPairs: labels.size },
    rule: "IRS legal name, uppercased, punctuation stripped, spaces collapsed; exact match to the State owner name; city ignored",
    part1, publishedProperties: { published: published.size, withCash: part1.properties, withoutCash: published.size - part1.properties }, part2, wholeFile: whole, rescore,
    mostSharedLegalName: { name: mostShared[0], irsOrgs: mostShared[1] },
  };
  writeFileSync(join(root, "analysis/baseline/results.json"), `${JSON.stringify(out, null, 2)}\n`);
  writeFileSync(join(root, "analysis/baseline/REPORT.md"), renderReport(out));
  process.stdout.write(`${JSON.stringify({ part1: { ...part1, examples: undefined }, part2, whole, rescore }, null, 2)}\n`);
}

let irsKeyCache: Set<string> | null = null;
function irsKeys(irs: readonly IrsOrg[]): Set<string> {
  irsKeyCache ??= new Set(irs.map((o) => plainKeyOf(o.name)).filter(Boolean));
  return irsKeyCache;
}

main();
