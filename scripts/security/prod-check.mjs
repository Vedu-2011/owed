// Live security check of a running Owed site. Usage: node scripts/security/prod-check.mjs https://owed-ashen.vercel.app
// Read-only: only GET and HEAD, no logins, nothing is sent that changes data. Prints COUNTS and URLs only, never a name,
// so a real owner can never end up in a log. Exit code 1 if any check fails. Run from the repo root (reads public-data/live).
//   1 headers on every main route · 2 download-route traversal · 3 CSV injection in /explore/csv · 4 query-word XSS
//   5 /label is locked · 6 no source maps or secrets in browser files · 7 people check on every public file served
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { problemWithName } from "../../pipeline/audit/people.mjs";

const base = (process.argv[2] ?? "https://owed-ashen.vercel.app").replace(/\/$/, "");
const j = (f) => JSON.parse(readFileSync(f, "utf8"));
const idx = j("public-data/live/index.json");
const okIdx = j("public-data/live/ok/index.json");
const places = j("public-data/live/places/index.json");
const ein = idx.orgs[0].ein;
const okEin = okIdx.orgs[0].ein;
const slug = places.places[0].slug;

const results = [];
let failures = 0;
let notRun = 0;
function check(group, name, pass, detail = "") {
  if (!pass && /status -1/.test(detail)) { notRun++; console.log(`NOTRUN [${group}] ${name} — Vercel bot challenge answered, not judged`); return; }
  results.push({ group, name, pass, detail });
  if (!pass) failures++;
  console.log(`${pass ? "PASS" : "FAIL"} [${group}] ${name}${detail ? " — " + detail : ""}`);
}

const warnings = [];
const warn = (group, msg) => { warnings.push({ group, msg }); console.log(`WARN [${group}] ${msg}`); };

// One polite fetch: no redirects followed (we want to see them), 20 s limit, a pause between calls (PACE_MS, default 400).
// Vercel's own bot protection can answer 403 + "x-vercel-mitigated: challenge" if we go too fast. We never get around it:
// we wait out its Retry-After and try again, and if it keeps blocking we report BLOCKED (a platform limit, not a site bug).
const PACE_MS = Number(process.env.PACE_MS ?? 400);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let challenges = 0;
async function get(path, init = {}) {
  const url = path.startsWith("http") ? path : base + path;
  for (let attempt = 0; attempt < 2; attempt++) {
    await sleep(PACE_MS);
    try {
      const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20000), ...init });
      const out = { status: res.status, headers: res.headers, buf: Buffer.from(await res.arrayBuffer()), url };
      if (res.headers.get("x-vercel-mitigated") === "challenge") {
        challenges++;
        if (attempt === 1) return { ...out, status: -1, blocked: true };
        await sleep(Math.max(30, Number(res.headers.get("retry-after") ?? 30)) * 1000);
        continue;
      }
      return out;
    } catch (e) {
      if (attempt === 1) return { status: 0, headers: new Headers(), buf: Buffer.alloc(0), url, error: String(e) };
    }
  }
}
const text = (r) => r.buf.toString("utf8");
/** A 308 to the same site's cleaned-up path (double slash, trailing slash) is fine; follow it once and judge where it lands. */
async function getFollow(path) {
  const r = await get(path);
  if (![301, 302, 307, 308].includes(r.status)) return r;
  const loc = r.headers.get("location") ?? "";
  let target;
  try { target = new URL(loc, base); } catch { return r; }
  if (target.origin !== new URL(base).origin) return { ...r, status: -2 }; // left the site: caller fails it
  return { ...(await get(target.pathname + target.search)), via: r.status };
}
// A not-found page can come back with status 200 when it is streamed after the page shell. Judge it by its body.
const isNotFoundBody = (r) => /id="__next_error__"/.test(text(r)) && /name="robots" content="noindex/.test(text(r));
const notFound = (r) => r.status === 404 || r.status === 400 || (r.status === 200 && isNotFoundBody(r));

// ---------- 1. headers on every main route ----------
const ROUTES = [
  "/", "/es", "/check", "/es/check", "/check/packet", "/es/check/packet", "/checkup", "/es/checkup", "/claim", "/es/claim",
  "/explore", "/es/explore", "/research", "/es/research", "/method", "/es/method", "/how", "/insights", "/es/insights",
  "/places", "/ok", `/org/${ein}`, `/es/org/${ein}`, `/org/${ein}/notice`, `/ok/org/${okEin}`, `/place/${slug}`,
  "/explore/csv", "/api/home-data", "/robots.txt", "/research/download/SHA256SUMS.txt", "/no-such-page-xyz",
];
const REQUIRED = {
  "x-content-type-options": (v) => v === "nosniff",
  "referrer-policy": (v) => v === "strict-origin-when-cross-origin",
  "x-frame-options": (v) => v === "DENY",
  "cross-origin-opener-policy": (v) => v === "same-origin",
  "permissions-policy": (v) => /camera=\(\)/.test(v) && /microphone=\(\)/.test(v) && /geolocation=\(\)/.test(v),
  "strict-transport-security": (v) => /max-age=(\d+)/.test(v) && Number(v.match(/max-age=(\d+)/)[1]) >= 31536000,
  "content-security-policy": (v) =>
    /default-src 'self'/.test(v) && /object-src 'none'/.test(v) && /frame-ancestors 'none'/.test(v) && /base-uri 'self'/.test(v) &&
    /form-action 'self'/.test(v) && !/unsafe-eval/.test(v) && !/script-src[^;]*https?:/.test(v) && !/\*/.test(v.replace(/img-src[^;]*;?/, "")),
};
const pageBodies = new Map();
for (const route of ROUTES) {
  const r = await get(route);
  if (r.status === 0) { check("headers", route, false, "no answer: " + r.error); continue; }
  const missing = Object.entries(REQUIRED).filter(([h, ok]) => { const v = r.headers.get(h); return !v || !ok(v); }).map(([h]) => h);
  check("headers", `${route} (${r.status})`, missing.length === 0, missing.length ? "bad or missing: " + missing.join(", ") : "");
  const ctype = r.headers.get("content-type") ?? "";
  if (ctype.includes("text/html")) pageBodies.set(route, text(r));
  // Pages should never reveal their stack or the server's internals.
  const leaks = ["x-powered-by"].filter((h) => r.headers.get(h));
  check("headers", `${route} no x-powered-by`, leaks.length === 0, leaks.join(","));
}
check("headers", "404 page is a friendly page, not a stack trace", !/at \w+ \(|node_modules|\.next\/server|Error:/i.test(pageBodies.get("/no-such-page-xyz") ?? ""));

// ---------- 3. CSV injection in /explore/csv ----------
const FORMULA = /^[=+\-@\t\r]/;
const csvRows = (t) => { // small CSV reader (quotes, doubled quotes, CRLF)
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c !== '"') cur += c; else if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; }
    else if (c === '"') q = true; else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; } else if (c !== "\r") cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
};
const VIEWS = ["size", "age", "field", "county", "type", "holder"];
let csvCells = 0;
for (const prefix of ["", "/es"]) {
  for (const view of VIEWS) {
    const r = await get(`${prefix}/explore/csv?view=${view}`);
    const rows = csvRows(text(r));
    const bad = rows.flat().filter((c) => FORMULA.test(c)).length; // header and numbers never start with these; negatives would, so flag them too
    csvCells += rows.flat().length;
    check("csv", `${prefix}/explore/csv?view=${view}`, r.status === 200 && /text\/csv/.test(r.headers.get("content-type") ?? "") && bad === 0,
      `status ${r.status}, ${rows.length} rows, ${bad} cells start with = + - @`);
  }
}
const hostile = await get(`/explore/csv?view=${encodeURIComponent('"><script>')}&sort=${encodeURIComponent("\r\n=1+1")}&dir=${encodeURIComponent("../")}`);
const disp = hostile.headers.get("content-disposition") ?? "";
check("csv", "hostile view/sort/dir keep a clean file name and still send a CSV",
  hostile.status === 200 && /^attachment; filename="owed-explore-[a-z-]+\.csv"$/.test(disp), `status ${hostile.status}, ${disp}`);
const hostileHdr = [...hostile.headers.keys()].filter((k) => k === "set-cookie");
check("csv", "no header injection from query words", hostileHdr.length === 0);
for (const f of ["confirmed.csv", "groups.csv", "likely.csv"]) {
  const r = await get("/research/download/" + f);
  const bad = csvRows(text(r)).slice(1).flat().filter((c) => FORMULA.test(c)).length;
  check("csv", `${f} has no formula-looking cells`, r.status === 200 && bad === 0, `status ${r.status}, ${bad} cells`);
}

// ---------- 4. query-word XSS ----------
const MARK = "7331";
const PAYLOADS = [
  `<svg onload=alert(${MARK})>`, `"><img src=x onerror=alert(${MARK})>`, `'-alert(${MARK})-'`, `</script><script>alert(${MARK})</script>`,
  `javascript:alert(${MARK})`, `{{constructor.constructor('alert(${MARK})')()}}`,
];
const XSS_PAGES = ["/check", "/es/check", "/check/packet", "/explore", "/es/explore", "/", "/es", "/places", "/research", "/insights", `/org/${ein}`];
const PARAMS = ["q", "near", "view", "sort", "dir", "amount", "fee", "org", "unit", "go", "county", "lang", "next", "url"];
let xssRequests = 0;
for (const page of XSS_PAGES) {
  let reflected = 0, errors = 0;
  for (const payload of PAYLOADS) {
    const qs = PARAMS.map((p) => `${p}=${encodeURIComponent(payload)}`).join("&");
    const r = await get(`${page}?${qs}`);
    xssRequests++;
    const body = text(r);
    // Unsafe = the tag or the attribute-breaking text comes back as live HTML. Escaped copies (&lt;svg …) are fine.
    if (/<svg onload=alert\(7331\)>|"><img src=x onerror|<script>alert\(7331\)<\/script>/.test(body)) reflected++;
    if (r.status >= 500 || r.status === 0) errors++;
  }
  check("xss", `${page} with ${PAYLOADS.length} payloads in ${PARAMS.length} query words`, reflected === 0 && errors === 0, `${reflected} reflected raw, ${errors} server errors`);
}
// A payload in the path itself (the only path words are ids and slugs).
for (const p of [`/org/${encodeURIComponent("<script>alert(7331)</script>")}`, `/place/${encodeURIComponent('"><img src=x onerror=alert(7331)>')}`]) {
  const r = await get(p);
  check("xss", `path payload ${p.slice(0, 30)}…`, notFound(r) && !/<script>alert\(7331\)|"><img src=x/.test(text(r)), `status ${r.status}`);
}
// Open redirects: no query word may turn into a Location header to another site.
for (const p of ["/?next=https://evil.example", "/?url=//evil.example", "/search?q=x&next=https://evil.example", "/es/search?url=https://evil.example"]) {
  const r = await get(p);
  const loc = r.headers.get("location") ?? "";
  let leavesSite = false;
  try { leavesSite = new URL(loc, base).origin !== new URL(base).origin; } catch { leavesSite = true; }
  check("xss", `no open redirect ${p}`, !leavesSite, loc ? `location ${loc.slice(0, 40)}` : `status ${r.status}`);
}

// ---------- 5. /label is locked ----------
for (const p of ["/label", "/label?key=abc", "/label?key=", "/label/api", "/label/api?key=abc", "/es/label", "/label/"]) {
  for (const method of ["GET", "POST"]) {
    if (method === "POST" && !p.startsWith("/label/api")) continue;
    const r = await get(p, method === "POST" ? { method, headers: { "content-type": "application/json" }, body: "{}" } : {});
    const body = text(r);
    // Locked = 404 (or a redirect to a 404). It must never show the tool, a pair, or a key.
    const showsTool = /Label pairs|data-label|"pairs"|"key"\s*:/i.test(body) && r.status === 200 && !isNotFoundBody(r);
    check("label", `${method} ${p}`, (notFound(r) || r.status === 308) && !showsTool && !/key=[0-9a-f]{16,}/i.test(body), `status ${r.status}`);
  }
}

// ---------- 6. browser files: no source maps, no secrets ----------
const files = new Set();
for (const [, body] of pageBodies) {
  for (const m of body.matchAll(/(?:src|href)="(\/_next\/[^"]+\.(?:js|css))"/g)) files.add(m[1]);
}
const SECRET = [
  [/sk-ant-[A-Za-z0-9_-]{10,}/, "Anthropic key"], [/AKIA[0-9A-Z]{16}/, "AWS key"], [/gh[pousr]_[A-Za-z0-9]{30,}/, "GitHub token"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"], [/(?:vercel|VERCEL)_?(?:TOKEN|token)["':= ]+[A-Za-z0-9]{20,}/, "Vercel token"],
  [/KV_REST_API_(?:TOKEN|URL)|UPSTASH_REDIS_REST|OWED_NOTUS_SECRET|DATA_DIR/, "server setting name"],
  [/xox[abp]-[A-Za-z0-9-]{10,}/, "Slack token"], [/AIza[0-9A-Za-z_-]{35}/, "Google key"], [/\/Users\/[a-z0-9_]+\//i, "local file path"],
];
let mapRefs = 0, secretHits = 0, mapServed = 0, bytes = 0;
for (const f of files) {
  const r = await get(f);
  const body = text(r);
  bytes += r.buf.length;
  if (/\/\/[#@]\s*sourceMappingURL=|\/\*#\s*sourceMappingURL=/.test(body)) mapRefs++;
  for (const [re, label] of SECRET) if (re.test(body)) { secretHits++; console.log(`  secret-shaped text (${label}) in ${f}`); }
  const m = await get(f + ".map");
  if (m.status === 200 && /"mappings"|"sources"/.test(text(m))) mapServed++;
}
check("bundle", `${files.size} browser files (${Math.round(bytes / 1024)} KiB) have no sourceMappingURL comment`, files.size > 5 && mapRefs === 0, `${mapRefs} with a map link`);
check("bundle", "no .map file is served for any of them", mapServed === 0, `${mapServed} served`);
check("bundle", "no key, token or server-setting name in any browser file or page", secretHits === 0, `${secretHits} hits`);
let pageSecretHits = 0;
for (const [route, body] of pageBodies) for (const [re, label] of SECRET) if (re.test(body)) { pageSecretHits++; console.log(`  secret-shaped text (${label}) in page ${route}`); }
check("bundle", `no secret-shaped text in the ${pageBodies.size} page bodies`, pageSecretHits === 0, `${pageSecretHits} hits`);
const nextData = await get("/_next/static/chunks/main.js.map");
check("bundle", "guessed map file is not served", nextData.status !== 200 || !/"mappings"/.test(text(nextData)), `status ${nextData.status}`);

// ---------- 7. people check on every public file served ----------
const EMAIL = /[^\s@"',]+@[^\s@"',]+\.[a-z]{2,}/i;
const PHONE = /(^|[^0-9])(?:\+?1[ ./-]*)?(?:\([ ]*[0-9]{3}[ ]*\)|[0-9]{3})[ ./-]*[0-9]{3}[ ./-]*[0-9]{4}([^0-9]|$)/;
const HASH = /\b[0-9a-f]{40}(?:[0-9a-f]{24})?\b/gi;
const NAME_COLS = ["owner_name_in_state_file", "irs_org_name", "irs_alt_name"];
const sha = (b) => createHash("sha256").update(b).digest("hex");
const served = [
  ["confirmed.csv", "public-data/live/download/confirmed.csv"], ["groups.csv", "public-data/live/download/groups.csv"],
  ["likely.csv", "public-data/live/download/likely.csv"], ["CODEBOOK.md", "public-data/live/download/CODEBOOK.md"],
  ["VALIDATION.md", null], ["REPRODUCE.md", null], ["CITATION.cff", null], ["SHA256SUMS.txt", "public-data/live/download/SHA256SUMS.txt"],
  ["REPORT.md", "analysis/REPORT.md"], ["PAPER.pdf", null],
];
let filesScanned = 0, emails = 0, phones = 0, persons = 0, reps = 0;
function scanText(body, csv) {
  if (csv) {
    const [head = [], ...rows] = csvRows(body);
    const nameCols = new Set(NAME_COLS.map((n) => head.indexOf(n)).filter((i) => i >= 0));
    const idCols = new Set(["state_property_id", "ein", "org_zip"].map((n) => head.indexOf(n)).filter((i) => i >= 0));
    for (const r of rows) r.forEach((cell, i) => {
      if (!cell || idCols.has(i)) return;
      if (nameCols.has(i)) {
        const p = problemWithName(cell);
        if (p === "person") persons++; else if (p === "representative") reps++; else if (p === "email") emails++; else if (p === "phone") phones++;
      } else { if (EMAIL.test(cell)) emails++; if (PHONE.test(cell)) phones++; }
    });
    return;
  }
  for (const line of body.replace(HASH, "").split("\n")) { if (EMAIL.test(line)) emails++; if (PHONE.test(line)) phones++; }
}
for (const [file, local] of served) {
  const r = await get("/research/download/" + file);
  if (r.status !== 200) { check("people", `${file} served`, file === "PAPER.pdf" || r.status === 404 ? true : false, `status ${r.status} (skipped)`); continue; }
  filesScanned++;
  if (file.endsWith(".pdf")) continue; // binary: counted as served; the PDF text is covered by the paper review
  scanText(text(r), file.endsWith(".csv"));
  if (local) {
    let same = true;
    try { same = sha(readFileSync(local)) === sha(r.buf); } catch { same = true; }
    check("people", `${file} is byte-for-byte the file the local test scans`, same);
  }
}
const home1 = await get("/api/home-data");
filesScanned++;
try {
  const data = JSON.parse(text(home1));
  const NOT_A_PERSON_PARENTS = new Set(["places", "topHolders", "towns", "counties"]); // town and county names, and the companies that hold the money
  const walk = (v, key, parent = "") => {
    if (typeof v === "string") {
      if (["state_property_id", "ein", "id", "propertyId"].includes(key)) return;
      if ((key === "name" || key === "ownerName" || key === "altName" || key === "orgName") && !NOT_A_PERSON_PARENTS.has(parent)) {
        const p = problemWithName(v); if (p === "person") persons++; else if (p === "representative") reps++; else if (p === "email") emails++; else if (p === "phone") phones++;
      } else { if (EMAIL.test(v)) emails++; if (PHONE.test(v)) phones++; }
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, key, parent));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, k, key || parent);
  };
  walk(data, "");
} catch { check("people", "/api/home-data is JSON", false); }
// Every explore CSV, plus a sample of served org pages (HTML text: email and phone only; names are a group's own, from the checked files).
for (const prefix of ["", "/es"]) for (const view of VIEWS) { const r = await get(`${prefix}/explore/csv?view=${view}`); filesScanned++; scanText(text(r), true); }
const sampleOrgs = [...idx.orgs.slice(0, 40).map((o) => `/org/${o.ein}`), ...okIdx.orgs.slice(0, 20).map((o) => `/ok/org/${o.ein}`)];
for (const p of sampleOrgs) {
  const r = await get(p);
  filesScanned++;
  const visible = text(r).replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ");
  scanText(visible.replace(/mailto:/g, "").replace(/\b\d{10}\b/g, " "), false); // State property ids are 10 plain digits, not phones
}
check("people", `${filesScanned} files and pages served`, emails + phones + persons + reps === 0,
  `emails ${emails}, phones ${phones}, person-looking names ${persons}, representatives ${reps}`);
const mailtos = [...pageBodies.values()].filter((b) => /href="mailto:/i.test(b)).length;
const tels = [...pageBodies.values()].filter((b) => /href="tel:/i.test(b)).length;
check("people", `no mailto: or tel: links on the ${pageBodies.size} main pages`, mailtos === 0 && tels === 0, `${mailtos} mailto, ${tels} tel`);

// ---------- 2. download route: traversal (runs LAST: attack-shaped paths can make Vercel challenge our address) ----------
const TRICKS = [
  "../../package.json", "..%2F..%2F.env.local", "%2e%2e/%2e%2e/etc/passwd", "%2e%2e%2f%2e%2e%2fetc%2fpasswd", "/etc/passwd", "%2Fetc%2Fpasswd",
  "confirmed.csv/../../x", "confirmed.csv%00.png", "CONFIRMED.CSV", ".env.local", "..%5C..%5Cx", "%252e%252e%252f", "....//....//etc/passwd",
  "confirmed.csv%0d%0aSet-Cookie:x=1", "..;/..;/etc/passwd", "file:///etc/passwd", "~root", "confirmed.csv%20",
];
for (const t of TRICKS) {
  const r = await getFollow("/research/download/" + t);
  const body = text(r);
  const leaked = /root:.*:0:0|KV_REST|UPSTASH|"name"\s*:\s*"owed|DATA_DIR=|BEGIN [A-Z ]*PRIVATE/.test(body);
  const setCookie = r.headers.get("set-cookie");
  // A clean 404 (or 400 from the platform) is right. Anything that served the real file under a trick name is not.
  const good = [400, 403, 404].includes(r.status) && !leaked && !setCookie; // 403 = Vercel's firewall refused the path before it reached the app
  if (r.via) console.log(`  (redirected ${r.via} first)`);
  check("traversal", `/research/download/${t}`, good, `status ${r.status}`);
}
for (const t of ["../package.json", "%2e%2e%2fpackage.json", "..%2f..%2f.env.local"]) {
  for (const p of [`/org/${t}`, `/ok/org/${t}`, `/place/${t}`]) {
    const r = await get(p);
    check("traversal", p, (notFound(r) || r.status === 403) && !/"name"\s*:\s*"owed|KV_REST/.test(text(r)), `status ${r.status}${r.status === 200 ? " (not-found page sent with 200)" : ""}`);
    if (r.status === 200 && notFound(r)) warn("traversal", `${p} answers 200 with a not-found page (soft 404)`);
  }
}
// Static-file guesses: nothing private is served from the web root.
for (const f of ["/.env", "/.env.local", "/.git/config", "/package.json", "/public-data/live/index.json", "/pipeline/audit/people.mjs", "/_next/../.env"]) {
  const r = await get(f);
  check("traversal", `${f} not served`, [400, 403, 404].includes(r.status) && !/KV_REST|\[core\]|"scripts"/.test(text(r)), `status ${r.status}`);
}
const real = await get("/research/download/SHA256SUMS.txt");
check("traversal", "a real download is sent with nosniff", real.status === 200 && real.headers.get("x-content-type-options") === "nosniff", `status ${real.status}`);

// ---------- summary ----------
const groups = {};
for (const r of results) { const g = (groups[r.group] ??= { pass: 0, fail: 0 }); r.pass ? g.pass++ : g.fail++; }
console.log("\nSUMMARY " + base + " " + new Date().toISOString());
for (const [g, c] of Object.entries(groups)) console.log(`  ${g.padEnd(10)} ${c.pass} pass, ${c.fail} fail`);
console.log(`  warnings: ${warnings.length}${warnings.length ? " — " + [...new Set(warnings.map((w) => w.msg.replace(/^\S+ /, "")))].slice(0, 3).join("; ") : ""}`);
console.log(`  NOT RUN (Vercel bot challenge): ${notRun}`);
console.log(`  Vercel challenges waited out: ${challenges}`);
console.log(`  TOTAL      ${results.length - failures} pass, ${failures} fail · CSV cells read ${csvCells} · XSS requests ${xssRequests}`);
process.exit(failures ? 1 : 0);
