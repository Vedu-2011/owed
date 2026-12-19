// One command:  npx tsx analysis/holders.ts
// Finding 4 only (no IRS file needed): writes public-data/live/research/holders.json and re-renders analysis/left-behind/REPORT.md
// from the saved left-behind.json plus the new holder numbers. Fixed seed, no clock, no network.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runHolders } from "./lib/holders-run";
import { renderReport, type ReportInput } from "./lib/report";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const holders = runHolders(root);
const leftBehind = JSON.parse(readFileSync(join(root, "public-data/live/research/left-behind.json"), "utf8")) as ReportInput;
writeFileSync(join(root, "analysis/left-behind/REPORT.md"), renderReport(leftBehind, holders));
console.log(`wrote holders.json and left-behind/REPORT.md: ${holders.totals.properties} properties, ${holders.totals.orgs} orgs, ${holders.totals.holders} holders`);
