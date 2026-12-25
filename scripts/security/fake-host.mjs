// A made-up front door for local security checks. The live site sits behind Vercel, which writes the visitor's address into
// three headers itself, whatever the visitor sent (vercel.com/docs/headers/request-headers). This does the same, on this computer only.
// Each port is one visitor: the first port is 203.0.113.1, the next 203.0.113.2, and so on.
// Usage: node scripts/security/fake-host.mjs <first port> <how many visitors> <port of the site>
import { createServer, request } from "node:http";

const [first, visitors, site] = process.argv.slice(2).map(Number);
if (!first || !visitors || !site) throw new Error("usage: fake-host.mjs <first port> <how many visitors> <port of the site>");

const ADDRESS_HEADERS = ["x-forwarded-for", "x-real-ip", "x-vercel-forwarded-for"];

for (let i = 0; i < visitors; i++) {
  const address = `203.0.113.${i + 1}`;
  createServer((req, res) => {
    const written = Object.fromEntries(ADDRESS_HEADERS.map((name) => [name, address]));
    const headers = { ...req.headers, ...written, "x-forwarded-host": req.headers.host ?? "", "x-forwarded-proto": "http" };
    const inside = request({ host: "127.0.0.1", port: site, method: req.method, path: req.url, headers }, (answer) => {
      res.writeHead(answer.statusCode ?? 502, answer.headers);
      answer.pipe(res);
    });
    inside.on("error", () => { if (!res.headersSent) res.writeHead(502); res.end(); });
    res.on("close", () => inside.destroy());
    req.pipe(inside);
  }).listen(first + i, "127.0.0.1");
}
console.log(`made-up front door on 127.0.0.1:${first} to ${first + visitors - 1}, site on ${site}`);
