// INSIGHTS CLI: published files → insights.json. Prints counts and dollars only, never an owner name.
//   npx --offline tsx pipeline/insights/run.ts [--live public-data/live] [--out <file>] [--prev-ids <file> --prev-date YYYY-MM-DD]
// --live      folder with orgs/, index.json and stats.json (default public-data/live)
// --out       where to write (default <live>/insights.json)
// --prev-ids  text file, one older State PROPERTY_ID per line; fills newSince (needs --prev-date)
// Fails (exit 1) unless totals.cash equals the Confirmed headline in index.json AND stats.json to the cent.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildInsights, type OrgFileLike } from "./build";
import { problemWithName } from "../audit/people.mjs";

const here = new URL(".", import.meta.url).pathname;

/** Small CSV reader: handles "quoted, fields" and "" quotes. Lines that start with # are comments. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const row: string[] = [];
    let field = "";
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (quoted) {
        if (ch === '"' && line[i + 1] === '"') { field += '"'; i++; }
        else if (ch === '"') quoted = false;
        else field += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ",") { row.push(field); field = ""; }
      else field += ch;
    }
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export function loadLabels(csvPath = join(here, "property-types.csv")): Map<string, string> {
  const [header, ...rows] = parseCsv(readFileSync(csvPath, "utf8"));
  const code = header.indexOf("code");
  const label = header.indexOf("label");
  if (code < 0 || label < 0) throw new Error("property-types.csv has no code/label columns.");
  // The PDF text uses non-breaking spaces; plain spaces are shown and searched.
  return new Map(rows.map((r) => [r[code], r[label].replace(/\s+/g, " ").trim()]));
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
}

function main() {
  const live = resolve(arg("live") ?? "public-data/live");
  const out = resolve(arg("out") ?? join(live, "insights.json"));
  const orgsDir = join(live, "orgs");
  if (!existsSync(orgsDir)) { console.error("insights: no published org files found."); process.exit(2); }
  const index = JSON.parse(readFileSync(join(live, "index.json"), "utf8"));
  const orgs: OrgFileLike[] = readdirSync(orgsDir).filter((f) => f.endsWith(".json")).sort()
    .map((f) => JSON.parse(readFileSync(join(orgsDir, f), "utf8")));

  const prevIdsPath = arg("prev-ids");
  const prevDate = arg("prev-date");
  if (prevIdsPath && !prevDate) { console.error("insights: --prev-ids needs --prev-date."); process.exit(2); }
  const prev = prevIdsPath && prevDate
    ? { fileDate: prevDate, propertyIds: new Set(readFileSync(prevIdsPath, "utf8").split(/\r?\n/).filter(Boolean)) }
    : null;

  const { insights, notes } = buildInsights({
    orgs, labels: loadLabels(), fileDate: index.fileDate, irsDate: index.irsDate,
    generatedAt: new Date().toISOString(), nameProblem: problemWithName, prev,
  });

  const indexCents: string = index.totals.confirmed.cents;
  const statsCents: string | undefined = existsSync(join(live, "stats.json"))
    ? JSON.parse(readFileSync(join(live, "stats.json"), "utf8")).scale?.proven?.cents
    : undefined;
  const mine = insights.totals.cash.toFixed(2);
  const problems: string[] = [];
  if (mine !== indexCents) problems.push(`totals.cash ${mine} is not index.json Confirmed ${indexCents}`);
  if (statsCents !== undefined && mine !== statsCents) problems.push(`totals.cash ${mine} is not stats.json Confirmed ${statsCents}`);
  if (insights.totals.properties !== index.totals.confirmed.properties) problems.push("property count differs from index.json");
  if (insights.totals.groups !== index.totals.confirmed.orgsWithCash) problems.push("group count differs from index.json (orgsWithCash)");

  const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
  console.log(`insights: ${insights.totals.groups} groups, ${insights.totals.properties} properties, $${mine} Confirmed (file ${insights.fileDate}, IRS ${insights.irsDate})`);
  console.log(`  property types ${insights.byPropertyType.length}; "other" holders hold ${pct(notes.otherHolderShareOfCash)} of the cash, ${pct(notes.otherHolderShareOfProperties)} of the properties`);
  console.log(`  top holders ${insights.topHolders.length} (${notes.holdersKeptOutOfTopList} person-looking holder names kept out); finder-fee cap: up to $${insights.finderFee.maxFeesAvoided.toFixed(2)} in fees avoided`);
  console.log(`  codes without an official label ${notes.codesWithoutLabel.length}, without Spanish ${notes.codesWithoutSpanish.length}${insights.newSince ? `; newSince: ${insights.newSince.newProperties} properties / ${insights.newSince.newGroups} groups / $${insights.newSince.newCash.toFixed(2)}` : "; newSince: null"}`);
  if (problems.length) { for (const p of problems) console.error(`  FAIL: ${p}`); process.exit(1); }
  writeFileSync(out, `${JSON.stringify(insights, null, 2)}\n`);
  console.log(`  wrote ${out}  PASS`);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(here, "run.ts")) main();
