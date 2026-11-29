// 測試用：模擬 Upstash Redis REST API（HTTPS，記憶體儲存）。只用於本機驗證正式環境流程，不會部署。
// 用法：MOCK_TOKEN=xxx MOCK_CERT=cert.pem MOCK_KEY=key.pem MOCK_PORT=8443 MOCK_DUMP=/tmp/dump.json node tests/support/mock-upstash.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:https";

const token = process.env.MOCK_TOKEN;
const lists = new Map();
const kv = new Map();
const ttl = new Map();

function exec([cmd, ...args]) {
  const c = String(cmd).toUpperCase();
  const key = String(args[0]);
  const list = () => lists.get(key) ?? (lists.set(key, []), lists.get(key));
  switch (c) {
    case "LPUSH":
      list().unshift(...args.slice(1).map(String));
      return list().length;
    case "LTRIM": {
      const [start, stop] = args.slice(1).map(Number);
      const l = list();
      lists.set(key, l.slice(start, stop === -1 ? undefined : stop + 1));
      return "OK";
    }
    case "LRANGE": {
      const [start, stop] = args.slice(1).map(Number);
      return list().slice(start, stop === -1 ? undefined : stop + 1);
    }
    case "LREM": {
      const value = String(args[2]);
      const l = list();
      const kept = l.filter((v) => v !== value);
      lists.set(key, kept);
      return l.length - kept.length;
    }
    case "INCR": {
      const n = Number(kv.get(key) ?? 0) + 1;
      kv.set(key, n);
      return n;
    }
    case "EXPIRE":
      if (!(args[2] === "NX" && ttl.has(key))) ttl.set(key, Number(args[1]));
      return 1;
    default:
      throw new Error(`unsupported command ${c}`);
  }
}

function dump() {
  if (process.env.MOCK_DUMP) writeFileSync(process.env.MOCK_DUMP, JSON.stringify({ lists: Object.fromEntries(lists), kv: Object.fromEntries(kv) }));
}

createServer({ cert: readFileSync(process.env.MOCK_CERT), key: readFileSync(process.env.MOCK_KEY) }, (req, res) => {
  const send = (status, body) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };
  if (req.headers.authorization !== `Bearer ${token}`) return send(401, { error: "Unauthorized" });
  let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", () => {
    try {
      if (req.method === "POST" && req.url === "/pipeline") {
        const out = JSON.parse(body).map((cmd) => {
          try {
            return { result: exec(cmd) };
          } catch (e) {
            return { error: String(e.message) };
          }
        });
        dump();
        return send(200, out);
      }
      const m = req.url.match(/^\/lrange\/([^/]+)\/(-?\d+)\/(-?\d+)$/);
      if (req.method === "GET" && m) return send(200, { result: exec(["LRANGE", decodeURIComponent(m[1]), m[2], m[3]]) });
      send(404, { error: "not found" });
    } catch (e) {
      send(400, { error: String(e.message) });
    }
  });
}).listen(Number(process.env.MOCK_PORT ?? 8443), () => console.log("mock upstash ready"));
