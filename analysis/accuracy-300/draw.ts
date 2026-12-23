// Accuracy-300 (gf6 job 240): a blind precision check on 300 Confirmed matches from the Dec 16 State file.
// Same base as scripts/pairs/export-fresh-gf.ts (seeded draw of Confirmed pairs from matches.parquet). The Dec 16 file has
// only 522 distinct Confirmed pairs and earlier checks showed 374 of them, so the draw takes ALL never-shown pairs first
// and fills the rest of the 300 with a seeded random draw of earlier-shown pairs (see drawPairs). Difference, asked for by the job: reviewers also see both street
// addresses, not only city and ZIP. No score, tier, reason or dollar amount reaches the reviewers.
//   DATA_DIR=<run folder with match/>  OLD_ROOT=<~/Hackathons/_data/owed>  OUT_DIR=<private scratch>  npx tsx analysis/accuracy-300/draw.ts
// Writes OUT_DIR/to-label-1.json + to-label-2.json (blind halves, 150 each) and OUT_DIR/key.json (private: ids, amounts, why).
// Seeds are written here BEFORE any label exists. Names are never printed.
import { existsSync, lstatSync, readdirSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import type { OrganizationInput, OwnerInput } from "../../engine/inputs";
import { duckRows, sqlText } from "../../scripts/match/duck";
import { shuffle } from "../../scripts/pairs/export-pairs";
import { bandOf } from "./bands";

export const DRAW_SEED = 20261224;
export const ORDER_SEED = 20261225;
export const WANT = 300;
export const HALF = 150;

export type Candidate = {
  propertyId: string; ownerRow: number; ein: string; tier: string;
  nameScore: number; addressScore: number; why: string[]; reasonCodes: string[];
};
type OldPair = { owner: { name: string; city: string | null; zip: string | null }; org: { id: string } };

const clean = (v: string | null | undefined) => (v ?? "").trim().toUpperCase();
/** Same key as export-fresh-gf.ts visibleKey (name, city, ZIP, EIN). */
export const visibleKey = (name: string, city: string | null, zip: string | null, ein: string) =>
  JSON.stringify([name, city ?? "", zip ?? "", ein]);
/** Looser key: same owner name and same EIN, whatever the place. Used to exclude even more. */
export const nameEinKey = (name: string, ein: string) => JSON.stringify([clean(name), ein]);

export type Picked<C> = C & { key: string; fresh: boolean };

/**
 * Pure: seeded draw of distinct Confirmed pairs (one per owner name + EIN).
 * Part 1 = EVERY pair no earlier blind check showed (on the Dec 16 file there are only 148, so this is a census of them).
 * Part 2 = the rest of the 300, a seeded simple random draw from pairs an earlier check showed (re-labelled blind,
 * now with street addresses). Each part is shuffled with the same seed; the caller shuffles the final order again.
 */
export function drawPairs<C extends Candidate>(
  candidates: readonly C[],
  keysOf: (c: C) => { visible: string; nameEin: string } | null,
  oldVisible: ReadonlySet<string>,
  oldNameEin: ReadonlySet<string>,
  want = WANT,
): Picked<C>[] {
  const pool = candidates.filter((c) => c.tier === "confirmed").sort((a, b) => a.propertyId.localeCompare(b.propertyId));
  const seen = new Set<string>();
  const fresh: Picked<C>[] = [];
  const used: Picked<C>[] = [];
  for (const c of shuffle(pool, DRAW_SEED)) {
    const keys = keysOf(c);
    if (keys === null || seen.has(keys.nameEin)) continue;
    seen.add(keys.nameEin);
    const isOld = oldVisible.has(keys.visible) || oldNameEin.has(keys.nameEin);
    (isOld ? used : fresh).push({ ...c, key: keys.nameEin, fresh: !isOld });
  }
  const freshTaken = fresh.slice(0, want);
  return [...freshTaken, ...used.slice(0, want - freshTaken.length)];
}

/** Every earlier blind label file (all CA checks). Oklahoma, practice and sample files are not CA pairs. */
export function oldLabelFiles(root: string): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      const info = lstatSync(path);
      if (info.isSymbolicLink()) continue;
      if (info.isDirectory()) {
        if (["node_modules", "_practice", "ok", "accuracy-300"].includes(name)) continue;
        walk(path);
      } else if (/to-label.*\.json$/.test(name) && !name.endsWith(".sample.json")) out.push(path);
    }
  };
  walk(root);
  return out.sort();
}

const text = (v: string | null | undefined) => (v && v.trim() ? v.trim() : null);

export function toBlindPair(id: string, owner: OwnerInput, org: OrganizationInput) {
  return {
    id,
    owner: { name: owner.ownerName, street: text(owner.ownerStreet), city: text(owner.ownerCity), zip: text(owner.ownerZip) },
    org: { ein: org.ein, name: org.name, sortName: text(org.altName), street: text(org.street), city: text(org.city), zip: text(org.zip) },
  };
}

export function assertBlind(pairs: readonly unknown[]) {
  const json = JSON.stringify(pairs);
  if (/"(?:score|nameScore|addressScore|tier|band|margin|reasonCodes|why|amount|cents|cash|propertyId)"/i.test(json)) {
    throw new Error("A blind file contains a score, tier, reason or amount key.");
  }
}

async function main() {
  const root = process.env.DATA_DIR;
  const oldRoot = process.env.OLD_ROOT;
  const outDir = process.env.OUT_DIR;
  for (const [n, v] of [["DATA_DIR", root], ["OLD_ROOT", oldRoot], ["OUT_DIR", outDir]] as const) {
    if (!v || !isAbsolute(v)) throw new Error(`Point ${n} at an absolute local folder.`);
  }
  const keyFile = join(outDir!, "key.json");
  if (existsSync(keyFile)) throw new Error("A draw already exists. Not drawing again.");

  const match = join(root!, "match");
  const { run } = JSON.parse(await readFile(join(match, "stats.json"), "utf8"));
  if (!/^[0-9a-f]{64}$/.test(run)) throw new Error("Unrecognized match run.");
  const database = join(match, run, "blocks.duckdb");

  const candidates: Candidate[] = [];
  for await (const row of duckRows<Candidate>(
    `SELECT propertyId, ownerRow, ein, tier, nameScore, addressScore, why, reasonCodes FROM read_parquet(${sqlText(join(match, "matches.parquet"))}) WHERE tier = 'confirmed';`)) {
    candidates.push(row);
  }
  const amounts = new Map<string, number>();
  for await (const row of duckRows<{ id: string; amount: number }>(
    `SELECT id, any_value(amount)::DOUBLE amount FROM read_parquet(${sqlText(join(root!, "parquet", "controller_orgs.parquet"))}) WHERE id IN (${candidates.map((c) => sqlText(c.propertyId)).join(",")}) GROUP BY id;`)) {
    amounts.set(row.id, row.amount);
  }

  const owners = new Map<number, OwnerInput>();
  const orgs = new Map<string, OrganizationInput>();
  for await (const row of duckRows<{ row_id: number; input: OwnerInput }>(
    `SELECT row_id, input FROM owners WHERE row_id IN (${[...new Set(candidates.map((c) => c.ownerRow))].join(",")});`, database)) owners.set(row.row_id, row.input);
  const eins = [...new Set(candidates.map((c) => c.ein))];
  if (!eins.every((ein) => /^\d{9}$/.test(ein))) throw new Error("Unexpected EIN shape.");
  for await (const row of duckRows<{ input: OrganizationInput }>(
    `SELECT input FROM organizations WHERE input->>'ein' IN (${eins.map((e) => `'${e}'`).join(",")});`, database)) orgs.set(row.input.ein, row.input);

  const oldVisible = new Set<string>();
  const oldNameEin = new Set<string>();
  const files = oldLabelFiles(oldRoot!);
  let oldPairs = 0;
  for (const f of files) {
    const parsed = JSON.parse(await readFile(f, "utf8")) as { pairs?: OldPair[] };
    for (const p of parsed.pairs ?? []) {
      if (!p?.owner?.name || !p?.org?.id) continue;
      oldVisible.add(visibleKey(p.owner.name, p.owner.city, p.owner.zip, p.org.id));
      oldNameEin.add(nameEinKey(p.owner.name, p.org.id));
      oldPairs++;
    }
  }

  const keysOf = (c: Candidate) => {
    const o = owners.get(c.ownerRow);
    if (!o || !orgs.has(c.ein)) return null;
    return { visible: visibleKey(o.ownerName, o.ownerCity, o.ownerZip, c.ein), nameEin: nameEinKey(o.ownerName, c.ein) };
  };
  // Every Confirmed row of the same owner name + EIN is one "pair" (one match a person sees): count its rows and dollars.
  const pairTotals = new Map<string, { rows: number; dollars: number }>();
  for (const c of candidates) {
    const k = keysOf(c);
    if (!k) continue;
    const t = pairTotals.get(k.nameEin) ?? { rows: 0, dollars: 0 };
    pairTotals.set(k.nameEin, { rows: t.rows + 1, dollars: t.dollars + (amounts.get(c.propertyId) ?? 0) });
  }
  const picks = drawPairs(candidates, keysOf, oldVisible, oldNameEin);
  if (picks.length < WANT) throw new Error(`Only ${picks.length} distinct Confirmed pairs exist.`);
  const freshCount = picks.filter((p) => p.fresh).length;

  const ordered = shuffle(picks, ORDER_SEED).map((p, i) => ({ ...p, id: `A${String(i + 1).padStart(3, "0")}` }));
  const blind = ordered.map((p) => toBlindPair(p.id, owners.get(p.ownerRow)!, orgs.get(p.ein)!));
  assertBlind(blind);

  await mkdir(outDir!, { recursive: true, mode: 0o700 });
  const halves = [blind.slice(0, HALF), blind.slice(HALF)];
  for (const [i, pairs] of halves.entries()) {
    await writeFile(join(outDir!, `to-label-${i + 1}.json`), JSON.stringify({ version: 1, pairs }, null, 1) + "\n", { mode: 0o600, flag: "wx" });
  }
  await writeFile(keyFile, JSON.stringify({
    version: 1, run, seeds: { draw: DRAW_SEED, order: ORDER_SEED }, drawnAt: new Date().toISOString(),
    confirmedRows: candidates.length, distinctPairs: pairTotals.size, freshPairs: freshCount, earlierFiles: files.length, earlierPairs: oldPairs,
    pairs: ordered.map(({ id, key, fresh, propertyId, ownerRow, ein, nameScore, addressScore, why, reasonCodes }) => {
      const total = pairTotals.get(key)!;
      const dollars = Math.round(total.dollars * 100) / 100;
      return { id, fresh, propertyId, ownerRow, ein, nameScore, addressScore, why, reasonCodes, rows: total.rows, dollars, band: bandOf(dollars) };
    }),
  }, null, 1) + "\n", { mode: 0o600, flag: "wx" });
  console.log(JSON.stringify({ pairs: ordered.length, confirmedRows: candidates.length, distinctPairs: pairTotals.size, freshPairs: freshCount, earlierFiles: files.length, earlierPairs: oldPairs }));
}

if (process.argv[1]?.endsWith("draw.ts")) {
  main().catch((error) => {
    console.error(`Draw failed: ${error instanceof Error ? error.message : "unexpected error"}`);
    process.exitCode = 1;
  });
}
