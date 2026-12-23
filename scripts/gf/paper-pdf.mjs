// Prints docs/gf/PAPER.md to docs/gf/PAPER.pdf (US Letter). Run after `node docs/gf/paper.ts`: node scripts/gf/paper-pdf.mjs
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";

const body = execFileSync("npx", ["--yes", "marked@16", "--gfm", "--breaks", "-i", "docs/gf/PAPER.md"], { encoding: "utf8" });
const css = `body{font:11pt/1.45 Georgia,serif;color:#1c2420;margin:0}h1{font-size:20pt;line-height:1.2}h2{font-size:14pt;margin-top:1.6em}
h3{font-size:12pt}h1,h2,h3{break-after:avoid}a{color:#1f5a3d;overflow-wrap:anywhere}table{border-collapse:collapse;width:100%;font-size:9.5pt}
th,td{text-align:left;padding:4px 8px;vertical-align:top}tr{break-inside:avoid}tr:nth-child(even) td,th{background:#eef2ec}code{font-size:9.5pt;overflow-wrap:anywhere}`;
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Owed: matching California's unclaimed-property file to nonprofits</title><style>${css}</style><body>${body}</body></html>`);
await page.pdf({ path: "docs/gf/PAPER.pdf", format: "Letter", printBackground: true, margin: { top: "0.9in", bottom: "0.9in", left: "1in", right: "1in" } });
await browser.close();
console.log("wrote docs/gf/PAPER.pdf");
