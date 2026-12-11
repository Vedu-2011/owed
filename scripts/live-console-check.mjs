// Visit paths in a real browser and report console errors / failed requests. Usage: node scripts/live-console-check.mjs BASE path...
import { chromium } from "@playwright/test";
const [base, ...paths] = process.argv.slice(2);
const b = await chromium.launch();
const bad = [];
for (const p of paths) {
  const page = await b.newPage({ viewport: { width: 375, height: 800 } });
  page.on("console", (m) => m.type() === "error" && bad.push([p, m.text()]));
  page.on("pageerror", (e) => bad.push([p, String(e)]));
  page.on("requestfailed", (r) => bad.push([p, "failed " + r.url()]));
  await page.goto(base + p, { waitUntil: "networkidle" });
  await page.close();
}
await b.close();
console.log(JSON.stringify({ visited: paths.length, errors: bad }, null, 1));
