// Logged-out check of a running site against the data files. Usage: node scripts/live-headline-check.mjs https://owed-ashen.vercel.app
// Fetches key pages (EN + ES), expects the headline numbers computed from public-data/live/*.json + bench/results.json, checks the
// research downloads against SHA256SUMS.txt, and fails on any non-200. Exit code 1 if anything fails. Reads only; sends nothing.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const base = (process.argv[2] ?? "http://localhost:3031").replace(/\/$/, "");
const j = (f) => JSON.parse(readFileSync(f, "utf8"));
const idx = j("public-data/live/index.json");
const ins = j("public-data/live/insights.json");
const ok = j("public-data/live/ok/index.json");
const bench = j("bench/results.json");
const usd2 = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usd0 = (n) => "$" + Math.round(n).toLocaleString("en-US");
const text = (h) => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, " ");
const top = ins.byPropertyType.reduce((a, b) => (b.cash > a.cash ? b : a));
const bank = ins.byHolderKind.find((k) => k.kind === "bank");
const tot = ins.totals.cash;
const c = idx.totals.confirmed;
const church = j("public-data/live/orgs/770039617.json");
const COUNTER = "Never pay anyone to claim";

const pages = {
  "/": [usd0(tot), String(c.orgsWithCash), usd0(ins.finderFee.maxFeesAvoided), COUNTER],
  "/es": [usd0(tot), String(c.orgsWithCash)],
  "/insights": [usd0(tot), usd0(top.cash), usd0(bank.cash), String(ins.totals.groups)],
  "/es/insights": [usd0(tot), usd0(top.cash)],
  "/research": [String(c.properties), usd2(tot), `${bench.fresh2.confirmed.rangeLow}%`],
  "/es/research": [usd2(tot)],
  "/check?go=1&amount=1314.20&fee=25&unit=pct&org=770039617": [usd2(church.totalConfirmed), "$131.42", "$1,182.78"],
  "/es/check": [],
  "/ok": [usd2(ok.totals.confirmed.dollars), String(ok.totals.confirmed.orgs)],
  "/method": [],
  "/places": [COUNTER],
  "/how": [],
  "/claim": [COUNTER],
  "/org/770039617": [usd2(church.totalConfirmed)],
  "/es/org/770039617": [],
};
let fails = 0;
const say = (good, what) => { if (!good) fails += 1; console.log(`${good ? "PASS" : "FAIL"}  ${what}`); };
for (const [p, expect] of Object.entries(pages)) {
  const res = await fetch(base + p).catch((e) => ({ status: `ERR ${e.message}`, text: async () => "" }));
  const body = text(await res.text());
  say(res.status === 200, `${p.slice(0, 60).padEnd(60)} status ${res.status}`);
  for (const e of expect) say(body.includes(e), `${p.slice(0, 60).padEnd(60)} shows ${JSON.stringify(e)}`);
  say(!/3,674,77\d|Dec 2 file|2026-12-02/.test(body), `${p.slice(0, 60).padEnd(60)} no Dec 2 leftovers`);
}
const missing = await fetch(base + "/not-a-real-page-xyz");
say(missing.status === 404, `/not-a-real-page-xyz is a plain 404 (got ${missing.status})`);

const sums = readFileSync("public-data/live/download/SHA256SUMS.txt", "utf8").trim().split("\n").map((l) => l.trim().split(/\s+/));
for (const [hash, file] of sums) {
  const res = await fetch(`${base}/research/download/${file}`);
  const got = createHash("sha256").update(Buffer.from(await res.arrayBuffer())).digest("hex");
  say(res.status === 200 && got === hash, `/research/download/${file} sha256 matches SHA256SUMS.txt`);
}
console.log(fails === 0 ? "\nALL PASS" : `\n${fails} FAIL`);
process.exit(fails === 0 ? 0 : 1);
