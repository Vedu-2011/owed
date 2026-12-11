// PEOPLE CHECK. Reads published org files (public-data/live/orgs/*.json, same shape as public-data/sample/orgs) and fails
// on anything that looks like a private person, an email or a phone number. It checks EVERY organization name and a random
// 200 property rows. It prints COUNTS ONLY, never a name, so a real owner can't leak into logs.
//
//   node pipeline/audit/people.mjs [orgs-folder]      (default: public-data/live/orgs; exit 1 on any failure, 2 if no files)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const SAMPLE_SIZE = 200;

const EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
const PHONE = /(^|[^0-9])(?:\+?1[ ./-]*)?(?:\([ ]*[0-9]{3}[ ]*\)|[0-9]{3})[ ./-]*[0-9]{3}[ ./-]*[0-9]{4}([^0-9]|$)/;
const REPRESENTATIVE =
  /\b(?:TRUSTEES?|TTEES?|EXECUTORS?|EXECUTRIX|ADMINISTRATORS?|CONSERVATORS?|GUARDIANS?|CUSTODIANS?|FBO|F\/B\/O|FOR THE BENEFIT OF|ATTORNEYS?[- ]IN[- ]FACT|ESTATE OF|DECEASED|DEC'D|IN TRUST FOR|PERS REP|UTMA|UGMA|DBA|D\/B\/A)\b/i;
const ORG_WORD =
  /\b(?:FOUNDATION|FNDN|ASSOCIATION|ASSN|ASSOC|PTA|PTSA|PTO|BOOSTERS?|MINISTR(?:Y|IES)|SOCIETY|NONPROFIT|COOPERATIVE|COUNCIL|COMMITTEE|GUILD|SYNAGOGUE|MOSQUE|TEMPLE|UNIVERSITY|COLLEGE|HOSPITAL|SCHOOLS?|CHURCH|CLUB|LEAGUE|FUND|CENTER|CENTRE|INSTITUTE|ALLIANCE|PROJECT|FRIENDS|TEAM|BAND|ORCHESTRA|COALITION|NETWORK|SERVICES|MISSION|FELLOWSHIP|ASSEMBLY|LODGE|PARENT|TEACHER|TEACHERS|FOOD BANK|CHARITIES|CHARITY|CORPS|ACADEMY|EDUCATION|ORGANIZATION|PANTRY|PANTRIES|HELPERS|KITCHEN|SHELTER|FOOD|RESCUE|HUMANE|CLINIC|LIBRARY|MUSEUM|THEATER|THEATRE|COMMUNITY|SOCIETY|INC|INCORPORATED|CORP|CORPORATION|LLC|LTD|COMPANY)\b/i;
const LAST_COMMA_FIRST = /^[\p{L}'’-]+,\s*[\p{L}'’-]+(?:\s+[\p{L}.'’-]+){0,2}$/u;
const PLAIN_PERSON = /^[\p{L}'’-]+(?:\s+[\p{L}]\.?)?\s+[\p{L}'’-]+(?:\s+(?:JR|SR|II|III|IV)\.?)?$/iu;

/** Why a name looks wrong, or null. Works on one string; never returns the string itself. */
export function problemWithName(name) {
  const text = String(name ?? "").trim();
  if (EMAIL.test(text)) return "email";
  if (PHONE.test(text)) return "phone";
  if (REPRESENTATIVE.test(text)) return "representative";
  if (ORG_WORD.test(text)) return null;
  if (LAST_COMMA_FIRST.test(text)) return "person";
  if (PLAIN_PERSON.test(text)) return "person";
  return null;
}

function textProblem(value) {
  const text = String(value ?? "");
  if (EMAIL.test(text)) return "email";
  if (PHONE.test(text)) return "phone";
  return null;
}

// Small seeded shuffle so the same file gives the same sample (and a failure can be repeated).
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sampleRows(rows, size = SAMPLE_SIZE, seed = 1) {
  const copy = [...rows];
  const random = mulberry32(seed);
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, size);
}

/** results = parsed org files ({org, properties}). Returns counts only. */
export function auditResults(results, { sampleSize = SAMPLE_SIZE, seed = 1 } = {}) {
  const failures = { email: 0, phone: 0, representative: 0, person: 0, missingEin: 0 };
  const note = (kind) => {
    if (kind) failures[kind] += 1;
  };
  for (const { org } of results) {
    if (!org?.ein) failures.missingEin += 1;
    for (const field of [org?.name, org?.altName]) {
      if (field) note(problemWithName(field));
    }
    for (const field of [org?.street, org?.city]) note(textProblem(field));
  }
  const rows = results.flatMap((r) => r.properties ?? []);
  const sampled = sampleRows(rows, sampleSize, seed);
  for (const row of sampled) {
    note(problemWithName(row.ownerName));
    for (const field of [row.ownerStreet, row.ownerCity, row.holder]) note(textProblem(field));
  }
  const failed = Object.values(failures).reduce((a, b) => a + b, 0);
  return { orgs: results.length, rows: rows.length, sampled: sampled.length, failures, failed, ok: failed === 0 };
}

export function readOrgFiles(dir) {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8")));
}

function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
  const dir = path.resolve(process.argv[2] ?? path.join(root, "public-data/live/orgs"));
  if (!existsSync(dir)) {
    console.error("people check: no published org files found (public-data/live/orgs). Nothing checked.");
    process.exit(2);
  }
  const files = readOrgFiles(dir);
  if (files.length === 0) {
    console.error("people check: the folder has no org files. Nothing checked.");
    process.exit(2);
  }
  const r = auditResults(files);
  console.log(`people check: ${r.orgs} orgs, ${r.rows} rows, ${r.sampled} sampled`);
  console.log(`  failures: email ${r.failures.email}, phone ${r.failures.phone}, representative ${r.failures.representative}, person-looking ${r.failures.person}, missing EIN ${r.failures.missingEin}`);
  console.log(r.ok ? "  PASS" : `  FAIL (${r.failed})`);
  process.exit(r.ok ? 0 : 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
