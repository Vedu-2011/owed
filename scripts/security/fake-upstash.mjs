// A made-up database for local security checks. Speaks the small part of Upstash's REST protocol Owed uses
// (GET, SET NX EX, INCR, TTL, alone or in a pipeline), in memory, on this computer only. Never used by the site itself.
// Usage: node scripts/security/fake-upstash.mjs 3021   then start the site with
//   KV_REST_API_URL=http://127.0.0.1:3021 KV_REST_API_TOKEN=made-up
import { createServer } from "node:http";

const port = Number(process.argv[2] ?? 3021);
const TOKEN = process.env.KV_REST_API_TOKEN ?? "made-up";
const data = new Map(); // key -> { value, ends: ms or null }
let commands = 0;

function live(key) {
  const row = data.get(key);
  if (row && row.ends !== null && row.ends <= Date.now()) { data.delete(key); return undefined; }
  return row;
}

function run([name, key, ...rest]) {
  commands++;
  const row = live(key);
  switch (String(name).toUpperCase()) {
    case "GET": return row ? row.value : null;
    case "INCR": {
      const value = String(Number(row?.value ?? 0) + 1);
      data.set(key, { value, ends: row?.ends ?? null });
      return Number(value);
    }
    case "SET": {
      const opts = rest.slice(1).map((x) => String(x).toUpperCase());
      if (opts.includes("NX") && row) return null;
      const ex = opts.indexOf("EX");
      data.set(key, { value: String(rest[0]), ends: ex < 0 ? null : Date.now() + Number(opts[ex + 1]) * 1000 });
      return "OK";
    }
    case "TTL": return !row ? -2 : row.ends === null ? -1 : Math.round((row.ends - Date.now()) / 1000);
    default: throw new Error(`the stand-in does not know ${name}`);
  }
}
const answer = (command) => { try { return { result: run(command) }; } catch (e) { return { error: e.message }; } };

createServer((req, res) => {
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const send = (status, body) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
    if (req.method === "GET" && req.url === "/dump") {
      return send(200, { commands, keys: [...data.keys()].filter(live).map((k) => ({ key: k, value: data.get(k).value, ttl: run(["TTL", k]) })) });
    }
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return send(401, { error: "WRONGPASS" });
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "[]");
    return req.url === "/pipeline" ? send(200, body.map(answer)) : send(200, answer(body));
  });
}).listen(port, "127.0.0.1", () => console.log(`made-up database on http://127.0.0.1:${port}`));
