// Fills README.md from docs/readme/README.template.md with numbers read from the data files (via docs/gf/fill.ts).
// Run: node docs/readme/fill-readme.ts   ·   Checked by tests/docs/readme-numbers.test.ts. Do not edit README.md by hand.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildValues, render } from "../gf/fill.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const STAMP = "<!-- Made by `node docs/readme/fill-readme.ts` from docs/readme/README.template.md and the data files. Edit the template, not this file. -->";

export function buildReadme(): string {
  const template = readFileSync(path.join(ROOT, "docs/readme/README.template.md"), "utf8");
  return `${STAMP}\n${render(template, buildValues())}`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(path.join(ROOT, "README.md"), buildReadme());
  console.log("wrote README.md");
}
