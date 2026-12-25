// Opens one of every kind of page at 375 and 1440 on a LOCAL build and reads what the browser says:
// console messages, page errors, refused or failed requests, outside requests, cookies, sideways scroll and axe.
// Usage: node scripts/security/open-every-page.mjs http://127.0.0.1:3020 [screenshot folder]
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";

const base = process.argv[2] ?? "http://127.0.0.1:3020";
const shots = process.argv[3];
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base)) throw new Error("local addresses only");
if (shots) mkdirSync(shots, { recursive: true });

const xml = await (await fetch(`${base}/sitemap.xml`)).text();
const paths = [...xml.matchAll(/<loc>https:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
const pick = (re) => paths.find((p) => re.test(p));
const org = pick(/^\/org\/\d{9}$/);
const kinds = [
  ...paths.filter((p) => !/\d{9}|^\/place\//.test(p)),
  org, pick(/^\/es\/org\/\d{9}$/), pick(/^\/ok\/org\/\d{9}$/), pick(/^\/place\//),
  `${org}/notice`, `/es${org}/notice`, "/?q=school", "/org/999999999", "/no-such-page",
];
const jobs = kinds.flatMap((p) => [375, 1440].map((width) => ({ p, width })));
const browser = await chromium.launch();
const links = new Set();
let bad = 0;

async function look({ p, width }) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  const said = [];
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) said.push(`console ${m.type()}: ${m.text()}`); });
  page.on("pageerror", (e) => said.push(`page error: ${e.message}`));
  page.on("request", (r) => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) said.push(`outside request: ${r.url()}`); });
  page.on("response", (r) => { if (r.status() >= 400 && r.url() !== `${base}${p}`) said.push(`${r.status()} ${r.url()}`); });
  const res = await page.goto(base + p, { waitUntil: "networkidle" });
  const facts = await page.evaluate(() => ({
    wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    stored: Object.keys(localStorage).concat(Object.keys(sessionStorage)),
    links: [...document.querySelectorAll("a[href]")].map((a) => new URL(a.getAttribute("href"), location.href).href),
    privacy: !!document.querySelector('footer a[href$="/privacy"]'),
  }));
  // The two made-up addresses link to themselves (skip link), so their links are not collected.
  if (!/999999999|no-such-page/.test(p)) facts.links.filter((l) => l.startsWith(base)).forEach((l) => links.add(l.split("#")[0]));
  const { violations } = await new AxeBuilder({ page }).analyze();
  const cookies = await context.cookies();
  const problems = [
    // The missing page is meant to answer 404, and the browser says so in the console.
    ...said.filter((s) => !(res.status() === 404 && /status of 404/.test(s))),
    ...(facts.wide > 0 ? [`scrolls sideways by ${facts.wide}px`] : []),
    ...(facts.privacy ? [] : ["no privacy link in the footer"]),
    ...cookies.map((c) => `cookie ${c.name}`), ...facts.stored.map((k) => `stored ${k}`),
    ...violations.map((v) => `axe ${v.impact}: ${v.id} x${v.nodes.length} ${v.nodes[0].target}`),
  ];
  if (problems.length) bad++;
  console.log(`${problems.length ? "LOOK" : "ok  "} ${width} ${res.status()} ${p}${problems.map((x) => `\n       ${x.slice(0, 220)}`).join("")}`);
  if (shots) await page.screenshot({ path: path.join(shots, `${p.replace(/\W+/g, "-") || "home"}-${width}.png`), fullPage: /privacy/.test(p) });
  await context.close();
}
const queue = [...jobs];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await look(queue.shift()); }));
await browser.close();

const list = [...links];
let broken = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  while (list.length) {
    const url = list.pop();
    const r = await fetch(url);
    await r.arrayBuffer();
    if (r.status >= 400) { broken++; console.log(`BROKEN LINK ${r.status} ${url}`); }
  }
}));
console.log(`\n${jobs.length} page views, ${bad} with something to look at · ${links.size} links inside the site opened, ${broken} broken`);
