// DOWNLOAD PACK builder: published org files -> public-data/live/download/{confirmed,likely,groups}.csv + SHA256SUMS.txt.
// Organizations only. Prints counts and dollars only, never a name.
//   npx --offline tsx scripts/download/build.ts [--live public-data/live] [--out <folder>]
// Fails (exit 1) unless: the people check finds 0 problems in every CSV file, and the confirmed.csv / likely.csv cash and row
// counts equal index.json to the cent. Pure functions are exported so tests can run them on made-up rows.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { problemWithName } from "../../pipeline/audit/people.mjs";
import { propertyTypeCode } from "../../pipeline/insights/build";
import { holderKind } from "../../pipeline/insights/kinds";
import { loadLabels, parseCsv } from "../../pipeline/insights/run";

export const PROPERTY_COLUMNS = [
  "state_property_id", "owner_name_in_state_file", "ein", "irs_org_name", "irs_alt_name", "org_city", "org_zip", "county",
  "org_kind", "property_type_code", "property_type_label", "holder_name", "cash_usd", "claim_status", "tier",
  "name_score", "address_score", "match_reasons",
] as const;
export const GROUP_COLUMNS = [
  "ein", "irs_org_name", "irs_alt_name", "org_city", "org_zip", "county", "org_kind",
  "confirmed_properties", "confirmed_cash_usd", "likely_properties", "likely_cash_usd",
] as const;
export const WITHHELD_HOLDER = "(holder name withheld)";

interface PropertyLike {
  id: string; ownerName: string; amount: number | null; type: string; holder: string; claimState: string;
}
interface MatchLike { propertyId: string; tier: string; nameScore: number; addressScore: number; why: string[] }
export interface OrgFile {
  org: { ein: string; name: string; altName: string | null; city: string; zip: string; county: string | null; kind: string };
  properties: PropertyLike[];
  matches: MatchLike[];
}

const toCents = (dollars: number) => Math.round(dollars * 100);
export const centsToText = (cents: number) => `${Math.trunc(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
const tidy = (s: string) => s.replace(/\s+/g, " ").trim();

/** One CSV field: quoted only when it has a comma, quote or line break (a quote inside is doubled). */
export function csvField(value: string | number | null): string {
  const text = value === null ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
export const csvLine = (values: ReadonlyArray<string | number | null>) => values.map(csvField).join(",");

export interface PropertyRow { cells: (string | number | null)[]; cents: number; tier: "confirmed" | "likely"; ein: string; holderWithheld: boolean }
export interface BuildResult {
  confirmed: PropertyRow[];
  likely: PropertyRow[];
  groups: (string | number | null)[][];
  skippedPaid: { confirmed: number; likely: number };
  holdersWithheld: number;
}

/** Rows come only from Confirmed and Likely matches; a paid-out property is left out (the headline never counts it). */
export function buildRows(orgs: OrgFile[], labels: Map<string, string>): BuildResult {
  const confirmed: PropertyRow[] = [];
  const likely: PropertyRow[] = [];
  const groups: (string | number | null)[][] = [];
  const skippedPaid = { confirmed: 0, likely: 0 };
  let holdersWithheld = 0;
  for (const file of [...orgs].sort((a, b) => a.org.ein.localeCompare(b.org.ein))) {
    const { org } = file;
    const byId = new Map(file.properties.map((p) => [p.id, p]));
    const sums = { confirmed: { n: 0, cents: 0 }, likely: { n: 0, cents: 0 } };
    const matches = [...file.matches].filter((m) => m.tier === "confirmed" || m.tier === "likely")
      .sort((a, b) => a.propertyId.localeCompare(b.propertyId));
    for (const m of matches) {
      const p = byId.get(m.propertyId);
      if (!p) throw new Error("a match points at a property that is not in its org file");
      const tier = m.tier as "confirmed" | "likely";
      if (p.claimState === "paid") { skippedPaid[tier] += 1; continue; }
      const cents = toCents(p.amount ?? 0);
      const holder = tidy(p.holder);
      // A holder is a company. If its name still looks like a private person (or has an email/phone), it is withheld.
      const withheld = problemWithName(holder) !== null && holderKind(holder) === "other";
      if (withheld) holdersWithheld += 1;
      const code = propertyTypeCode(p.type);
      const row: PropertyRow = {
        tier, cents, ein: org.ein, holderWithheld: withheld,
        cells: [
          p.id, tidy(p.ownerName), org.ein, tidy(org.name), org.altName ? tidy(org.altName) : null, tidy(org.city), org.zip,
          org.county, org.kind, code, labels.get(code) ?? tidy(p.type.slice(p.type.indexOf(":") + 1)),
          withheld ? WITHHELD_HOLDER : holder, p.amount === null ? null : centsToText(cents), p.claimState, tier,
          m.nameScore, m.addressScore, m.why.join("; "),
        ],
      };
      (tier === "confirmed" ? confirmed : likely).push(row);
      sums[tier].n += 1;
      sums[tier].cents += cents;
    }
    groups.push([
      org.ein, tidy(org.name), org.altName ? tidy(org.altName) : null, tidy(org.city), org.zip, org.county, org.kind,
      sums.confirmed.n, centsToText(sums.confirmed.cents), sums.likely.n, centsToText(sums.likely.cents),
    ]);
  }
  return { confirmed, likely, groups, skippedPaid, holdersWithheld };
}

export const toCsv = (columns: readonly string[], rows: ReadonlyArray<ReadonlyArray<string | number | null>>) =>
  `${[csvLine(columns), ...rows.map(csvLine)].join("\n")}\n`;

const EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
const PHONE = /(^|[^0-9])(?:\+?1[ ./-]*)?(?:\([ ]*[0-9]{3}[ ]*\)|[0-9]{3})[ ./-]*[0-9]{3}[ ./-]*[0-9]{4}([^0-9]|$)/;
const NAME_COLUMNS = new Set(["owner_name_in_state_file", "irs_org_name", "irs_alt_name"]);
// Number-like columns: the State's 10-digit property ids look like phone numbers, so they are never read as text.
const NUMBER_COLUMNS = new Set(["state_property_id", "ein", "org_zip", "cash_usd", "confirmed_cash_usd", "likely_cash_usd",
  "name_score", "address_score", "confirmed_properties", "likely_properties"]);

export interface PeopleCheck { files: number; rows: number; failures: { email: number; phone: number; representative: number; person: number; missingEin: number; badRow: number }; ok: boolean }

/** People check on the CSV text itself (every row, every text field). Counts only. */
export function peopleCheckCsv(csvTexts: string[]): PeopleCheck {
  const failures = { email: 0, phone: 0, representative: 0, person: 0, missingEin: 0, badRow: 0 };
  let rows = 0;
  for (const text of csvTexts) {
    const [header, ...body] = parseCsv(text);
    for (const row of body) {
      rows += 1;
      if (row.length !== header.length) { failures.badRow += 1; continue; }
      header.forEach((col, i) => {
        const value = row[i];
        if (col === "ein" && !/^\d{9}$/.test(value)) failures.missingEin += 1;
        if (NUMBER_COLUMNS.has(col) || !value) return;
        if (EMAIL.test(value)) failures.email += 1;
        else if (PHONE.test(value)) failures.phone += 1;
        if (NAME_COLUMNS.has(col)) {
          const why = problemWithName(value);
          if (why === "representative") failures.representative += 1;
          else if (why === "person") failures.person += 1;
        }
      });
    }
  }
  const failed = Object.values(failures).reduce((a, b) => a + b, 0);
  return { files: csvTexts.length, rows, failures, ok: failed === 0 };
}

export const sha256 = (data: string | Buffer) => createHash("sha256").update(data).digest("hex");

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
}

function main() {
  const live = resolve(arg("live") ?? "public-data/live");
  const out = resolve(arg("out") ?? join(live, "download"));
  const orgsDir = join(live, "orgs");
  if (!existsSync(orgsDir)) { console.error("download: no published org files found."); process.exit(2); }
  const index = JSON.parse(readFileSync(join(live, "index.json"), "utf8"));
  const orgs: OrgFile[] = readdirSync(orgsDir).filter((f) => f.endsWith(".json")).sort()
    .map((f) => JSON.parse(readFileSync(join(orgsDir, f), "utf8")));
  const r = buildRows(orgs, loadLabels());

  const csvs = {
    "confirmed.csv": toCsv(PROPERTY_COLUMNS, r.confirmed.map((x) => x.cells)),
    "groups.csv": toCsv(GROUP_COLUMNS, r.groups),
    "likely.csv": toCsv(PROPERTY_COLUMNS, r.likely.map((x) => x.cells)),
  };
  const sum = (rows: PropertyRow[]) => rows.reduce((s, x) => s + x.cents, 0);
  const problems: string[] = [];
  const confirmedCents = sum(r.confirmed);
  const likelyCents = sum(r.likely);
  if (centsToText(confirmedCents) !== index.totals.confirmed.cents) problems.push(`confirmed.csv adds to ${centsToText(confirmedCents)}, index.json says ${index.totals.confirmed.cents}`);
  if (centsToText(likelyCents) !== index.totals.likely.cents) problems.push(`likely.csv adds to ${centsToText(likelyCents)}, index.json says ${index.totals.likely.cents}`);
  if (r.confirmed.length !== index.totals.confirmed.properties) problems.push("confirmed.csv row count differs from index.json");
  if (r.likely.length !== index.totals.likely.properties) problems.push("likely.csv row count differs from index.json");
  if (r.groups.length !== orgs.length || r.groups.length !== index.orgs.length) problems.push("groups.csv row count differs from the org files / index.json");
  const people = peopleCheckCsv(Object.values(csvs));
  if (!people.ok) problems.push(`people check failed: ${JSON.stringify(people.failures)}`);

  console.log(`download: confirmed ${r.confirmed.length} rows $${centsToText(confirmedCents)} · likely ${r.likely.length} rows $${centsToText(likelyCents)} · groups ${r.groups.length}`);
  console.log(`  people check on the CSV files: ${people.rows} rows, failures ${JSON.stringify(people.failures)}; holder names withheld ${r.holdersWithheld}; paid rows left out ${JSON.stringify(r.skippedPaid)}`);
  if (problems.length) { for (const p of problems) console.error(`  FAIL: ${p}`); process.exit(1); }

  mkdirSync(out, { recursive: true });
  for (const [name, text] of Object.entries(csvs)) writeFileSync(join(out, name), text);
  console.log(`  wrote ${Object.keys(csvs).length} files to ${out}  PASS (SHA256SUMS.txt is written by scripts/download/seal.ts after the docs are in place)`);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) main();
