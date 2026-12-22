// Zips extension/ (without test-data) into public/owed-extension.zip. Run after build-data.mjs.
import { execFileSync } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const out = path.join(ROOT, "public/owed-extension.zip");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.rmSync(out, { force: true });
// -X drops file times so the zip does not change on every run; the folder inside is "owed-extension".
const tmp = fs.mkdtempSync(path.join(ROOT, ".ext-pack-"));
try {
  const dest = path.join(tmp, "owed-extension");
  fs.mkdirSync(dest);
  for (const f of ["manifest.json", "data.js", "match.js", "content.js", "icon-48.png", "icon-128.png"]) fs.copyFileSync(path.join(ROOT, "extension", f), path.join(dest, f));
  execFileSync("zip", ["-q", "-X", "-r", out, "owed-extension"], { cwd: tmp });
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log(`wrote ${path.relative(ROOT, out)} (${fs.statSync(out).size} bytes)`);
