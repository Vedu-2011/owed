// Every dollar figure in the Global FinTech Devpost text, the paper and the research download docs must equal a number
// that sits in the data files (to the cent), or be on a short list of outside amounts (law limits, the $500 band).
// Adds to tests/docs/gf-devpost.test.ts and gf-paper.test.ts; it checks against the DATA, not against fill.ts.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");
const json = (p: string) => JSON.parse(read(p));
const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Every number in a JSON tree, as "$1,234.50" (and "$1,450" when it has no cents). */
function dollarsIn(node: unknown, out: Set<string>): void {
  if (typeof node === "number" && Number.isFinite(node)) {
    out.add(usd(node));
    if (Number.isInteger(node)) out.add(`$${node.toLocaleString("en-US")}`);
  } else if (typeof node === "string" && /^\d+\.\d{2}$/.test(node)) {
    out.add(usd(Number(node)));
  } else if (Array.isArray(node)) node.forEach((n) => dollarsIn(n, out));
  else if (node && typeof node === "object") Object.values(node).forEach((n) => dollarsIn(n, out));
}

/** One CSV line to fields (handles "quoted, fields" and "" escapes). */
function csvFields(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') quoted = false;
      else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

/** Sum of a money column, added in cents so it is exact. A property row never spans lines in these files. */
function csvSumCents(file: string, column: string, keep: (row: string[], cols: string[]) => boolean = () => true): number {
  const [head, ...rows] = read(file).trim().split("\n");
  const cols = csvFields(head);
  const col = cols.indexOf(column);
  if (col < 0) throw new Error(`no column ${column} in ${file}`);
  return rows.map(csvFields).filter((r) => keep(r, cols)).reduce((s, r) => s + Math.round(Number(r[col]) * 100), 0);
}

/** Amounts that are not from our data: zero, the State's $500 band, the $2,000 / $10,000 law thresholds. */
const OUTSIDE = new Set(["$0", "$0.00", "$500", "$2,000", "$10,000"]);

const MATCHER_TOTAL = "$4,028,162.17";
const HELD_BACK = "$50,914.15";
const sensitivityRows = () => read("bench/sensitivity.csv").trim().split("\n").map(csvFields);

function allowed(): Set<string> {
  const set = new Set<string>(OUTSIDE);
  for (const f of ["public-data/live/insights.json", "public-data/live/pipeline.json", "public-data/live/stats.json"]) dollarsIn(json(f), set);
  const index = json("public-data/live/index.json");
  const ins = json("public-data/live/insights.json");
  dollarsIn(index.totals, set);
  for (const o of index.orgs) dollarsIn(o.totalConfirmed, set);
  set.add(usd(Math.floor(ins.totals.cash * 10) / 100)); // the 10% finder ceiling
  for (const [f, c] of [["confirmed.csv", "cash_usd"], ["likely.csv", "cash_usd"]]) set.add(usd(csvSumCents(`public-data/live/download/${f}`, c) / 100));

  // Confirmed money with a claim already started, and the rest, from the claim_status column of the public CSV.
  const started = csvSumCents("public-data/live/download/confirmed.csv", "cash_usd", (row, cols) => row[cols.indexOf("claim_status")] === "pending");
  set.add(usd(started / 100));
  set.add(usd((csvSumCents("public-data/live/download/confirmed.csv", "cash_usd") - started) / 100));

  // Group-size sums quoted in the paper, from the same per-group totals.
  const amounts: number[] = index.orgs.map((o: { totalConfirmed: number }) => o.totalConfirmed).filter((x: number) => x > 0);
  const sumCents = (xs: number[]) => xs.reduce((s, x) => s + Math.round(x * 100), 0) / 100;
  set.add(usd(sumCents(amounts.filter((x) => x < 2000))));
  set.add(usd(sumCents(amounts.filter((x) => x >= 10000))));
  set.add(usd(sumCents(amounts.filter((x) => x >= 50000))));

  // The video example (Somis church): the 10% cap rounded down in cents, what the group keeps, the 25% ask, the overage.
  const exCents = Math.round(json("public-data/live/orgs/770039617.json").totalConfirmed * 100);
  const cap = Math.floor(exCents / 10);
  const ask = Math.floor(exCents / 4);
  for (const c of [cap, exCents - cap, ask, ask - cap]) set.add(usd(c / 100));
  set.add(`$${Math.floor(ins.totals.cash).toLocaleString("en-US")}`); // "$3,977,248" without cents

  // The skew line: the biggest group and the rest, in whole dollars (fill.ts).
  const topCash = Math.max(...index.orgs.map((o: { totalConfirmed: number }) => o.totalConfirmed));
  set.add("$" + Math.round(topCash).toLocaleString("en-US"));
  set.add("$" + Math.round(index.totals.confirmed.dollars - topCash).toLocaleString("en-US"));

  // The tagline's rounded headline ("$3.98M"): the Confirmed total in millions, 2 places.
  set.add(`$${(index.totals.confirmed.dollars / 1e6).toFixed(2)}`);

  // Oklahoma Confirmed total (video script v3 clip 07), from its own data file.
  dollarsIn(json("public-data/live/ok/index.json").totals.confirmed, set);

  // Matcher total before the people check held 24 Confirmed properties back (published + held back); checked below.
  set.add(MATCHER_TOTAL);
  set.add(HELD_BACK);

  // Sensitivity table (docs/VALIDATION.md section 4): every cash figure in bench/sensitivity.csv.
  for (const r of sensitivityRows()) if (/^\d+(\.\d+)?$/.test(r[2])) set.add(usd(Number(r[2])));
  return set;
}

/** The why line's one outside amount: the Controller's words, exactly as docs/SOURCES.md quotes them. */
const STATE_TOTAL = read("docs/SOURCES.md").match(/“(more than \$\d+ billion) in unclaimed property/)?.[1] ?? "(no State total quoted)";

/** The closest other project's total, rounded from its README figure as docs/SOURCES.md records it. */
const PEER_DOLLARS = read("docs/SOURCES.md").match(/ca-unclaimed-nonprofits\][^\n]*?groups, \$([\d,]+), State file/)?.[1] ?? "0";
const PEER_TOTAL = "$" + (Number(PEER_DOLLARS.replace(/,/g, "")) / 1e6).toFixed(1) + " million";
const figuresIn = (text: string) => text.replaceAll(STATE_TOTAL, "").replaceAll(PEER_TOTAL, "").match(/\$\d{1,3}(?:,\d{3})*(?:\.\d{2})?/g) ?? [];

describe("dollar figures in the story docs equal the data files", () => {
  const ok = allowed();
  const docs = ["docs/gf/DEVPOST.md", "docs/gf/DEVPOST-PASTE.md", "docs/gf/PAPER.md", "docs/gf/SCRIPT.md"];
  for (const f of docs) {
    it(`${f}: no dollar figure that is not in a data file`, () => {
      const stray = [...new Set(figuresIn(read(f)).filter((d) => !ok.has(d)))];
      expect(stray).toEqual([]);
    });
  }
  it("the headline is the Confirmed total in index.json, to the cent, in Devpost and the paper", () => {
    const head = usd(json("public-data/live/index.json").totals.confirmed.dollars);
    for (const f of ["docs/gf/DEVPOST.md", "docs/gf/PAPER.md"]) expect(read(f)).toContain(head);
  });
  it("the data files and the docs hold the Dec 16 numbers, not the Dec 2 ones", () => {
    expect(json("public-data/live/index.json").totals.confirmed.dollars).not.toBe(3674775.5);
    for (const f of docs) expect(read(f)).not.toContain("$3,674,775");
  });
});

describe("the matcher total and the sensitivity table agree with the data files", () => {
  const cents = (s: string) => Math.round(Number(s.replace(/[$,]/g, "")) * 100);
  it("published + held back equals the matcher's total, to the cent", () => {
    const published = Math.round(json("public-data/live/index.json").totals.confirmed.dollars * 100);
    expect(published + cents(HELD_BACK)).toBe(cents(MATCHER_TOTAL));
  });
  it("sensitivity.csv 'today' row equals the index headline and the Likely add-on equals the Likely total", () => {
    const idx = json("public-data/live/index.json").totals;
    const rows = sensitivityRows();
    const today = rows.find((r) => r[0] === "today");
    expect(Math.round(Number(today?.[2]) * 100)).toBe(Math.round(idx.confirmed.dollars * 100));
    const likely = rows.find((r) => r[0].includes("add the Likely tier"));
    expect(Math.round(Number(likely?.[2]) * 100) - Math.round(idx.confirmed.dollars * 100)).toBe(Math.round(idx.likely.dollars * 100));
  });
  it("'without the largest 1 property' equals the headline minus the top property in insights.json", () => {
    const ins = json("public-data/live/insights.json");
    const row = sensitivityRows().find((r) => r[0].includes("without the largest 1 property"));
    const top = Math.max(...ins.byPropertyType.map((t: { cash: number }) => t.cash));
    expect(Math.round(Number(row?.[2]) * 100)).toBe(Math.round((ins.totals.cash - top) * 100));
  });
});

describe("dollar figures in the research download pack equal the data files", () => {
  const ok = allowed();
  const docFiles = readdirSync(path.join(ROOT, "public-data/live/download")).filter((f) => f.endsWith(".md") || f.endsWith(".cff"));
  it("the pack has documents to check", () => expect(docFiles.length).toBeGreaterThan(0));
  for (const f of docFiles) {
    it(`download/${f}: no dollar figure that is not in a data file`, () => {
      const stray = [...new Set(figuresIn(read(`public-data/live/download/${f}`)).filter((d) => !ok.has(d)))];
      expect(stray).toEqual([]);
    });
  }
  it("confirmed.csv and groups.csv add up to the index total, to the cent", () => {
    const cents = Math.round(json("public-data/live/index.json").totals.confirmed.dollars * 100);
    expect(csvSumCents("public-data/live/download/confirmed.csv", "cash_usd")).toBe(cents);
    expect(csvSumCents("public-data/live/download/groups.csv", "confirmed_cash_usd")).toBe(cents);
  });
});
