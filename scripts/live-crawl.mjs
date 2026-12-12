// Crawl every internal link starting from given paths. Usage: node scripts/live-crawl.mjs http://localhost:3005 / /es
const [base, ...starts] = process.argv.slice(2);
const seen = new Map();
const queue = [...starts];
const broken = [];
while (queue.length) {
  const path = queue.shift();
  if (seen.has(path)) continue;
  let status = 0, html = "";
  try {
    const r = await fetch(base + path, { redirect: "follow" });
    status = r.status;
    html = (r.headers.get("content-type") || "").includes("html") ? await r.text() : "";
  } catch (e) { status = -1; }
  seen.set(path, status);
  if (status !== 200) { broken.push([path, status]); continue; }
  for (const m of html.matchAll(/href="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
    const p = m[1];
    if (/^\/(_next|api)\b|\.(png|jpg|svg|ico|css|js|json|txt|xml|webmanifest)$/.test(p) || p.startsWith("/label/api")) continue;
    if (!seen.has(p)) queue.push(p);
  }
}
console.log(JSON.stringify({ pages: seen.size, broken }, null, 1));
const groups = {};
for (const p of seen.keys()) { const k = p.split("/").slice(0, p.startsWith("/es") ? 3 : 2).join("/"); groups[k] = (groups[k] || 0) + 1; }
console.log(groups);
