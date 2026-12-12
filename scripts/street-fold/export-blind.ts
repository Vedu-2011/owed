// Street fold (job KK) blind check: the newly Confirmed pairs, for two blind reviewers.
// Reads DATA_DIR/bench-private/street-fold-moved.json (made by compare.mjs). Writes, in DATA_DIR only:
//   bench/street-fold-to-label.json         same record view as job AA (name, city, ZIP only; no score, tier, street)
//   bench/street-fold-to-label-street.json  the same pairs plus both street lines (the extra, stricter view)
//   bench-private/street-fold-key.json      pair id -> property id + the seed
// More than 120 new pairs -> a random 120 with SEED (written here before any label exists).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { shuffle } from "../pairs/export-pairs";

export const SEED = 20261211;
export const MAX_PAIRS = 120;

type Moved = {
  id: string; new_tier: string; old_tier: string; ein: string; old_ein: string | null;
  oname: string; ostreet: string | null; ocity: string | null; ozip: string | null;
  iname: string; ialt: string | null; istreet: string | null; icity: string | null; izip: string | null;
};

export function newlyConfirmed(moved: readonly Moved[]): Moved[] {
  return moved.filter((m) => m.new_tier === "confirmed" && (m.old_tier !== "confirmed" || m.old_ein !== m.ein));
}

export function draw(pairs: readonly Moved[]): Moved[] {
  const sorted = [...pairs].sort((a, b) => a.id.localeCompare(b.id));
  return shuffle(sorted, SEED).slice(0, MAX_PAIRS);
}

const text = (v: string | null) => v ?? "";

async function main() {
  const root = process.env.DATA_DIR;
  if (!root || !isAbsolute(root)) throw new Error("Point DATA_DIR at an absolute local data folder.");
  const { moved } = JSON.parse(await readFile(join(root, "bench-private", "street-fold-moved.json"), "utf8")) as { moved: Moved[] };
  const fresh = newlyConfirmed(moved);
  const picked = draw(fresh);
  const rows = picked.map((m, i) => ({ id: `K${String(i + 1).padStart(3, "0")}`, m }));
  const base = (id: string, m: Moved) => ({
    id,
    owner: { name: m.oname, city: text(m.ocity), zip: text(m.ozip) },
    org: { id: m.ein, name: m.iname, sortName: m.ialt, city: text(m.icity), zip: text(m.izip) },
  });
  const plain = { version: 1, madeUp: false, pairs: rows.map(({ id, m }) => base(id, m)) };
  const withStreet = {
    version: 1, madeUp: false,
    pairs: rows.map(({ id, m }) => {
      const b = base(id, m);
      return { ...b, owner: { ...b.owner, street: text(m.ostreet) }, org: { ...b.org, street: text(m.istreet) } };
    }),
  };
  if (/"(?:score|nameScore|addressScore|tier|split|band|margin|reasonCodes|why)"/i.test(JSON.stringify(withStreet))) {
    throw new Error("The pairs file contains a score or tier key.");
  }
  await mkdir(join(root, "bench"), { recursive: true, mode: 0o700 });
  await writeFile(join(root, "bench", "street-fold-to-label.json"), JSON.stringify(plain, null, 2) + "\n", { mode: 0o600 });
  await writeFile(join(root, "bench", "street-fold-to-label-street.json"), JSON.stringify(withStreet, null, 2) + "\n", { mode: 0o600 });
  await writeFile(join(root, "bench-private", "street-fold-key.json"), JSON.stringify({
    seed: SEED, newlyConfirmed: fresh.length, labeled: rows.length, pairs: rows.map(({ id, m }) => ({ id, propertyId: m.id, ein: m.ein })),
  }, null, 2) + "\n", { mode: 0o600 });
  console.log(JSON.stringify({ newlyConfirmed: fresh.length, labeled: rows.length, seed: SEED }));
}

if (process.argv[1]?.endsWith("export-blind.ts")) {
  main().catch((error) => {
    console.error(`Export failed: ${error instanceof Error ? error.message : "unexpected error"}`);
    process.exitCode = 1;
  });
}
