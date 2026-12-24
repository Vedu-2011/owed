#!/usr/bin/env node
// One total everywhere (gf10 job 170, step 4).
// Reads the Confirmed total and group count from public-data/live/index.json and checks that the SAME figure shows up in
// every place a judge sees it: the production home page, the gallery card list, the Devpost tagline + opener and the video
// script. It also flags any other "$3,xxx,xxx" / "$3.xxM" total in those places that is not today's figure (a stale number).
// Limits: the stale-total scan only sees $3.0M-$3.99M figures (other millions on the home page are real parts of the total),
// and the group count is matched anywhere in the place, not next to the money.
// Usage: node scripts/gf/total-check.mjs [--offline]   (--offline skips the production fetch)
// Exit code 1 if any place FAILs.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PROD_URL = "https://owed-ashen.vercel.app";
// The BUILD 4 ALL total (State file of Dec 2, 2026). Allowed only where a doc compares before vs after.
const OLD_TOTALS = ["$3,674,775.50", "$3,674,776", "$3.67M"];

const read = (rel) => readFileSync(path.join(ROOT, rel), "utf8");

export function figures(index) {
  const { dollars, orgsWithCash } = index.totals.confirmed;
  const whole = Math.round(dollars);
  const fmt = (n, d) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  return {
    exact: `$${fmt(dollars, 2)}`,
    whole: `$${fmt(whole, 0)}`,
    millions: `$${(dollars / 1e6).toFixed(2)}M`,
    groups: String(orgsWithCash),
  };
}

// Every "$3,xxx,xxx(.xx)" or "$3.xxM" in the text that is neither today's figure nor the allowed old one.
// A figure followed by "has no claim yet" is a PART of the total (total minus claims started), not a rival total.
const PART_AFTER = /^\s*(?:has no claim yet|no tiene reclamo)/i;

export function strayTotals(text, f) {
  const ok = new Set([f.exact, f.whole, f.millions, ...OLD_TOTALS]);
  const found = [...text.matchAll(/\$3,\d{3},\d{3}(?:\.\d{2})?|\$3\.\d{2}M/g)]
    .filter((m) => !ok.has(m[0]) && !PART_AFTER.test(text.slice(m.index + m[0].length, m.index + m[0].length + 40)))
    .map((m) => m[0]);
  return [...new Set(found)];
}

// A place passes if it has one accepted form of the money AND the group count, and no stray total.
export function checkPlace(name, text, f, forms) {
  if (text == null) return { name, pass: false, why: "could not read" };
  const money = forms.map((k) => f[k]).find((s) => text.includes(s));
  const groups = new RegExp(`\\b${f.groups}\\b`).test(text);
  const stray = strayTotals(text, f);
  const why = [
    money ? `has ${money}` : `missing ${forms.map((k) => f[k]).join(" / ")}`,
    groups ? `has ${f.groups} groups` : `missing ${f.groups}`,
    ...(stray.length ? [`stray total ${stray.join(", ")}`] : []),
  ].join("; ");
  return { name, pass: Boolean(money) && groups && stray.length === 0, why };
}

// Numbers as the recording script speaks them ("four hundred eighty-seven"). Whole numbers below one million.
const ONES = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const TENS = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
export function spoken(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "");
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` ${spoken(n % 100)}` : ""}`;
  return `${spoken(Math.floor(n / 1000))} thousand${n % 1000 ? ` ${spoken(n % 1000)}` : ""}`;
}

// Limit: only the "almost N million dollars" phrase and the spoken group count are checked here; the other spoken
// figures are checked one by one in scripts/video/script-check.mjs.
// The spoken total must be true for today's figure: "almost N million dollars" only if the total is in [N-0.5M, N M).
export function checkSpoken(name, text, index) {
  const { dollars, orgsWithCash } = index.totals.confirmed;
  const t = text.toLowerCase();
  const groupWords = spoken(orgsWithCash);
  const hasGroups = t.includes(groupWords);
  const almost = [...t.matchAll(/almost (\w+) million dollars/g)].map((m) => ONES.indexOf(m[1]));
  const moneyOk = almost.length > 0 && almost.every((m) => m > 0 && dollars < m * 1e6 && dollars >= (m - 0.5) * 1e6);
  const why = [
    moneyOk ? `says "almost ${ONES[almost[0]]} million dollars" (true for ${dollars})` : `no true "almost N million dollars" for ${dollars}`,
    hasGroups ? `has "${groupWords}"` : `missing "${groupWords}"`,
  ].join("; ");
  return { name, pass: moneyOk && hasGroups, why };
}

function section(md, startRe, endRe) {
  const start = md.search(startRe);
  if (start < 0) return null;
  const rest = md.slice(start);
  const end = rest.slice(1).search(endRe);
  return end < 0 ? rest : rest.slice(0, end + 1);
}

async function main() {
  const offline = process.argv.includes("--offline");
  const index = JSON.parse(read("public-data/live/index.json"));
  const f = figures(index);
  console.log(`Source: public-data/live/index.json (State file ${index.fileDate}): ${f.exact} for ${f.groups} groups`);

  const results = [];
  if (offline) {
    results.push({ name: "production home", pass: true, why: "SKIPPED (--offline)" });
  } else {
    let html = null;
    try {
      const res = await fetch(PROD_URL);
      html = res.ok ? (await res.text()).replace(/<[^>]*>/g, " ") : null;
    } catch {
      html = null;
    }
    results.push(checkPlace(`production home (${PROD_URL})`, html, f, ["whole", "exact"]));
  }

  const gallery = read("docs/gf/GALLERY-CARDS.md");
  const card1 = gallery.split("\n").find((l) => l.includes("01-hook.png")) ?? null;
  results.push(checkPlace("GALLERY-CARDS.md card 1 caption", card1, f, ["exact"]));
  const thumbLine = gallery.split("\n").find((l) => l.includes("thumbnail.png (")) ?? null;
  results.push(checkPlace("GALLERY-CARDS.md thumbnail line", thumbLine, f, ["whole", "exact"]));
  // All captions together: no stray total anywhere (card 3 may quote the old BUILD 4 ALL total).
  const allCaptions = gallery.split("\n").filter((l) => l.startsWith("| gallery-cards/")).join("\n");
  const strayCaps = strayTotals(allCaptions, f);
  results.push({ name: "GALLERY-CARDS.md all captions", pass: strayCaps.length === 0, why: strayCaps.length ? `stray total ${strayCaps.join(", ")}` : "no stray totals" });

  const devpost = read("docs/gf/DEVPOST.md");
  results.push(checkPlace("DEVPOST.md tagline", section(devpost, /^## Tagline/m, /^## /m), f, ["millions", "whole", "exact"]));
  const about = section(devpost, /^## About the project/m, /^## /m);
  // The opener is the first few paragraphs (Dec 24 rewrite: the treasurer example comes first, the total right after it).
  const opener = about?.split(/\n\s*\n/).filter((p) => !p.startsWith("**Owed won")).slice(0, 5).join("\n\n") ?? null;
  results.push(checkPlace("DEVPOST.md opener (first paragraphs)", opener, f, ["exact", "whole"]));

  // The video voice is Vedhanth's own recording (Dec 22): numbers are spoken as words, and the exact total is on screen
  // in the big opener caption (docs/gf/video.ts bigCaption), so the video is checked in both forms.
  results.push(checkSpoken("VOICEOVER.txt (video, spoken)", read("docs/gf/VOICEOVER.txt"), index));
  results.push(checkSpoken("SCRIPT.md (video, spoken)", read("docs/gf/SCRIPT.md"), index));
  const { bigCaption } = await import("../../docs/gf/video.ts");
  const big = bigCaption();
  results.push(checkPlace("video big opener caption (video.ts)", `${big.big} ${big.small}`, f, ["exact"]));

  for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}: ${r.why}`);
  const failed = results.filter((r) => !r.pass).length;
  console.log(failed ? `${failed} place(s) FAIL` : "All places PASS");
  process.exitCode = failed ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main();
}
