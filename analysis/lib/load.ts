// Reads the IRS file (through the DuckDB command line, already used by the pipeline), the published
// Confirmed organizations (public-data/live/orgs) and, if present, the match output for sensitivity checks.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export type OrgRow = {
  ein: string;
  ntee: string | null;
  subsection: string | null;
  status: string | null;
  ruling: string | null;
  asset: string | null;
  income: string | null;
  filing: string | null;
  /** IRS TAX_PERIOD: month and year (YYYYMM) of the latest return filed, or null when there is none. */
  taxPeriod: string | null;
  /** How many IRS organizations share this exact (letters and digits only) name, itself included. */
  sameNameCount: number;
  /** true/false when the Nov and Dec IRS files could be compared, null otherwise. */
  addressChanged: boolean | null;
  /** Published Confirmed dollars (unpaid, each property once), or null when the org has none. */
  confirmedDollars: number | null;
  /** In the match output's Confirmed tier before the people check (513 orgs). */
  inConfirmedTier: boolean;
  /** Exact name in the IRS file, but the address conflicts; not Confirmed. Never verified. */
  nearMiss: boolean;
};

export type Inputs = {
  irsParquet: string;
  irsCsvNew: string | null;
  irsCsvOld: string | null;
  matchesParquet: string | null;
  liveOrgsDir: string;
};

export type InputFacts = {
  irsParquet: { path: string; sha256: string };
  irsCsvNew: { sha256: string } | null;
  irsCsvOld: { sha256: string } | null;
  matchesParquet: { sha256: string } | null;
  duckdbVersion: string;
  liveOrgFiles: number;
};

function duckdb(sql: string): unknown[] {
  const env = { ...process.env };
  delete env.AI_AGENT; // the agent-mode banner would break the JSON
  delete env.CLAUDECODE;
  const out = execFileSync("duckdb", ["-json", "-c", sql], { encoding: "utf8", maxBuffer: 1 << 30, env });
  const text = out.trim();
  return text ? (JSON.parse(text) as unknown[]) : [];
}

export function sha256File(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;

export function readPublishedConfirmed(dir: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const f of readdirSync(dir)) {
    if (!f.endsWith(".json") || f === "index.json") continue;
    const d = JSON.parse(readFileSync(join(dir, f), "utf8")) as { org: { ein: string }; totalConfirmed: number };
    if (d.totalConfirmed > 0) out.set(d.org.ein, d.totalConfirmed);
  }
  return out;
}

function einSet(sql: string): Set<string> {
  return new Set((duckdb(sql) as { ein: string }[]).map((r) => r.ein));
}

export function loadRows(inp: Inputs): { rows: OrgRow[]; facts: InputFacts } {
  if (!existsSync(inp.irsParquet)) throw new Error(`IRS file not found: ${inp.irsParquet} (set IRS_PARQUET)`);
  const confirmed = readPublishedConfirmed(inp.liveOrgsDir);

  const base = duckdb(`
    select ein, NTEE_CD ntee, SUBSECTION subsection, STATUS status, RULING ruling, ASSET_CD asset,
           INCOME_CD income, FILING_REQ_CD filing, TAX_PERIOD taxPeriod,
           count(*) over (partition by regexp_replace(upper(name), '[^A-Z0-9]', '', 'g')) sameNameCount
    from ${q(inp.irsParquet)}`) as Omit<OrgRow, "addressChanged" | "confirmedDollars" | "inConfirmedTier" | "nearMiss">[];

  let changed: Set<string> | null = null;
  if (inp.irsCsvNew && inp.irsCsvOld && existsSync(inp.irsCsvNew) && existsSync(inp.irsCsvOld)) {
    // "Changed" = street, city or 5-digit ZIP differs between the two IRS monthly files, for an EIN in both.
    changed = einSet(`
      with o as (select * from read_csv(${q(inp.irsCsvOld)}, all_varchar=true)),
           n as (select * from read_csv(${q(inp.irsCsvNew)}, all_varchar=true))
      select n.EIN ein from n join o using (EIN)
      where regexp_matches(n.EIN, '^[0-9]{9}$')
        and (upper(trim(n.STREET)) <> upper(trim(o.STREET)) or upper(trim(n.CITY)) <> upper(trim(o.CITY))
             or substr(n.ZIP, 1, 5) <> substr(o.ZIP, 1, 5))`);
  }
  let oldEins: Set<string> | null = null;
  if (changed && inp.irsCsvOld) oldEins = einSet(`select EIN ein from read_csv(${q(inp.irsCsvOld)}, all_varchar=true)`);

  let tier: Set<string> | null = null;
  let near: Set<string> | null = null;
  if (inp.matchesParquet && existsSync(inp.matchesParquet)) {
    const m = q(inp.matchesParquet);
    tier = einSet(`select distinct ein from ${m} where tier = 'confirmed'`);
    // Exact name, address conflicts only (no ambiguity, no campus/legal-ending/name conflicts), never Confirmed.
    near = einSet(`
      select distinct ein from ${m}
      where tier = 'cant_tell' and nameScore >= 100
        and list_has_any(reasonCodes, ['street_conflict', 'zip_conflict', 'city_conflict'])
        and not list_has_any(reasonCodes, ['ambiguous', 'host_campus_name', 'name_conflict', 'legal_ending_conflict', 'chapter_conflict', 'weak_name'])
        and ein not in (select ein from ${m} where tier = 'confirmed')`);
  }

  // DuckDB does not promise a row order. Sort by EIN so the bootstrap and the model see the same order every run.
  const rows: OrgRow[] = [...base].sort((a, b) => (a.ein < b.ein ? -1 : a.ein > b.ein ? 1 : 0)).map((r) => ({
    ...r,
    addressChanged: changed && oldEins ? (oldEins.has(r.ein) ? changed.has(r.ein) : null) : null,
    confirmedDollars: confirmed.get(r.ein) ?? null,
    inConfirmedTier: tier ? tier.has(r.ein) : false,
    nearMiss: near ? near.has(r.ein) : false,
  }));

  const known = new Set(rows.map((r) => r.ein));
  const missing = [...confirmed.keys()].filter((e) => !known.has(e));
  if (missing.length > 0) throw new Error(`${missing.length} published Confirmed orgs are not in the IRS file`);

  const duckdbVersion = execFileSync("duckdb", ["--version"], { encoding: "utf8", env: { ...process.env, AI_AGENT: "" } }).trim();
  const hash = (p: string | null) => (p && existsSync(p) ? { sha256: sha256File(p) } : null);
  return {
    rows,
    facts: {
      irsParquet: { path: inp.irsParquet.replace(/^.*\/_data\//, "_data/"), sha256: sha256File(inp.irsParquet) },
      irsCsvNew: hash(inp.irsCsvNew),
      irsCsvOld: hash(inp.irsCsvOld),
      matchesParquet: hash(inp.matchesParquet),
      duckdbVersion,
      liveOrgFiles: readdirSync(inp.liveOrgsDir).filter((f) => f.endsWith(".json") && f !== "index.json").length,
    },
  };
}
