// People scan for EVERY file under public-data/ (CA, OK, research, download, sample). Returns COUNTS ONLY, never a name,
// so a real owner can never leak into CI logs. Used by tests/security/people-every-file.test.ts.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { problemWithName } from "../../pipeline/audit/people.mjs";

export const EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
export const PHONE = /(^|[^0-9])(?:\+?1[ ./-]*)?(?:\([ ]*[0-9]{3}[ ]*\)|[0-9]{3})[ ./-]*[0-9]{3}[ ./-]*[0-9]{4}([^0-9]|$)/;

// The State's 10-digit property ids, EINs and ZIPs look like phone numbers but are not.
export const ID_KEYS = new Set(["state_property_id", "ein", "org_zip", "id", "propertyId"]);
// Keys that hold an organization's or an owner's name: every value is run through the person check.
const NAME_KEYS = new Set(["name", "altName", "ownerName", "orgName"]);
// Under these parent keys "name" is a city/county ("places") or a company that holds the money ("topHolders",
// copied from the State file). They still get the email and phone check, just not the person check.
const NOT_A_PERSON_PARENTS = new Set(["places", "topHolders"]);
const CSV_NAME_COLUMNS = ["owner_name_in_state_file", "irs_org_name", "irs_alt_name"];
// Every file type we know how to scan. A new type fails the scan until someone adds it here on purpose.
export const KNOWN_TYPES = new Set([".json", ".csv", ".md", ".cff", ".txt", ".mjs"]);
// Full file hashes (SHA-256, 64 hex) and git commit ids (40 hex) can hold 10 digits in a row; they are never a phone.
const HASH = /\b[0-9a-f]{40}(?:[0-9a-f]{24})?\b/gi;

export type Counts = { files: number; emails: number; phones: number; persons: number; representatives: number; unknownType: number; unreadable: number };

export function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

export function csvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cur += c;
      else if (text[i + 1] === '"') { cur += '"'; i++; }
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
    else if (c !== "\r") cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

function emptyCounts(): Counts {
  return { files: 0, emails: 0, phones: 0, persons: 0, representatives: 0, unknownType: 0, unreadable: 0 };
}

function checkText(text: string, c: Counts) {
  if (EMAIL.test(text)) c.emails++;
  if (PHONE.test(text)) c.phones++;
}

// Names that are made up on purpose (public-data/sample/invented-names.json). Empty for the live folder.
let allowed: ReadonlySet<string> = new Set();

function checkName(value: string, c: Counts) {
  if (allowed.has(value)) return;
  const problem = problemWithName(value);
  if (problem === "person") c.persons++;
  else if (problem === "representative") c.representatives++;
  else if (problem === "email") c.emails++;
  else if (problem === "phone") c.phones++;
}

function scanJsonValue(v: unknown, key: string, parent: string, c: Counts) {
  if (typeof v === "string") {
    if (ID_KEYS.has(key)) return;
    if (NAME_KEYS.has(key) && !NOT_A_PERSON_PARENTS.has(parent)) checkName(v, c);
    else checkText(v, c);
  } else if (Array.isArray(v)) {
    for (const x of v) scanJsonValue(x, key, parent, c);
  } else if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    // Column-style files ({fields: [...], rows: [[...]]}, e.g. search.json): read each cell under its column name.
    if (Array.isArray(o.fields) && Array.isArray(o.rows)) {
      const fields = o.fields as string[];
      for (const r of o.rows) if (Array.isArray(r)) r.forEach((cell, i) => scanJsonValue(cell, fields[i] ?? "", key, c));
      for (const [k, x] of Object.entries(o)) if (k !== "rows") scanJsonValue(x, k, key, c);
      return;
    }
    for (const [k, x] of Object.entries(o)) scanJsonValue(x, k, key, c);
  }
}

function scanCsv(text: string, c: Counts) {
  const [head = [], ...rows] = csvRows(text);
  const nameCols = new Set(CSV_NAME_COLUMNS.map((n) => head.indexOf(n)).filter((i) => i >= 0));
  for (const r of rows) {
    r.forEach((cell, i) => {
      if (ID_KEYS.has(head[i] ?? "") || !cell) return;
      if (nameCols.has(i)) checkName(cell, c);
      else checkText(cell, c);
    });
  }
}

function scanPlainText(text: string, c: Counts) {
  for (const line of text.replace(HASH, "").split("\n")) checkText(line, c);
}

/** Scans every file under root. Counts only. inventedNames skips the person check for names made up on purpose. */
export function scanFolder(root: string, inventedNames: ReadonlySet<string> = new Set()): Counts {
  allowed = inventedNames;
  const c = emptyCounts();
  for (const file of walk(root)) {
    c.files++;
    const type = path.extname(file).toLowerCase();
    if (!KNOWN_TYPES.has(type)) { c.unknownType++; continue; }
    let text: string;
    try { text = readFileSync(file, "utf8"); } catch { c.unreadable++; continue; }
    if (type === ".json") {
      try { scanJsonValue(JSON.parse(text), "", "", c); } catch { c.unreadable++; }
    } else if (type === ".csv") scanCsv(text, c);
    else scanPlainText(text, c);
  }
  return c;
}

export function problems(c: Counts) {
  const { files: _files, ...rest } = c;
  return rest;
}
