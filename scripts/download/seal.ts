// Writes public-data/live/download/SHA256SUMS.txt: one "<hash>  <file>" line for every other file in the folder (sorted by name).
// Run it LAST, after the CSVs and the docs are final. Check later with:  cd public-data/live/download && shasum -a 256 -c SHA256SUMS.txt
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { sha256 } from "./build";

export function sumsText(files: { name: string; data: Buffer }[]): string {
  return `${files.filter((f) => f.name !== "SHA256SUMS.txt").sort((a, b) => a.name.localeCompare(b.name))
    .map((f) => `${sha256(f.data)}  ${f.name}`).join("\n")}\n`;
}

function main() {
  const dir = resolve(process.argv[2] ?? "public-data/live/download");
  const files = readdirSync(dir).filter((n) => n !== "SHA256SUMS.txt").map((name) => ({ name, data: readFileSync(join(dir, name)) }));
  writeFileSync(join(dir, "SHA256SUMS.txt"), sumsText(files));
  console.log(`seal: ${files.length} files hashed`);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) main();
